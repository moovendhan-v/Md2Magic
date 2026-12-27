/** The icon of a resource type. The first that fits counts. */
const ICONS: [RegExp, string][] = [
  [/^aws_lambda/, "aws-lambda"], [/^aws_(api_gateway|apigatewayv2)/, "aws-api-gateway"], [/^aws_appsync/, "aws-appsync"], [/^aws_s3/, "aws-s3"], [/^aws_dynamodb/, "aws-dynamodb"],
  [/^aws_docdb/, "aws-documentdb"], [/^aws_rds_cluster/, "aws-aurora"], [/^aws_(db_|rds)/, "aws-rds"], [/^aws_elasticache/, "aws-elasticache"], [/^aws_sqs/, "aws-sqs"], [/^aws_sns/, "aws-sns"], [/^aws_ses/, "aws-ses"],
  [/^aws_cloudfront/, "aws-cloudfront"], [/^aws_route53/, "aws-route53"], [/^aws_(lb|alb|elb)($|_)/, "aws-elb"], [/^aws_ecs/, "aws-ecs"], [/^aws_eks/, "aws-eks"], [/^aws_ecr/, "aws-ecr"],
  [/^aws_(instance|launch_template|spot)/, "aws-ec2"], [/^aws_autoscaling/, "aws-auto-scaling"], [/^aws_batch/, "aws-batch"], [/^aws_(cloudwatch_event|scheduler)/, "aws-eventbridge"], [/^aws_cloudwatch/, "aws-cloudwatch"],
  [/^aws_cloudtrail/, "aws-cloudtrail"], [/^aws_codebuild/, "aws-codebuild"], [/^aws_codepipeline/, "aws-codepipeline"], [/^aws_sfn/, "aws-step-functions"], [/^aws_kinesis/, "aws-kinesis"], [/^aws_msk/, "aws-msk"], [/^aws_mq/, "aws-mq"],
  [/^aws_(opensearch|elasticsearch)/, "aws-opensearch"], [/^aws_redshift/, "aws-redshift"], [/^aws_cognito/, "aws-cognito"], [/^aws_secretsmanager/, "aws-secrets-manager"], [/^aws_ssm/, "aws-systems-manager"], [/^aws_wafv?2?/, "aws-waf"],
  [/^aws_efs/, "aws-efs"], [/^aws_ebs/, "aws-ebs"], [/^aws_(vpc|subnet)/, "aws-vpc"], [/^aws_bedrock/, "aws-bedrock"], [/^aws_glue/, "aws-glue"], [/^aws_athena/, "aws-athena"],
  [/^google_compute_(instance|region_instance)/, "gcp-compute-engine"], [/^google_(cloud_run|cloudfunctions)/, "gcp-cloud-run"], [/^google_container/, "gcp-gke"], [/^google_storage/, "gcp-cloud-storage"], [/^google_sql/, "gcp-cloud-sql"],
  [/^google_spanner/, "gcp-spanner"], [/^google_alloydb/, "gcp-alloydb"], [/^google_bigquery/, "gcp-bigquery"], [/^google_vertex/, "gcp-vertex-ai"], [/^google_(apigee|api_gateway)/, "gcp-apigee"], [/^google_(pubsub|cloud_tasks|cloud_scheduler|eventarc)/, "gcp-integration"],
  [/^google_artifact/, "gcp-devops"], [/^google_compute/, "gcp-networking"], [/^google_(redis|firestore|memcache)/, "gcp-databases"], [/^google_secret/, "gcp-security"], [/^google_dataflow/, "gcp-analytics"],
  [/^azurerm_(linux_|windows_)?function_app/, "azure-functions"], [/^azurerm_(linux_|windows_)?web_app|^azurerm_(app_service|service_plan)/, "azure-app-service"], [/^azurerm_(linux_|windows_)?virtual_machine/, "azure-vm"], [/^azurerm_storage/, "azure-storage"],
  [/^azurerm_(mssql|sql)/, "azure-sql-database"], [/^azurerm_cosmosdb/, "azure-cosmos-db"], [/^azurerm_postgresql/, "azure-postgresql"], [/^azurerm_mysql/, "azure-mysql"], [/^azurerm_redis/, "azure-redis"], [/^azurerm_servicebus/, "azure-service-bus"],
  [/^azurerm_eventhub/, "azure-event-hubs"], [/^azurerm_eventgrid/, "azure-event-grid"], [/^azurerm_api_management/, "azure-api-management"], [/^azurerm_lb/, "azure-load-balancer"], [/^azurerm_application_gateway/, "azure-application-gateway"],
  [/^azurerm_virtual_network/, "azure-vnet"], [/^azurerm_subnet/, "azure-subnet"], [/^azurerm_kubernetes/, "azure-aks"], [/^azurerm_container_registry/, "azure-container-registry"], [/^azurerm_container_app/, "azure-container-apps"],
  [/^azurerm_container_group/, "azure-container-instances"], [/^azurerm_key_vault/, "azure-key-vault"], [/^azurerm_logic_app/, "azure-logic-apps"], [/^azurerm_cdn_frontdoor|^azurerm_frontdoor/, "azure-front-door"], [/^azurerm_cdn/, "azure-cdn"],
  [/^azurerm_application_insights/, "azure-app-insights"], [/^azurerm_resource_group/, "azure-resource-group"], [/^azurerm_cognitive/, "azure-openai"], [/^azurerm_static/, "azure-static-web-apps"], [/^azurerm_log_analytics/, "azure-log-analytics"], [/^azurerm_firewall/, "azure-firewall"],
  [/^(kubernetes|helm|kubectl)_/, "kubernetes"], [/^cloudflare_/, "cloudflare"], [/^docker_/, "docker"], [/^github_/, "github"], [/^mongodbatlas_/, "mongodb"], [/^vercel_/, "vercel"], [/^auth0_/, "auth0"],
];
/** Modules that many people use, by their name on the registry. */
const MODULES: Record<string, string> = {
  alb: "aws-elb", ecs: "aws-ecs", eks: "aws-eks", lambda: "aws-lambda", rds: "aws-rds", "rds-aurora": "aws-aurora", "s3-bucket": "aws-s3", sqs: "aws-sqs", sns: "aws-sns", vpc: "aws-vpc", cloudfront: "aws-cloudfront",
  "dynamodb-table": "aws-dynamodb", "ec2-instance": "aws-ec2", autoscaling: "aws-auto-scaling", elasticache: "aws-elasticache", eventbridge: "aws-eventbridge", ecr: "aws-ecr", efs: "aws-efs", "step-functions": "aws-step-functions",
};
export const iconFor = (type: string, source = "") =>
  type === "module" ? (MODULES[/^terraform-aws-modules\/([\w-]+)\/aws\b/.exec(source)?.[1] ?? ""] ?? "terraform") : (ICONS.find(([like]) => like.test(type))?.[1] ?? "terraform");

/** Networks and the like, which are drawn as frames around what is in them. */
export const FRAMES = /^(aws_vpc|aws_subnet|azurerm_resource_group|azurerm_virtual_network|azurerm_subnet|google_compute_network|google_compute_subnetwork)$/;

/** Parts of something larger. Whoever refers to one means what it belongs to, or what it leads to. */
export const PARTS = new RegExp([
  "^aws_(ecs_task_definition|ecs_cluster|launch_(template|configuration)|rds_cluster_instance|docdb_cluster_instance|s3_(bucket_)?object|secretsmanager_secret_version|lambda_(alias|version)|ecs_cluster_capacity_providers|eks_(node_group|addon|fargate_profile)|efs_mount_target|api_gateway_(resource|method|stage|deployment)|apigatewayv2_(route|stage)|cloudfront_origin_access_(control|identity)|(lb|alb)_target_group|dynamodb_table_item)$",
  "^google_(sql_(database|user)|container_node_pool|compute_(region_)?(target_https?_proxy|url_map|backend_service|backend_bucket|network_endpoint_group|instance_template)|pubsub_subscription|bigquery_table|spanner_database|secret_manager_secret_version|storage_bucket_object|alloydb_instance)$",
  "^azurerm_(service_plan|app_service_plan|network_interface|storage_(container|queue|blob|share|table)|servicebus_(queue|topic|subscription)|eventhub|eventhub_consumer_group|mssql_database|(postgresql|mysql)_(flexible_)?(server_)?database|cosmosdb_(sql|mongo)_\\w+|container_app_environment|key_vault_secret|cdn_frontdoor_(endpoint|origin|origin_group|route))$",
].join("|"));

/** Rights, rules, certificates and settings. Every system has them, and they would bury the picture. */
export const PLUMBING =
  /^(random|null|local|time|tls|archive|template|external|http|terraform)_|_(policy|policy_attachment|attachment|association|permission|route|routes|route_table|rule|security_group|log_group|log_stream|log_metric_filter|metric_alarm|dashboard|public_access_block|versioning|encryption_configuration|server_side_encryption_configuration|lifecycle_configuration|ownership_controls|acl|cors_configuration|website_configuration|parameter_group|option_group|subnet_group|gateway_response|method_response|integration_response|method_settings|account|domain_name|base_path_mapping|usage_plan|usage_plan_key|api_key|authorizer|record|zone|certificate|certificate_validation|validation|endpoint|peering|peering_connection|user_pool_client|user_pool_domain|identity|identity_provider|key_pair|iam_member|iam_binding|iam_policy|role_assignment|access_policy|diagnostic_setting|locals)$|^aws_(iam|kms|acm|security_group|vpc_|nat_|internet_|egress_|eip|route53|network_|default_|appautoscaling|backup|budgets|config|guardduty|key_pair|s3_account|vpn|flow_log|cloudwatch_composite|service_discovery)|^google_(project|service_account|kms|dns|monitoring|logging|service_networking|vpc_access|certificate|organization|folder)|^google_compute_(firewall|address|global_address|router|route|managed_ssl|ssl|health_check|region_health|security_policy|project|disk|network_peering)|^azurerm_(network_security|public_ip|nat_|route|dns|private_|user_assigned|role_|monitor|management_lock|app_service_(certificate|custom))/;
/** Their names look like plumbing, and they are not. */
export const KEPT = /^(aws_cloudwatch_event_rule|aws_wafv2?_web_acl|azurerm_storage_account|azurerm_cosmosdb_account|azurerm_cognitive_account|aws_sagemaker_endpoint|google_compute_(global_)?forwarding_rule|aws_apigatewayv2_api|google_vertex_ai_endpoint|azurerm_static_web_app)$/;

/** Resources that only join two others: the settings that name where an arrow begins and ends, and its label. */
export const JOINTS: Record<string, [from: string[], to: string[], label?: string]> = {
  aws_lambda_event_source_mapping: [["event_source_arn"], ["function_name"], "events"],
  aws_sns_topic_subscription: [["topic_arn"], ["endpoint"]],
  aws_apigatewayv2_integration: [["api_id"], ["integration_uri"]],
  aws_api_gateway_integration: [["rest_api_id"], ["uri"]],
  aws_s3_bucket_notification: [["bucket"], ["lambda_function", "queue", "topic"], "events"],
  aws_cloudwatch_event_target: [["rule"], ["arn", "ecs_target"]],
  aws_sqs_queue_redrive_policy: [["queue_url"], ["redrive_policy"], "dead letters"],
  aws_lb_listener: [["load_balancer_arn"], ["default_action"]],
  aws_alb_listener: [["load_balancer_arn"], ["default_action"]],
  aws_lb_listener_rule: [["listener_arn"], ["action"]],
  aws_alb_listener_rule: [["listener_arn"], ["action"]],
  aws_lambda_permission: [["source_arn"], ["function_name"]],
  aws_wafv2_web_acl_association: [["web_acl_arn"], ["resource_arn"]],
  google_eventarc_trigger: [["matching_criteria", "transport"], ["destination"], "events"],
};

/** Where the web comes in, if nothing else in the files stands before it. */
export const DOORS = /^(aws_(lb|alb|elb|cloudfront_distribution|apigatewayv2_api|api_gateway_rest_api)|google_compute_(global_)?forwarding_rule|azurerm_(cdn_frontdoor_profile|frontdoor|application_gateway))$/;

const UPPER = /\b(sqs|sns|s3|ecs|eks|rds|api|sql|vpc|db|efs|ecr|waf|dns|cdn|ses|sfn|mq|msk|elb|mssql|gke|ip)\b/g;
const NAMES: Record<string, string> = {
  aws_lb: "Load balancer", aws_alb: "Load balancer", aws_elb: "Load balancer", aws_db_instance: "RDS database", aws_rds_cluster: "Aurora or RDS cluster", aws_cloudwatch_event_rule: "EventBridge rule", aws_apigatewayv2_api: "API Gateway", aws_api_gateway_rest_api: "API Gateway",
  aws_instance: "EC2 instance", aws_sfn_state_machine: "Step Functions", aws_secretsmanager_secret: "Secret", aws_wafv2_web_acl: "Web firewall", aws_subnet: "subnet", azurerm_subnet: "subnet", azurerm_virtual_network: "network", azurerm_resource_group: "resource group", google_compute_subnetwork: "subnet", google_compute_network: "network", google_sql_database_instance: "Cloud SQL",
  google_cloud_run_v2_service: "Cloud Run service", google_cloud_run_v2_job: "Cloud Run job", google_pubsub_topic: "Pub/Sub topic", google_redis_instance: "Memorystore for Redis", google_compute_global_forwarding_rule: "Load balancer", google_compute_forwarding_rule: "Load balancer", google_secret_manager_secret: "Secret",
  google_artifact_registry_repository: "Artifact Registry",
};
/** `aws_sqs_queue` in words. */
export function typeName(type: string): string {
  if (Object.hasOwn(NAMES, type)) return NAMES[type];
  const words = type.replace(/^(aws|google|azurerm)_/, "").replace(/_v2(?=_|$)/, "").replaceAll("_", " ").replace(UPPER, (w) => w.toUpperCase());
  return words.charAt(0).toUpperCase() + words.slice(1);
}
