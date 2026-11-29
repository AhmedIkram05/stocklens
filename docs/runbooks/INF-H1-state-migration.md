# INF-H1 — moving the production state from `environment=dev`

The production backend bucket (`stocklens/production/terraform.tfstate`) still
contains resources created with `environment=dev`, including the RDS instance.
Changing `environment` to `production` makes Terraform change ForceNew
attributes (`identifier`, `name`) and **replace** those resources.

`terraform state mv` does **not** help here: the resource addresses
(`module.database.aws_db_instance.main`) are unchanged. Only the attribute
values differ, so a move has nothing to rename.

## Option A — pin the state-backed names (recommended)

Keep the existing `-dev` names and let `environment` control only settings
that can change in place (retention, HA, instance class). This is a code change
followed by one apply; no snapshot/restore window.

1. Freeze deploys (`AWS_DEPLOY_ENABLED` off) and take an RDS snapshot anyway.
2. For each state-backed resource, use a literal `-dev` suffix or a
   `legacy_resource_suffix = "dev"` local instead of `var.environment`:
   - `modules/database`: `aws_db_instance.identifier`, DB subnet group name.
   - `modules/compute`: ALB name, ALB access-log bucket name.
   - `modules/cache`: replication group id, cache subnet group name.
   - `modules/network`: ALB, RDS and Redis security-group names.
   - Any S3 bucket whose name interpolates `var.environment`.
3. Run `terraform plan -var-file=dev.tfvars.json -var="environment=production"`.
   Confirm the only changes are in-place settings, not destroy/replace.
4. Apply, verify the backend task starts and `/health` is 200.
5. Flip the CI `-var environment` only after step 3 is clean.

Renaming the resources to `-production` later is a separate, optional
create/import migration. Connectivity does not depend on the name.

## Option B — recreate in a maintenance window

If the stack is disposable: snapshot, apply with `environment=production`,
allow the replacements, then restore data into the new RDS/Redis/S3 names.
This is downtime, not a state move.

## Option C — state rm + import (advanced)

Remove each old resource from state and import the same physical resource under
the new name:

```bash
terraform state rm module.database.aws_db_instance.main
terraform import -var="environment=production" \
  module.database.aws_db_instance.main stocklens-production
```

Do this only when the physical name already matches the new attribute. It
cannot rename an RDS instance in place.

## Verify what is still pinned

```bash
terraform/scripts/check-state-names.sh          # lists names ending in -dev
terraform/scripts/check-state-names.sh --json  # machine-readable
```

Keep the plan output with the change record.
