# The published Knowledge files (ADR 0007). The sync keeps the last three itself.
resource "google_storage_bucket" "knowledge" {
  name                        = "${var.project_id}-knowledge"
  location                    = upper(local.region)
  uniform_bucket_level_access = true
  public_access_prevention    = "enforced"

  # A deleted file is billed for as long as it can be restored.
  soft_delete_policy {
    retention_duration_seconds = 0
  }

  depends_on = [google_project_service.used]
}
