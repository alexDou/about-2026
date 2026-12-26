output "agent_url" {
  description = "AGENT_URL of the Worker, and target_url of its sign-in."
  value       = google_cloud_run_v2_service.agent.uri
}

output "agent_image" {
  description = "Where the Agent's images go, without a tag."
  value       = local.image_repository
}

output "worker_sign_in" {
  description = "The `federated_credentials` binding of the Worker."
  value = one([
    for provider in google_iam_workload_identity_pool_provider.cloudflare : {
      binding                    = "AGENT"
      provider                   = "gcp"
      workload_identity_provider = provider.name
      service_account            = google_service_account.worker.email
      target_url                 = google_cloud_run_v2_service.agent.uri
    }
  ])
}

output "github_sign_in" {
  description = "What a GitHub workflow signs in with."
  value = {
    workload_identity_provider = google_iam_workload_identity_pool_provider.github.name
    deployer                   = google_service_account.deployer.email
    vault_sync                 = google_service_account.vault_sync.email
  }
}
