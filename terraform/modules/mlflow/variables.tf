variable "app_name" {
  description = "Application name — used in resource naming"
  type        = string
}

variable "environment" {
  description = "Deployment environment"
  type        = string
}

variable "aws_region" {
  description = "AWS region"
  type        = string
}

variable "ecs_cluster_id" {
  description = "ECS cluster ID"
  type        = string
}

variable "ecs_execution_role_arn" {
  description = "ARN of the ECS task execution IAM role (shared with API tasks)"
  type        = string
}

variable "mlflow_image" {
  description = "MLflow server image (must include psycopg2 for the Postgres backend)"
  type        = string
  default     = "ghcr.io/mlflow/mlflow:v3.18.0"
}

variable "mlflow_task_role_arn" {
  description = "ARN of the MLflow Fargate task IAM role"
  type        = string
}

variable "private_subnet_ids" {
  description = "List of private subnet IDs for ECS tasks"
  type        = list(string)
}

variable "mlflow_sg_id" {
  description = "Security group ID for MLflow ECS tasks"
  type        = string
}


variable "mlflow_artifact_root" {
  description = "S3 URI for MLflow artifact root (e.g. s3://bucket/mlflow/)"
  type        = string
}

variable "sd_namespace_id" {
  description = "ID of the Cloud Map private DNS namespace"
  type        = string
}

variable "mlflow_db_secret_arn" {
  description = "Secrets Manager ARN holding the MLflow PostgreSQL URL"
  type        = string
}


variable "enable_private_networking" {
  description = "Disable public IPs on tasks (requires VPC endpoints)."
  type        = bool
  default     = false
}
