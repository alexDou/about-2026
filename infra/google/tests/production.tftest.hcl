# What production must hold, on a mocked Google: nothing here signs in or costs anything.

mock_provider "google" {
  mock_resource "google_service_account" {
    defaults = {
      name   = "projects/test-project/serviceAccounts/mock@test-project.iam.gserviceaccount.com"
      email  = "mock@test-project.iam.gserviceaccount.com"
      member = "serviceAccount:mock@test-project.iam.gserviceaccount.com"
    }
  }
  mock_resource "google_iam_workload_identity_pool" {
    defaults = { name = "projects/1/locations/global/workloadIdentityPools/mock" }
  }
}

override_resource {
  target = google_service_account.agent
  values = {
    name   = "projects/test-project/serviceAccounts/agent@test"
    email  = "agent@test"
    member = "serviceAccount:agent@test"
  }
}

override_resource {
  target = google_service_account.worker
  values = {
    name   = "projects/test-project/serviceAccounts/worker@test"
    email  = "worker@test"
    member = "serviceAccount:worker@test"
  }
}

variables {
  project_id            = "test-project"
  site_repository_id    = "111"
  vault_repository_id   = "222"
  cloudflare_account_id = "cf-account"
  worker_id             = "cf-worker"
}

run "only_the_worker_calls_the_agent" {
  assert {
    condition     = google_cloud_run_v2_service_iam_binding.callers.role == "roles/run.invoker"
    error_message = "The callers' role is not run.invoker."
  }
  assert {
    condition     = google_cloud_run_v2_service_iam_binding.callers.members == toset(["serviceAccount:worker@test"])
    error_message = "Someone besides the Worker's service account may call the Agent."
  }
  assert {
    condition     = google_cloud_run_v2_service.agent.invoker_iam_disabled != true
    error_message = "Cloud Run does not check who calls."
  }
}

run "the_agent_sleeps_and_stays_small" {
  assert {
    condition = (
      google_cloud_run_v2_service.agent.location == "europe-west1" &&
      google_cloud_run_v2_service.agent.template[0].scaling[0].min_instance_count == 0 &&
      google_cloud_run_v2_service.agent.template[0].scaling[0].max_instance_count == 2
    )
    error_message = "Not 0 to 2 instances in europe-west1."
  }
  assert {
    condition     = google_cloud_run_v2_service.agent.template[0].service_account == "agent@test"
    error_message = "The Agent does not run as its own service account."
  }
}

run "the_agent_has_these_rights_and_no_others" {
  assert {
    condition = toset(keys(google_project_iam_member.agent)) == toset([
      "roles/modelarmor.user", "roles/logging.logWriter", "roles/cloudtrace.agent",
    ])
    error_message = "The Agent's rights on the project are not Model Armor, logs and traces."
  }
  assert {
    condition     = toset(keys(google_secret_manager_secret_iam_member.agent)) == toset(["gemini-api-key", "chat-state-hmac-key"])
    error_message = "The Agent reads other secrets than its own."
  }
  assert {
    condition     = google_storage_bucket_iam_member.agent.role == "roles/storage.objectViewer"
    error_message = "The Agent may do more than read the Knowledge."
  }
  assert {
    condition     = google_cloud_run_v2_service.agent.template[0].volumes[0].gcs[0].read_only
    error_message = "The Knowledge is not mounted read-only."
  }
}

run "the_sync_has_these_rights_and_no_others" {
  assert {
    condition = toset(keys(google_project_iam_member.vault_sync)) == toset([
      "roles/modelarmor.user", "roles/logging.logWriter",
    ])
    error_message = "The sync's rights on the project are not Model Armor and logs."
  }
  assert {
    condition     = google_storage_bucket_iam_member.vault_sync.role == "roles/storage.objectUser"
    error_message = "The sync does not write to the bucket, or may do more than that."
  }
  assert {
    condition     = google_secret_manager_secret_iam_member.vault_sync.secret_id == google_secret_manager_secret.production["gemini-api-key"].id
    error_message = "The sync reads another secret than the Gemini key."
  }
}

run "the_knowledge_is_private" {
  assert {
    condition = (
      google_storage_bucket.knowledge.public_access_prevention == "enforced" &&
      google_storage_bucket.knowledge.uniform_bucket_level_access &&
      google_storage_bucket.knowledge.location == "EUROPE-WEST1"
    )
    error_message = "The Knowledge bucket is not private in europe-west1."
  }
}

run "conversations_are_kept_for_30_days_in_their_own_bucket" {
  assert {
    condition = (
      google_logging_project_bucket_config.conversations.location == "europe-west1" &&
      google_logging_project_bucket_config.conversations.retention_days == 30
    )
    error_message = "Not 30 days in europe-west1."
  }
  assert {
    condition = (
      strcontains(google_logging_project_sink.conversations.filter, "jsonPayload.log=\"chat\"") &&
      google_logging_project_exclusion.conversations.filter == google_logging_project_sink.conversations.filter &&
      google_logging_project_exclusion.conversations.disabled != true
    )
    error_message = "What goes to the conversations' bucket is not what the default bucket leaves out."
  }
}

run "model_armor_logs_no_message" {
  assert {
    condition = alltrue([
      for template in google_model_armor_template.chat :
      template.template_metadata[0].log_sanitize_operations == false &&
      template.template_metadata[0].log_template_operations == false &&
      template.template_metadata[0].multi_language_detection[0].enable_multi_language_detection
    ])
    error_message = "A template logs messages, or looks for injections in English only."
  }
  assert {
    condition     = toset(keys(google_model_armor_template.chat)) == toset(["chat-prompt", "chat-response"])
    error_message = "Not the two templates."
  }
}

run "only_main_of_each_repository_signs_in" {
  assert {
    condition = (
      endswith(google_service_account_iam_member.deployer_sign_in.member, "/attribute.source/111@refs/heads/main") &&
      endswith(google_service_account_iam_member.vault_sync_sign_in.member, "/attribute.source/222@refs/heads/main")
    )
    error_message = "A repository signs in from elsewhere than its main."
  }
  assert {
    condition     = strcontains(google_iam_workload_identity_pool_provider.github.attribute_condition, "pull_request_target")
    error_message = "A workflow started by a stranger's pull request may sign in."
  }
  assert {
    condition     = !contains(keys(google_secret_manager_secret_iam_member.deployer), "gemini-api-key")
    error_message = "The pipeline reads the Gemini key, which only the Agent and the sync need."
  }
}

run "only_the_deployed_worker_signs_in" {
  assert {
    condition     = google_iam_workload_identity_pool_provider.cloudflare[0].attribute_condition == "assertion.sub == 'worker:cf-worker' && assertion.execution == 'deployed'"
    error_message = "Another Worker, or one in development, may sign in."
  }
  assert {
    condition     = endswith(google_service_account_iam_member.worker_sign_in[0].member, "/subject/worker:cf-worker")
    error_message = "The service account trusts something other than the Worker."
  }
}

run "before_the_worker_exists_nothing_from_cloudflare_is_trusted" {
  command = plan
  variables {
    cloudflare_account_id = null
    worker_id             = null
  }
  assert {
    condition = (
      length(google_iam_workload_identity_pool_provider.cloudflare) == 0 &&
      length(google_service_account_iam_member.worker_sign_in) == 0
    )
    error_message = "Cloudflare is trusted without a Worker to name."
  }
}
