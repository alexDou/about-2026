# The production secrets, empty (ADR 0009): put-secrets.sh puts the values in. A value in Terraform
# would lie in its state as plain text, so there is no `google_secret_manager_secret_version` here.

locals {
  # The Agent's variable => its secret.
  agent_secrets = {
    GEMINI_API_KEY      = "gemini-api-key"
    CHAT_STATE_HMAC_KEY = "chat-state-hmac-key"
  }
  # What the pipeline passes on to the Worker, and what it deploys the Worker with.
  worker_secrets = toset([
    "altcha-hmac-key",
    "chat-state-hmac-key",
    "cloudflare-api-token",
    "mail-from",
    "mail-to",
  ])
}

resource "google_secret_manager_secret" "production" {
  for_each = setunion(values(local.agent_secrets), local.worker_secrets)

  secret_id = each.key
  replication {
    user_managed {
      replicas {
        location = local.region
      }
    }
  }

  depends_on = [google_project_service.used]
}
