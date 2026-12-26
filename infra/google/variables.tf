variable "project_id" {
  description = "The Google Cloud project of production."
  type        = string
}

# GitHub's numbers for the repositories: unlike a name, a number is never given to someone else.
variable "site_repository_id" {
  description = "GitHub's ID of this repository."
  type        = string
}

variable "vault_repository_id" {
  description = "GitHub's ID of the Vault's repository."
  type        = string
}

# Cloudflare gives a Worker its ID at the first deploy. Until then both stay empty, and nothing from
# Cloudflare can sign in.
variable "cloudflare_account_id" {
  description = "The Cloudflare account the Worker runs in."
  type        = string
  default     = null
}

variable "worker_id" {
  description = "Cloudflare's ID of the deployed Worker. A Worker deleted and created again has a new one."
  type        = string
  default     = null

  validation {
    condition     = (var.worker_id == null) == (var.cloudflare_account_id == null)
    error_message = "Set worker_id and cloudflare_account_id together."
  }
}
