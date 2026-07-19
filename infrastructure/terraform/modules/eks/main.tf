# EKS module configuration inputs
variable "cluster_name" { type = string }
variable "vpc_id" { type = string }
variable "subnet_ids" { type = list(string) }

output "eks_endpoint" {
  value = "https://eks.us-east-1.amazonaws.com"
}
