/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Enterprise Architect Blueprints and Custom Injection Engine
// High Density architectural presets for Senior Systems Designers

export interface SystemPresetItem {
  label: string;
  type: 'rectangle' | 'circle' | 'cylinder' | 'cloud' | 'server' | 'boundary';
  color: string;
  desc: string;
  tech: string;
}

export interface PresetCategory {
  name: string;
  items: SystemPresetItem[];
}

export const SENIOR_SYSTEM_MODULES_CATEGORIES: PresetCategory[] = [
  {
    name: "🌐 API & Edge Gateways (Edge Hub)",
    items: [
      { label: "AWS API Gateway", type: "rectangle", color: "#6366f1", desc: "API entry point and request router", tech: "REST / WebSockets" },
      { label: "Cloudflare CDN Edge", type: "cloud", color: "#14b8a6", desc: "Static asset cache & edge security", tech: "Choke Point Protection" },
      { label: "Kong Ingress Controller", type: "rectangle", color: "#8b5cf6", desc: "Native Kubernetes API service-mesh ingress", tech: "Kong Layer-7 proxy" },
      { label: "Nginx Reverse Proxy", type: "server", color: "#10b981", desc: "High-performance proxy and load-balancer", tech: "Proxy-Pass Router" },
      { label: "Apollo GraphQL Router", type: "rectangle", color: "#ec4899", desc: "Federated GraphQL query planner gateway", tech: "Supergraph Federation" },
      { label: "Cloudflare Edge Worker", type: "circle", color: "#f59e0b", desc: "V8 isolate serverless script at the edge", tech: "Edge Compute Engine" },
      { label: "Fastly Shield Cache", type: "cloud", color: "#06b6d4", desc: "Global edge shield cache and purging system", tech: "Varnish Cache VCL" },
      { label: "Auth0 OAuth Server", type: "circle", color: "#f43f5e", desc: "External centralized OAuth authentication", tech: "JWT JWT / Auth0 API" },
      { label: "AWS Route53 Global DNS", type: "circle", color: "#1e3a8a", desc: "Latency and geography based DNS router", tech: "Anycast DNS Routing" },
      { label: "App Client (iOS/And)", type: "rectangle", color: "#38bdf8", desc: "Native customer smartphone app interface", tech: "Swift / Kotlin UI Layer" },
      { label: "Web Single Page App", type: "rectangle", color: "#06b6d4", desc: "Modern desktop browser application SPA", tech: "React 19 / Vite App" },
      { label: "Envoy Edge Gateway", type: "server", color: "#a855f7", desc: "Modern service discovery edge gateway", tech: "Envoy Proxy Node" }
    ]
  },
  {
    name: "⚡ Core Compute & Services",
    items: [
      { label: "Kubernetes App Pod", type: "boundary", color: "#3b82f6", desc: "Horizontal scaling pod isolation zone", tech: "Docker K8S Replica" },
      { label: "Auth Validator Service", type: "rectangle", color: "#ef4444", desc: "Validate session keys and token scopes", tech: "gRPC JWT Validator" },
      { label: "Product Catalog API", type: "rectangle", color: "#10b981", desc: "Main product and stock API registry", tech: "Fastify / Node Service" },
      { label: "Order Processor Core", type: "rectangle", color: "#f59e0b", desc: "Processes ledger orders and carts", tech: "Go Microservice" },
      { label: "AWS Lambda Serverless", type: "circle", color: "#f59e0b", desc: "On-demand execution logic blocks", tech: "NodeJS Serverless Lambda" },
      { label: "Inference Engine Hub", type: "server", color: "#9333ea", desc: "Realtime ML/AI model execution pool", tech: "Gemini SDK / PyTorch" },
      { label: "Notifications Service", type: "rectangle", color: "#22c55e", desc: "Multiplex push, mail & SMS alerts", tech: "FCM & Twilio dispatch" },
      { label: "Payment Checkout RPC", type: "server", color: "#14b8a6", desc: "Handles credit-card validations & billing", tech: "Stripe API Webhook" },
      { label: "ElasticSearch Indexer", type: "circle", color: "#eab308", desc: "Ingests raw database logs to search indexes", tech: "Java Lucene Engine" },
      { label: "Audit Ledger Logger", type: "rectangle", color: "#475569", desc: "Write immutable access activity checks", tech: "Append-Only File Log" },
      { label: "Batch Aggregator Job", type: "server", color: "#10b981", desc: "Daily data rollup cron daemon process", tech: "Deno Batch Worker" },
      { label: "Schema Sync Agent", type: "rectangle", color: "#d946ef", desc: "Automates SQL schema updates across shards", tech: "Prisma Schema Engine" }
    ]
  },
  {
    name: "🗄️ Database & Cache Clusters",
    items: [
      { label: "PostgreSQL Primary DB", type: "cylinder", color: "#2563eb", desc: "ACID transactions & relational primary", tech: "PostgreSQL 16 Primary" },
      { label: "Postgres Read Replica", type: "cylinder", color: "#3b82f6", desc: "Read scaling replica pool", tech: "PG Read-Replica Lag" },
      { label: "Redis Cluster Cache", type: "cylinder", color: "#dc2626", desc: "Distributed in-memory caching & lock manager", tech: "Redis Cluster v7.4" },
      { label: "DynamoDB Table Hub", type: "cylinder", color: "#f97316", desc: "Single digit millisecond NoSQL table Key-Value", tech: "AWS DynamoDB Instance" },
      { label: "MongoDB Document Store", type: "cylinder", color: "#10b981", desc: "BSON object storage clusters", tech: "MongoDB Atlas Engine" },
      { label: "Neo4j Graph Database", type: "circle", color: "#8b5cf6", desc: "Entity-relationship fraud detection graph", tech: "Neo4j Cypher cluster" },
      { label: "AWS S3 Asset Bucket", type: "cloud", color: "#0ea5e9", desc: "Blob asset object binary buckets", tech: "S3 Object Store" },
      { label: "Cassandra DB Grid", type: "cylinder", color: "#0284c7", desc: "Highly available schema-less column matrix", tech: "Cassandra Ring" },
      { label: "ClickHouse Analytics", type: "cylinder", color: "#ca8a04", desc: "High ingestion columnar database for analytics", tech: "ClickHouse OLAP" },
      { label: "InfluxDB TSDB", type: "cylinder", color: "#06b6d4", desc: "Time series logger monitoring DB", tech: "InfluxDB telemetry" },
      { label: "Snowflake DWH Data Lake", type: "boundary", color: "#0ea5e9", desc: "Enterprise cloud storage analytics ledger", tech: "Snowflake DWH Schema" },
      { label: "Cloud Spanner Global DB", type: "cylinder", color: "#ec4899", desc: "Globally scaled transactional database", tech: "Google Cloud Spanner" }
    ]
  },
  {
    name: "✉️ Brokers & Event Streams",
    items: [
      { label: "Apache Kafka Stream", type: "rectangle", color: "#475569", desc: "Partitioned event log broker", tech: "Kafka Topics Clustered" },
      { label: "RabbitMQ AMQP Broker", type: "rectangle", color: "#f97316", desc: "AMQP broker router exchange and queue", tech: "RabbitMQ Exchange" },
      { label: "AWS SQS FIFO Queue", type: "rectangle", color: "#f97316", desc: "Fully-managed ordered background dispatch", tech: "AWS SQS FIFO Pool" },
      { label: "NATS JetStream Hub", type: "server", color: "#22d3ee", desc: "Golang supercharged pubsub bus", tech: "NATS Engine" },
      { label: "Redis Pub/Sub Channel", type: "circle", color: "#ef4444", desc: "Ultra-fast websocket push delivery broker", tech: "Redis PubSub" },
      { label: "AWS SNS Push Topic", type: "circle", color: "#f59e0b", desc: "Fanout notification push gateway", tech: "AWS SNS System" },
      { label: "BullMQ Job Dispatch", type: "rectangle", color: "#d946ef", desc: "Advanced Node backend queue", tech: "BullMQ / Redis worker" },
      { label: "MQTT IoT Broker", type: "server", color: "#10b981", desc: "IoT lightweight publishing router", tech: "Eclipse Mosquitto broker" },
      { label: "EventBridge Event Bus", type: "rectangle", color: "#6366f1", desc: "Serverless enterprise application bus", tech: "AWS EventBridge Router" },
      { label: "ZeroMQ Peer Socket", type: "circle", color: "#14b8a6", desc: "Brokerless fast socket peer matrix", tech: "ZeroMQ protocol" }
    ]
  },
  {
    name: "🛡️ Security & Networks",
    items: [
      { label: "VPC Subnet CIDR Zone", type: "boundary", color: "#64748b", desc: "Private isolated subnet protection", tech: "CIDR / Router Block" },
      { label: "Cloudflare WAF Tunnel", type: "cloud", color: "#ea580c", desc: "Protects cloud systems from bad agents", tech: "Zero-Trust Tunnel" },
      { label: "SSL VPN Dial-In", type: "rectangle", color: "#3b82f6", desc: "Secure encrypted administration login tunnel", tech: "OpenVPN Daemon" },
      { label: "Bastion SSH Gateway", type: "server", color: "#ef4444", desc: "Strict SSH ingress gateway node", tech: "Jumphost Alpine" },
      { label: "IAM Policy Guard", type: "rectangle", color: "#eab308", desc: "Strict system role based security logic check", tech: "AWS IAM Policy" },
      { label: "API Rate Limiter Guard", type: "rectangle", color: "#d946ef", desc: "DDoS and spam protection rate gate", tech: "Token Bucket / Redis" },
      { label: "Vault Secret Engine", type: "server", color: "#14b8a6", desc: "Decrypted environment credentials ledger", tech: "Hashicorp Vault KV" },
      { label: "mTLS CA Signer", type: "circle", color: "#06b6d4", desc: "Centralized client certificate validator node", tech: "Mutual TLS cert pool" },
      { label: "VPC Peering Bridge", type: "circle", color: "#10b981", desc: "Direct private bridge routing node", tech: "VPC Peering connect" }
    ]
  },
  {
    name: "📊 Telemetry & Monitoring",
    items: [
      { label: "Prometheus Collector", type: "server", color: "#ea580c", desc: "Scrapes system performance health indexes", tech: "Prometheus Daemon" },
      { label: "Grafana Dashboards", type: "rectangle", color: "#f59e0b", desc: "Beautiful architectural alert dashboards", tech: "Grafana Visual System" },
      { label: "Jaeger Tracing Spans", type: "rectangle", color: "#06b6d4", desc: "Visualizes latency traces between RPC nodes", tech: "Jaeger OpenTelemetry" },
      { label: "Logstash Syslog Pipe", type: "server", color: "#ec4899", desc: "Centralized raw diagnostic logger processing", tech: "ELK Logstash pipeline" },
      { label: "Sentry Crash Reporter", type: "circle", color: "#9333ea", desc: "Browser and API exception debugger API", tech: "Sentry SDK" },
      { label: "Datadog Telemetry Agent", type: "server", color: "#6366f1", desc: "Live memory and CPU metrics daemon", tech: "Datadog Core APM" },
      { label: "OpenTelemetry Agent", type: "rectangle", color: "#10b981", desc: "Universal collector interface proxy", tech: "OTel Collect Hub" },
      { label: "Slack Logging Webhook", type: "cloud", color: "#14b8a6", desc: "Send immediate crash reports to admins", tech: "Slack Webhook API" }
    ]
  }
];

// Unified list of 100+ items (including 50+ network connection protocol definitions)
// We provide a grouped catalog of protocol labels for high-fidelity communication arrows.

export interface CommunicationProtocol {
  category: string;
  name: string; // Label used on arrow
  color: string;
  dash: 'solid' | 'dashed' | 'dotted';
  arrow: 'none' | 'forward' | 'backward' | 'bidirectional';
  desc: string;
}

export const NETWORK_PROTOCOLS: CommunicationProtocol[] = [
  // --- Client to Edge Layer (REST, GraphQL, HTTP/3, Websockets) ---
  { category: "Client-to-Edge", name: "HTTPS REST JSON-API", color: "#10b981", dash: "solid", arrow: "forward", desc: "Traditional stateless secure HTTP payload transfer" },
  { category: "Client-to-Edge", name: "HTTP/3 QUIC Ingress", color: "#22d3ee", dash: "solid", arrow: "forward", desc: "Multiplexed web payload layout using UDP" },
  { category: "Client-to-Edge", name: "WSS WebSockets Link", color: "#a855f7", dash: "solid", arrow: "bidirectional", desc: "Persistent bi-directional client full-duplex socket" },
  { category: "Client-to-Edge", name: "GraphQL Subscription", color: "#ec4899", dash: "dashed", arrow: "forward", desc: "Realtime GraphQL data stream updates" },
  { category: "Client-to-Edge", name: "GraphQL Query / Mutate", color: "#db2777", dash: "solid", arrow: "forward", desc: "Standard GraphQL query request payload" },
  { category: "Client-to-Edge", name: "gRPC Web Call", color: "#6366f1", dash: "solid", arrow: "forward", desc: "Protobuf serialization via web browser proxies" },
  { category: "Client-to-Edge", name: "SSE Server-Sent Events", color: "#ea580c", dash: "dashed", arrow: "forward", desc: "One-way continuous push stream updates from server" },
  { category: "Client-to-Edge", name: "OAuth 2.0 Auth Code", color: "#f43f5e", dash: "dotted", arrow: "bidirectional", desc: "External SSO authorization authentication hook" },
  { category: "Client-to-Edge", name: "HTTPS Webhook Callback", color: "#14b8a6", dash: "dashed", arrow: "forward", desc: "Asynchronous HTTP server post callback hooks" },
  { category: "Client-to-Edge", name: "DNS Query over rtc", color: "#475569", dash: "dotted", arrow: "forward", desc: "Encrypted name lookups over custom VPNs" },

  // --- Microservices & Internal RPC ---
  { category: "Internal RPC", name: "gRPC Protobuf v3 (mTLS)", color: "#6366f1", dash: "solid", arrow: "forward", desc: "State-of-the-art service-to-service microservice exchange" },
  { category: "Internal RPC", name: "JSON-RPC 2.0 Protocol", color: "#475569", dash: "solid", arrow: "forward", desc: "JSON based procedural execution schema" },
  { category: "Internal RPC", name: "tRPC Procedures Router", color: "#06b6d4", dash: "solid", arrow: "forward", desc: "Typesafe API endpoints call for fullstack Node" },
  { category: "Internal RPC", name: "GraphQL Federation Sync", color: "#db2777", dash: "dashed", arrow: "bidirectional", desc: "Gateway subgraph metadata sync procedures" },
  { category: "Internal RPC", name: "Internal REST Micro-API", color: "#10b981", dash: "solid", arrow: "forward", desc: "Private API requests inside internal secure VPC network" },
  { category: "Internal RPC", name: "Apache Thrift schema", color: "#b45309", dash: "solid", arrow: "forward", desc: "Cross-language serialization RPC pipeline" },
  { category: "Internal RPC", name: "GraphQL Mesh Query", color: "#ec4899", dash: "dashed", arrow: "forward", desc: "Aggregated multi-service endpoint resolution" },
  { category: "Internal RPC", name: "gRPC-Streaming Stream", color: "#8b5cf6", dash: "solid", arrow: "bidirectional", desc: "Bi-directional multiplexed internal server stream" },

  // --- Asynchronous & Event Streaming ---
  { category: "Event-Streaming", name: "Confluent Kafka Publish", color: "#64748b", dash: "solid", arrow: "forward", desc: "Raw byte events publish to partition queue logs" },
  { category: "Event-Streaming", name: "Kafka Consumer Commit", color: "#94a3b8", dash: "dashed", arrow: "forward", desc: "Reads stream logs and advances partition offset index" },
  { category: "Event-Streaming", name: "RabbitMQ AMQP Broker Bus", color: "#f97316", dash: "solid", arrow: "forward", desc: "Advanced Message Queue protocol routing routing" },
  { category: "Event-Streaming", name: "AWS SQS Queue Payload", color: "#ea580c", dash: "dashed", arrow: "forward", desc: "Stateless queue background job queue delivery" },
  { category: "Event-Streaming", name: "NATS JetStream Stream", color: "#22d3ee", dash: "solid", arrow: "bidirectional", desc: "Subject based pubsub delivery channel" },
  { category: "Event-Streaming", name: "MQTT v5.0 IoT Stream", color: "#10b981", dash: "dashed", arrow: "forward", desc: "Extremely lightweight sensor publishing schema" },
  { category: "Event-Streaming", name: "AWS SNS Topic Alert", color: "#eab308", dash: "solid", arrow: "forward", desc: "Publishes fan-out alerts to connected targets" },
  { category: "Event-Streaming", name: "BullMQ Job Event Stack", color: "#ec4899", dash: "dashed", arrow: "forward", desc: "Redis backed delayed queue job payload sync" },
  { category: "Event-Streaming", name: "ZeroMQ P2P socket stream", color: "#14b8a6", dash: "solid", arrow: "forward", desc: "Broker-less socket stream messages" },
  { category: "Event-Streaming", name: "WebSocket chat payload", color: "#a855f7", dash: "dashed", arrow: "bidirectional", desc: "Live pubsub event distribution packets" },

  // --- Database & Storage ---
  { category: "DB-Storage", name: "Postgres TCP Connect (Pool)", color: "#2563eb", dash: "solid", arrow: "bidirectional", desc: "Pooled database transactions over native Postgres TCP socket" },
  { category: "DB-Storage", name: "Write Replication Sync", color: "#3b82f6", dash: "dashed", arrow: "forward", desc: "Asynchronous replication log transfer from primary to replica" },
  { category: "DB-Storage", name: "Redis In-Memory Key Lookup", color: "#ef4444", dash: "solid", arrow: "forward", desc: "Extremely fast key lookup or Redis cache invalidate call" },
  { category: "DB-Storage", name: "Mongo Atlas Wire Protocol", color: "#10b981", dash: "solid", arrow: "bidirectional", desc: "NoSQL document querying connection" },
  { category: "DB-Storage", name: "S3 Multipart Asset stream", color: "#0284c7", dash: "dashed", arrow: "forward", desc: "Segmented file bytes upload stream to secure S3 storage" },
  { category: "DB-Storage", name: "Cassandra CQL Frame", color: "#0ea5e9", dash: "solid", arrow: "bidirectional", desc: "Distributed partition lookup framework query" },
  { category: "DB-Storage", name: "ClickHouse OLAP Ingest", color: "#eab308", dash: "solid", arrow: "forward", desc: "High ingestion batch logs insert" },
  { category: "DB-Storage", name: "InfluxDB TimeSeries Push", color: "#06b6d4", dash: "dashed", arrow: "forward", desc: "Sub-second system metric instrumentation push" },
  { category: "DB-Storage", name: "Snowflake SQL analytics", color: "#0c4a6e", dash: "solid", arrow: "forward", desc: "Columnar analytics queries" },
  { category: "DB-Storage", name: "DynamoDB Table Sync", color: "#ea580c", dash: "solid", arrow: "bidirectional", desc: "Active-Active table multi-master replication" },

  // --- Telemetry & Diagnostic Logs ---
  { category: "Telemetry-Log", name: "Prometheus Metrics Scrape", color: "#ea580c", dash: "dashed", arrow: "forward", desc: "Pull performance metrics from scrape endpoint" },
  { category: "Telemetry-Log", name: "OTel Collect Spans Push", color: "#6366f1", dash: "solid", arrow: "forward", desc: "Pushes system span tracing events to OTel Hub" },
  { category: "Telemetry-Log", name: "ELK Logstash Syslog UDP", color: "#ca8a04", dash: "dotted", arrow: "forward", desc: "High throughput raw logs streaming over UDP" },
  { category: "Telemetry-Log", name: "Jaeger Tracing span connect", color: "#06b6d4", dash: "dashed", arrow: "forward", desc: "Traced spans for distributed architecture profiling" },
  { category: "Telemetry-Log", name: "Sentry Error stacktrace", color: "#9333ea", dash: "dotted", arrow: "forward", desc: "Sends crash logs and stacktraces to debugger panel" },
  { category: "Telemetry-Log", name: "Datadog APM Heartbeat", color: "#4f46e5", dash: "dashed", arrow: "forward", desc: "Performance core CPU/RAM dashboard metrics" },
  { category: "Telemetry-Log", name: "Slack Critical webhook post", color: "#10b981", dash: "dashed", arrow: "forward", desc: "Sends active Slack notification warnings to developers" },
  { category: "Telemetry-Log", name: "Grafana Panel live request", color: "#eab308", dash: "solid", arrow: "forward", desc: "Live SQL telemetry visualization pipeline" },

  // --- Advanced System Bridges ---
  { category: "Bridges", name: "Bastion SSH Forward", color: "#ef4444", dash: "solid", arrow: "bidirectional", desc: "Encrypted secure SSH tunnel routing to private nodes" },
  { category: "Bridges", name: "Cloudflare ddos Tunnel", color: "#ea580c", dash: "dashed", arrow: "bidirectional", desc: "Encrypted Argo proxy tunnel bypass" },
  { category: "Bridges", name: "mTLS Certificate Handshake", color: "#06b6d4", dash: "dotted", arrow: "bidirectional", desc: "Two-way cryptographic server authorization validations" },
  { category: "Bridges", name: "VPC Peering Bridge route", color: "#10b981", dash: "dashed", arrow: "bidirectional", desc: "Direct private network link between disparate servers" },
  { category: "Bridges", name: "AWS IAM Policy Val Check", color: "#eab308", dash: "dotted", arrow: "forward", desc: "Identity and Access Management role confirmation link" }
];
