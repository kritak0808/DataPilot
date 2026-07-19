variable "aws_region" {
  type        = string
  description = "Target deployment region"
  default     = "us-east-1"
}

variable "environment" {
  type        = string
  description = "Target execution layer (staging, prod)"
  default     = "production"
}

variable "cluster_name" {
  type        = string
  description = "Name of the EKS orchestrator cluster"
  default     = "datapilot-eks-production"
}
