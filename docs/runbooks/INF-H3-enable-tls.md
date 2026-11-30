# INF-H3 — enable TLS at the ALB

The stack terminates TLS at the ALB. The path is code-complete but off by
default because it needs a certificate for a domain you control.

## Prerequisites

- A domain (or subdomain) you can add DNS records for.
- The certificate must be in the same region as the ALB (`eu-west-2` by default).

## 1. Request the certificate

```bash
aws acm request-certificate \
  --domain-name api.example.com \
  --validation-method DNS \
  --region eu-west-2
```

Add the DNS validation record ACM returns (or use Route 53 if the zone is
hosted there), then wait for `Status: ISSUED`:

```bash
aws acm describe-certificate --certificate-arn <arn> --region eu-west-2 \
  --query 'Certificate.Status'
```

## 2. Enable it in Terraform

Add to the environment tfvars (for example `terraform/dev.tfvars.json`):

```json
{
  "enable_https": true,
  "certificate_arn": "arn:aws:acm:eu-west-2:123456789012:certificate/..."
}
```

Apply:

```bash
terraform -chdir=terraform plan  -var-file=dev.tfvars.json
terraform -chdir=terraform apply -var-file=dev.tfvars.json
```

This creates the 443 listener with `ELBSecurityPolicy-TLS13-1-2-2021-06`,
turns port 80 into a 301 redirect, and opens 443 on the ALB security group.
The ALB still talks HTTP to the task on 8000 inside the VPC.

## 3. Point DNS at the ALB

Create an alias/CNAME for `api.example.com` to the ALB DNS name from
`terraform output alb_dns_name` (or the AWS console). Wait for DNS to resolve.

## 4. Verify

```bash
curl -sI http://api.example.com/health   # 301, Location: https://...
curl -sI https://api.example.com/health  # 200
```

## Rollback

Set `enable_https = false` and apply. The 443 listener is removed and port 80
forwards directly again. The certificate is left in ACM; delete it separately
if it is no longer needed.

## Notes

- The target group stays HTTP on purpose: TLS terminates at the ALB and the
  task is only reachable from the ALB security group.
- WAF is already attached to the ALB, so the HTTPS listener is covered.
- Do not enable this without an issued certificate; the Terraform validation
  rejects `enable_https = true` with an empty `certificate_arn`.
