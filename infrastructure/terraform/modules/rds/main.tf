# RDS Postgres database instance configuration
variable "vpc_id" { type = string }
variable "subnet_ids" { type = list(string) }

output "rds_address" {
  value = "datapilot-prod-db.c0123456789.us-east-1.rds.amazonaws.com"
}
