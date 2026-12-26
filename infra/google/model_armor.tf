# The two checks of the chat: on a Visitor's message and on the Agent's answer. They are used in
# development too. Unit 7 created them by hand, so they are imported (README.md).

resource "google_model_armor_template" "chat" {
  for_each = toset(["chat-prompt", "chat-response"])

  template_id = each.key
  location    = local.region

  filter_config {
    pi_and_jailbreak_filter_settings {
      filter_enforcement = "ENABLED"
      confidence_level   = "HIGH"
    }
    sdp_settings {
      basic_config {
        filter_enforcement = "ENABLED"
      }
    }
  }

  template_metadata {
    # Messages are logged by the Agent only, in a bucket of their own (logs.tf).
    log_sanitize_operations  = false
    log_template_operations  = false
    data_residency_compliant = true
    multi_language_detection {
      enable_multi_language_detection = true
    }
  }

  depends_on = [google_project_service.used]
}
