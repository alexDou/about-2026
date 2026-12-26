# One service account for each program, each with only the rights it needs.

# ── The Agent ──────────────────────────────────────────────────────────────
resource "google_service_account" "agent" {
  account_id   = "portfolio-agent"
  display_name = "The Agent on Cloud Run"
}

resource "google_project_iam_member" "agent" {
  for_each = toset([
    "roles/modelarmor.user",
    "roles/logging.logWriter",
    "roles/cloudtrace.agent",
  ])

  project = var.project_id
  role    = each.key
  member  = google_service_account.agent.member
}

resource "google_storage_bucket_iam_member" "agent" {
  bucket = google_storage_bucket.knowledge.name
  role   = "roles/storage.objectViewer"
  member = google_service_account.agent.member
}

resource "google_secret_manager_secret_iam_member" "agent" {
  for_each = toset(values(local.agent_secrets))

  secret_id = google_secret_manager_secret.production[each.key].id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.agent.member
}

# ── The Worker ─────────────────────────────────────────────────────────────
# Its one right is to call the Agent (`callers` in agent.tf).
resource "google_service_account" "worker" {
  account_id   = "portfolio-worker"
  display_name = "The API Worker on Cloudflare"
}

# ── The deploy pipeline ────────────────────────────────────────────────────
resource "google_service_account" "deployer" {
  account_id   = "deployer"
  display_name = "The deploy pipeline of the site"
}

resource "google_artifact_registry_repository_iam_member" "deployer" {
  repository = google_artifact_registry_repository.agent.name
  location   = local.region
  role       = "roles/artifactregistry.writer"
  member     = google_service_account.deployer.member
}

# `roles/run.developer` could also call the Agent and open a shell in it.
resource "google_project_iam_custom_role" "deployer" {
  role_id = "agentDeployer"
  title   = "Deploys a new version of the Agent"
  permissions = [
    "run.operations.get",
    "run.revisions.get",
    "run.revisions.list",
    "run.services.get",
    "run.services.update",
  ]
}

resource "google_cloud_run_v2_service_iam_member" "deployer" {
  name     = google_cloud_run_v2_service.agent.name
  location = local.region
  role     = google_project_iam_custom_role.deployer.id
  member   = google_service_account.deployer.member
}

# A deploy names the account the Agent runs as.
resource "google_service_account_iam_member" "deployer_runs_agent" {
  service_account_id = google_service_account.agent.name
  role               = "roles/iam.serviceAccountUser"
  member             = google_service_account.deployer.member
}

resource "google_secret_manager_secret_iam_member" "deployer" {
  for_each = local.worker_secrets

  secret_id = google_secret_manager_secret.production[each.key].id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.deployer.member
}

# ── The Knowledge sync ─────────────────────────────────────────────────────
resource "google_service_account" "vault_sync" {
  account_id   = "vault-sync"
  display_name = "The Knowledge sync of the Vault repository"
}

resource "google_storage_bucket_iam_member" "vault_sync" {
  bucket = google_storage_bucket.knowledge.name
  role   = "roles/storage.objectUser"
  member = google_service_account.vault_sync.member
}

moved {
  from = google_project_iam_member.vault_sync
  to   = google_project_iam_member.vault_sync["roles/modelarmor.user"]
}

resource "google_project_iam_member" "vault_sync" {
  for_each = toset([
    "roles/modelarmor.user",
    # A failed run leaves an entry, which raises the alert.
    "roles/logging.logWriter",
  ])

  project = var.project_id
  role    = each.key
  member  = google_service_account.vault_sync.member
}

resource "google_secret_manager_secret_iam_member" "vault_sync" {
  secret_id = google_secret_manager_secret.production["gemini-api-key"].id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.vault_sync.member
}
