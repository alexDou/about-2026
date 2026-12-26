# Google Cloud in Terraform

The Agent on Cloud Run and everything it needs in the production project, in `europe-west1`: its image repository, the bucket for the Knowledge, the log bucket for the Conversation records, the Model Armor templates, the empty secrets, a service account for each program, and the sign-in of GitHub and of the Worker without a stored key (ADRs 0007, 0008 and 0009).

```sh
terraform fmt -check && terraform validate
terraform test    # on a mocked Google: no sign-in, no cost
terraform plan
```

The gate (`scripts/verify.sh`) does not run these: run them after every change here.

## Set up, once

Needs Terraform, Docker, `gcloud auth login` and `gcloud auth application-default login`. Set `PROJECT` to the project's ID. Run everything from this folder.

1. The bucket for Terraform's state. It is private, and keeps earlier versions of the state:

   ```sh
   gcloud storage buckets create gs://$PROJECT-terraform-state --project $PROJECT --location europe-west1 \
     --uniform-bucket-level-access --public-access-prevention
   gcloud storage buckets update gs://$PROJECT-terraform-state --versioning
   ```

2. Settings and Terraform itself:

   ```sh
   cp terraform.tfvars.example terraform.tfvars   # then fill it in
   terraform init -backend-config=bucket=$PROJECT-terraform-state
   for t in chat-prompt chat-response; do
     terraform import "google_model_armor_template.chat[\"$t\"]" projects/$PROJECT/locations/europe-west1/templates/$t
   done
   ```

3. What the Agent needs before it can start. Cloud Run refuses a service whose image or secret is missing:

   ```sh
   terraform apply -target=google_secret_manager_secret.production -target=google_artifact_registry_repository.agent \
     -target=google_storage_bucket.knowledge
   ./put-secrets.sh
   gcloud auth configure-docker europe-west1-docker.pkg.dev
   IMAGE=europe-west1-docker.pkg.dev/$PROJECT/agent/agent:first
   docker build -t $IMAGE ../../agent && docker push $IMAGE
   gcloud storage cp ../../agent/.knowledge/knowledge-*.sqlite gs://$PROJECT-knowledge/
   gcloud storage cp ../../agent/.knowledge/current.json gs://$PROJECT-knowledge/
   ```

4. The rest: `terraform apply`. Google takes about three minutes to apply the log rules. A message sent before that lands in the default log bucket, so wait before the first one.

5. After the Worker's first deploy, set `cloudflare_account_id` and `worker_id` in `terraform.tfvars` and apply again. `terraform output worker_sign_in` is the Worker's `federated_credentials` binding, `terraform output agent_url` its `AGENT_URL`. Google takes about two minutes to apply the right.

## Change a secret

`./put-secrets.sh` again; skip what stays. The Agent reads the new value at its next start, the Worker with the next deploy. After changing `chat-state-hmac-key`, deploy the Worker at once: until both have the same key, it refuses every message after the first.

## Read the Conversations

In the Logs Explorer choose the log view of the bucket `conversations` (Refine scope), then the saved search "Conversations". Or in a terminal:

```sh
gcloud logging read 'jsonPayload.log="chat"' --project $PROJECT --location europe-west1 --bucket conversations --view _AllLogs --limit 20
```
