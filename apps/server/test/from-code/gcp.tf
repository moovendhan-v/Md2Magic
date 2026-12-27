resource "google_compute_network" "main" {
  name                    = "main"
  auto_create_subnetworks = false
}
resource "google_service_account" "api" { account_id = "api" }

resource "google_cloud_run_v2_service" "api" {
  name     = "api"
  location = "europe-west1"
  template {
    service_account = google_service_account.api.email
    scaling {
      min_instance_count = 1
      max_instance_count = 20
    }
    containers {
      image = "${google_artifact_registry_repository.images.name}/api:latest"
      env {
        name  = "DB"
        value = google_sql_database_instance.main.connection_name
      }
      env {
        name  = "TOPIC"
        value = google_pubsub_topic.orders.name
      }
      env {
        name  = "REDIS_HOST"
        value = google_redis_instance.cache.host
      }
      env {
        name  = "SIGNING_KEY"
        value = "<CANARY_GCP>"
      }
    }
  }
}
resource "google_cloud_run_v2_service" "worker" {
  name = "worker"
  template { containers { image = "worker" } }
}
resource "google_artifact_registry_repository" "images" { format = "DOCKER" }

resource "google_sql_database_instance" "main" {
  database_version = "POSTGRES_16"
  settings {
    tier = "db-custom-2-7680"
    ip_configuration { private_network = google_compute_network.main.id }
  }
}
resource "google_sql_database" "shop" { instance = google_sql_database_instance.main.name }
resource "google_sql_user" "shop" {
  instance = google_sql_database_instance.main.name
  password = "<CANARY_GCP>"
}
resource "google_redis_instance" "cache" {
  memory_size_gb     = 1
  authorized_network = google_compute_network.main.id
}
resource "google_pubsub_topic" "orders" { name = "orders" }
resource "google_pubsub_subscription" "worker" {
  topic = google_pubsub_topic.orders.name
  push_config { push_endpoint = google_cloud_run_v2_service.worker.uri }
}
resource "google_storage_bucket" "receipts" { location = "EU" }
resource "google_storage_bucket_iam_member" "api" {
  bucket = google_storage_bucket.receipts.name
  role   = "roles/storage.objectAdmin"
  member = "serviceAccount:${google_service_account.api.email}"
}

resource "google_compute_region_network_endpoint_group" "api" {
  network_endpoint_type = "SERVERLESS"
  cloud_run { service = google_cloud_run_v2_service.api.name }
}
resource "google_compute_backend_service" "api" {
  backend { group = google_compute_region_network_endpoint_group.api.id }
}
resource "google_compute_url_map" "web" { default_service = google_compute_backend_service.api.id }
resource "google_compute_managed_ssl_certificate" "web" { managed { domains = ["shop.example.com"] } }
resource "google_compute_target_https_proxy" "web" {
  url_map          = google_compute_url_map.web.id
  ssl_certificates = [google_compute_managed_ssl_certificate.web.id]
}
resource "google_compute_global_forwarding_rule" "web" {
  target     = google_compute_target_https_proxy.web.id
  port_range = "443"
}
