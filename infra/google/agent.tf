# The Agent on Cloud Run. Terraform owns its settings; the pipeline owns the image and the traffic.

locals {
  # Mounted where the Agent looks for its published Knowledge (`LOCAL_FOLDER` in its store.py).
  knowledge_folder = "/app/.knowledge"
  image_repository = "${local.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.agent.repository_id}/agent"
}

resource "google_artifact_registry_repository" "agent" {
  repository_id = "agent"
  description   = "Container images of the Agent"
  location      = local.region
  format        = "DOCKER"

  # Storage is free up to 0.5 GB. The earlier images are what a deploy can be taken back to.
  cleanup_policies {
    id     = "keep-latest"
    action = "KEEP"
    most_recent_versions {
      keep_count = 3
    }
  }
  cleanup_policies {
    id     = "delete-others"
    action = "DELETE"
    condition {
      tag_state = "ANY"
    }
  }

  depends_on = [google_project_service.used]
}

resource "google_cloud_run_v2_service" "agent" {
  name     = "agent"
  location = local.region
  # The Worker calls from outside Google. Who may call is decided by `callers` below.
  ingress = "INGRESS_TRAFFIC_ALL"

  template {
    service_account                  = google_service_account.agent.email
    execution_environment            = "EXECUTION_ENVIRONMENT_GEN2"
    timeout                          = "120s"
    max_instance_request_concurrency = 20

    scaling {
      min_instance_count = 0
      max_instance_count = 2
    }

    containers {
      # The first image, pushed by hand (README.md).
      image = "${local.image_repository}:first"

      resources {
        limits = {
          cpu    = "1"
          memory = "1Gi"
        }
        cpu_idle          = true
        startup_cpu_boost = true
      }

      env {
        name  = "GOOGLE_CLOUD_PROJECT"
        value = var.project_id
      }
      env {
        name  = "MODEL_ARMOR_PROMPT_TEMPLATE"
        value = google_model_armor_template.chat["chat-prompt"].id
      }
      env {
        name  = "MODEL_ARMOR_RESPONSE_TEMPLATE"
        value = google_model_armor_template.chat["chat-response"].id
      }
      dynamic "env" {
        for_each = local.agent_secrets
        content {
          name = env.key
          value_source {
            secret_key_ref {
              secret  = google_secret_manager_secret.production[env.value].secret_id
              version = "latest"
            }
          }
        }
      }

      volume_mounts {
        name       = "knowledge"
        mount_path = local.knowledge_folder
      }
    }

    volumes {
      name = "knowledge"
      gcs {
        bucket    = google_storage_bucket.knowledge.name
        read_only = true
        # The user of the image, `nobody`.
        mount_options = ["uid=65534", "gid=65534"]
      }
    }
  }

  lifecycle {
    ignore_changes = [
      client,
      client_version,
      template[0].containers[0].image,
      template[0].revision,
      traffic,
    ]
  }

  depends_on = [
    google_secret_manager_secret_iam_member.agent,
    google_storage_bucket_iam_member.agent,
  ]
}

# A binding, not a member: it takes the right away from anyone else who was given it.
resource "google_cloud_run_v2_service_iam_binding" "callers" {
  name     = google_cloud_run_v2_service.agent.name
  location = local.region
  role     = "roles/run.invoker"
  members  = [google_service_account.worker.member]
}
