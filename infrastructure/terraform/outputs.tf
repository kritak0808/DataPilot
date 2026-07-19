output "kubernetes_cluster_endpoint" {
  value       = module.eks.eks_endpoint
  description = "Connection URI for Kubernetes admin cluster"
}

output "database_connection_endpoint" {
  value       = module.rds.rds_address
  description = "Target database node endpoint"
}
