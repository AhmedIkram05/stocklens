output "sagemaker_model_name" {
  description = "Name of the SageMaker model"
  value       = try(aws_sagemaker_model.prediction[0].name, null)
}

output "sagemaker_endpoint_name" {
  description = "Name of the SageMaker serverless endpoint"
  value       = try(aws_sagemaker_endpoint.prediction[0].name, null)
}

output "sagemaker_endpoint_arn" {
  description = "ARN of the SageMaker serverless endpoint"
  value       = try(aws_sagemaker_endpoint.prediction[0].arn, null)
}
