terraform {
  required_version = ">= 1.17"

  # The bucket is given at `terraform init` (README.md).
  backend "gcs" {
    prefix = "google"
  }

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.12"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = local.region
  # Some APIs count their quota on the project named here, not on the one signed in to.
  billing_project       = var.project_id
  user_project_override = true
  # A Model Armor template can only be reached at its own region's address.
  model_armor_custom_endpoint = "https://modelarmor.${local.region}.rep.googleapis.com/v1/"
}
