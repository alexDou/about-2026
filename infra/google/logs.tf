# The Conversation records: the lines the Agent writes with `"log": "chat"` (its record.py).

locals {
  conversations = "resource.type=\"cloud_run_revision\" AND jsonPayload.log=\"chat\""
}

resource "google_logging_project_bucket_config" "conversations" {
  project        = var.project_id
  location       = local.region
  bucket_id      = "conversations"
  description    = "What Visitors asked and what the Agent answered"
  retention_days = 30

  depends_on = [google_project_service.used]
}

resource "google_logging_project_sink" "conversations" {
  name                   = "conversations"
  destination            = "logging.googleapis.com/${google_logging_project_bucket_config.conversations.id}"
  filter                 = local.conversations
  unique_writer_identity = true
}

# Keeps them out of the default bucket, which lies outside the EU.
resource "google_logging_project_exclusion" "conversations" {
  name        = "conversations"
  description = "The Conversation records have a bucket of their own"
  filter      = local.conversations
}

resource "google_logging_saved_query" "conversations" {
  parent       = "projects/${var.project_id}"
  location     = "global"
  name         = "conversations"
  display_name = "Conversations"
  description  = "One entry per message. Choose the log view of the bucket `conversations` first."
  visibility   = "SHARED"

  logging_query {
    filter = local.conversations
    summary_fields {
      field = "jsonPayload.conversation_id"
    }
    summary_fields {
      field = "jsonPayload.question"
    }
    summary_fields {
      field = "jsonPayload.answer"
    }
  }
}
