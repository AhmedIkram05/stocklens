#!/usr/bin/env python3
"""
bootstrap.py — download champion model from S3 before the app starts.

Runs as Docker ENTRYPOINT. Downloads the whole champion prefix (model.pt plus
every model_seed{i}.pt ensemble member) from CHAMPION_S3_URI to
/model_artifacts/champion/, then execs the CMD (uvicorn).
"""

import os
import sys
from pathlib import Path

import boto3
from botocore.exceptions import ClientError


def main() -> None:
    champion_s3_uri = os.environ.get("CHAMPION_S3_URI", "")
    environment = os.environ.get("ENVIRONMENT", "development")

    # Production fast-fail: champion required in prod
    if environment == "production" and not champion_s3_uri:
        print("[bootstrap] FATAL: CHAMPION_S3_URI required in production", file=sys.stderr)
        sys.exit(1)

    if not champion_s3_uri:
        print("[bootstrap] CHAMPION_S3_URI not set — skipping S3 download")
        return  # fall through to os.execvp below

    # s3://bucket/prefix/ → bucket, prefix
    parts = champion_s3_uri.removeprefix("s3://").rstrip("/").split("/", 1)
    bucket = parts[0]
    prefix = f"{parts[1]}/" if len(parts) > 1 else ""
    dest_dir = Path(os.environ.get("MODEL_ARTIFACT_DIR", "/model_artifacts/champion"))
    dest_dir.mkdir(parents=True, exist_ok=True)

    s3 = boto3.client("s3", region_name=os.environ.get("AWS_REGION", "eu-west-2"))
    try:
        # Follow the pointer when present, so a reader never mixes members from
        # two publishes. Legacy layouts without a pointer stay supported.
        try:
            version = (
                s3.get_object(Bucket=bucket, Key=f"{prefix}current")["Body"].read().decode().strip()
            )
        except ClientError as exc:
            code = exc.response.get("Error", {}).get("Code", "")
            if code in {"NoSuchKey", "NotFound", "404"}:
                version = ""
            elif environment == "production":
                # An unreadable pointer is not a legacy layout; fail closed
                # rather than serve whatever flat files happen to be present.
                raise
            else:
                version = ""
        except Exception:
            if environment == "production":
                raise
            version = ""

        if version:
            version_prefix = f"{prefix}versions/{version}/"
            members = [
                obj["Key"]
                for obj in s3.list_objects_v2(Bucket=bucket, Prefix=version_prefix).get(
                    "Contents", []
                )
                if obj["Key"].endswith(".pt")
            ]
            if not members:
                raise FileNotFoundError(f"no checkpoints under s3://{bucket}/{version_prefix}")
            target = dest_dir / "versions" / version
            target.mkdir(parents=True, exist_ok=True)
            for key in members:
                s3.download_file(bucket, key, str(target / Path(key).name))
            (dest_dir / "current").write_text(version)
            print(
                f"[bootstrap] champion version {version} downloaded "
                f"({len(members)} files) from s3://{bucket}/{version_prefix}"
            )
        else:
            # Do not let a transient pointer read mix versioned objects into a
            # flat legacy layout.
            (dest_dir / "current").unlink(missing_ok=True)
            members = [
                obj["Key"]
                for obj in s3.list_objects_v2(Bucket=bucket, Prefix=prefix).get("Contents", [])
                if obj["Key"].endswith(".pt") and "/versions/" not in obj["Key"]
            ]
            if not members:
                raise FileNotFoundError(f"no champion checkpoints under s3://{bucket}/{prefix}")
            for key in members:
                s3.download_file(bucket, key, str(dest_dir / Path(key).name))
            print(
                f"[bootstrap] champion ensemble downloaded "
                f"({len(members)} files) from s3://{bucket}/{prefix}"
            )
    except Exception as exc:
        print(f"[bootstrap] WARNING: champion download failed ({exc})", file=sys.stderr)
        if environment == "production":
            sys.exit(1)


if __name__ == "__main__":
    main()
    # hand off to uvicorn (CMD)
    os.execvp(sys.argv[1], sys.argv[1:])
