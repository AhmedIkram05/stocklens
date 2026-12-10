#!/usr/bin/env bash
# One-time Terraform remote-state bootstrap (the bucket cannot use the remote
# backend itself). Idempotent: safe to re-run. No manual clicks — fully scripted.
#
# Locking uses S3-native `use_lockfile = true` (terraform/main.tf), which writes a
# `<key>.tflock` object. No DynamoDB lock table is created — see ADR-008.
set -euo pipefail

REGION="${TF_STATE_REGION:-eu-west-2}"
BUCKET="${TF_STATE_BUCKET:-stocklens-tfstate}"

aws s3api head-bucket --bucket "$BUCKET" 2>/dev/null || \
  aws s3 mb "s3://${BUCKET}" --region "$REGION"

aws s3api put-public-access-block \
  --bucket "$BUCKET" \
  --public-access-block-configuration \
  'BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true'

aws s3api put-bucket-versioning \
  --bucket "$BUCKET" \
  --versioning-configuration Status=Enabled

aws s3api put-bucket-encryption \
  --bucket "$BUCKET" \
  --server-side-encryption-configuration \
  '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"aws:kms"}}]}'

echo "Remote state ready: s3://${BUCKET} (versioned+KMS, public access blocked, S3-native lockfile)"
