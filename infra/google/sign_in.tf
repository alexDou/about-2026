# Sign-in without a stored key: GitHub and Cloudflare say who is calling, and Google trusts them for
# exactly these callers (ADR 0009).

locals {
  sources = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.github.name}/attribute.source"
  main    = "refs/heads/main"
}

# ── GitHub Actions ─────────────────────────────────────────────────────────
resource "google_iam_workload_identity_pool" "github" {
  workload_identity_pool_id = "github"
  display_name              = "GitHub Actions"

  depends_on = [google_project_service.used]
}

resource "google_iam_workload_identity_pool_provider" "github" {
  workload_identity_pool_id          = google_iam_workload_identity_pool.github.workload_identity_pool_id
  workload_identity_pool_provider_id = "github"

  attribute_mapping = {
    "google.subject"   = "assertion.sub"
    "attribute.source" = "assertion.repository_id + '@' + assertion.ref"
  }
  # A `pull_request_target` run counts as `main`, though a stranger's pull request starts it.
  attribute_condition = "assertion.repository_id in ['${var.site_repository_id}', '${var.vault_repository_id}'] && assertion.ref == '${local.main}' && assertion.event_name != 'pull_request_target'"

  oidc {
    issuer_uri = "https://token.actions.githubusercontent.com"
  }
}

resource "google_service_account_iam_member" "deployer_sign_in" {
  service_account_id = google_service_account.deployer.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "${local.sources}/${var.site_repository_id}@${local.main}"
}

resource "google_service_account_iam_member" "vault_sync_sign_in" {
  service_account_id = google_service_account.vault_sync.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "${local.sources}/${var.vault_repository_id}@${local.main}"
}

# ── The Worker on Cloudflare ───────────────────────────────────────────────
resource "google_iam_workload_identity_pool" "cloudflare" {
  workload_identity_pool_id = "cloudflare"
  display_name              = "Cloudflare Workers"

  depends_on = [google_project_service.used]
}

resource "google_iam_workload_identity_pool_provider" "cloudflare" {
  count = var.worker_id == null ? 0 : 1

  workload_identity_pool_id          = google_iam_workload_identity_pool.cloudflare.workload_identity_pool_id
  workload_identity_pool_provider_id = "worker"

  attribute_mapping   = { "google.subject" = "assertion.sub" }
  attribute_condition = "assertion.sub == 'worker:${var.worker_id}' && assertion.execution == 'deployed'"

  oidc {
    issuer_uri = "https://oidc.cloudflare.com/accounts/${var.cloudflare_account_id}/federated"
  }
}

resource "google_service_account_iam_member" "worker_sign_in" {
  count = var.worker_id == null ? 0 : 1

  service_account_id = google_service_account.worker.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "principal://iam.googleapis.com/${google_iam_workload_identity_pool.cloudflare.name}/subject/worker:${var.worker_id}"
}
