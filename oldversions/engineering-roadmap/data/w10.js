RM.weeks.push({
  n: 10,
  title: "Distributed systems and Kubernetes",
  theme: "Understand how systems fail at scale and how to keep them running.",
  objectives: [
    "Explain failure modes, CAP, consistency models and the idea of consensus in plain words",
    "Know when microservices help and when they hurt; apply timeouts, retries and circuit breakers",
    "Run PayLedger on a local Kubernetes cluster with several replicas and health probes",
    "Compare Postgres, MongoDB, DynamoDB and Elasticsearch for real use cases",
    "Practise harder graph and DP problems; design a news feed and autocomplete"
  ],
  deliverable: "PayLedger running on a local Kubernetes cluster with 3 replicas, a resilience test showing a circuit breaker opening when a dependency fails, and a written comparison of Postgres, MongoDB, DynamoDB and Elasticsearch for three use cases.",

  m1: {
    focus: "Distributed systems thinking, resilience patterns and Kubernetes basics.",
    learn: [
      "Failure modes: partial failure, network partitions, slow dependencies, clock skew",
      "CAP and PACELC in practice; strong, eventual and causal consistency",
      "Consensus and leader election (the Raft idea, not the proof)",
      "Microservices: service boundaries, sync vs async calls, API gateway, service discovery, saga pattern",
      "Resilience: timeouts, retries, circuit breaker, bulkhead, graceful degradation",
      "Load balancing: L4 vs L7, algorithms, health checks",
      "Kubernetes: pods, deployments, services, ConfigMaps, Secrets, probes, scaling, rolling updates",
      "Infrastructure as code: what Terraform does (awareness)",
      "Optional stretch: A Tour of Go and one tiny Go service"
    ],
    how: [
      "For every component in PayLedger ask: what happens if it is slow? what if it is down? what if it lies?",
      "Run Kubernetes locally with kind; break a pod on purpose and watch the recovery.",
      "Write each pattern's trade-offs in two columns: helps / costs.",
      "Do the Go stretch only if all other tasks are done."
    ],
    do: [
      "Create a kind cluster; deploy PayLedger with 3 replicas, a Service, ConfigMap, Secret and readiness/liveness probes",
      "Kill a pod, watch it return; do a rolling update; roll it back",
      "Put nginx in front of two app containers in Compose and test load balancing",
      "Add a circuit breaker around the fake bank service and write a test that opens and closes it",
      "Write on paper a saga for a transfer that spans two services, with compensating steps",
      "Write a 20-line Terraform file for an S3 bucket (read and plan only; do not apply)",
      "Optional: finish A Tour of Go and write a /health service"
    ],
    links: [
      ["Kubernetes basics tutorial", "https://kubernetes.io/docs/tutorials/kubernetes-basics/"],
      ["kind (Kubernetes in Docker)", "https://kind.sigs.k8s.io/"],
      ["microservices.io patterns", "https://microservices.io/patterns/index.html"],
      ["Saga pattern", "https://microservices.io/patterns/data/saga.html"],
      ["Martin Fowler: circuit breaker", "https://martinfowler.com/bliki/CircuitBreaker.html"],
      ["NGINX: HTTP load balancing", "https://nginx.org/en/docs/http/load_balancing.html"],
      ["Terraform tutorials", "https://developer.hashicorp.com/terraform/tutorials"],
      ["A Tour of Go", "https://go.dev/tour/"]
    ]
  },

  m2: {
    focus: "Industry-standard databases beyond Postgres, and how to choose between them.",
    learn: [
      "MongoDB: document model, embedding vs referencing, when it fits",
      "DynamoDB: partition key and sort key, designing from access patterns, single-table idea",
      "Elasticsearch: inverted index, full-text search vs database queries",
      "MySQL vs Postgres: the practical differences",
      "Postgres JSONB as the middle ground",
      "Polyglot persistence: one source of truth, other stores as copies"
    ],
    how: [
      "For each database write: best at, bad at, one real use case, one failure story.",
      "Model the same PayLedger data in two databases and note what got easier or harder.",
      "Decide by access pattern, not by fashion."
    ],
    do: [
      "Run MongoDB in Docker; store transfers as documents; run 5 queries",
      "Experiment with a JSONB column in Postgres for flexible metadata; index it",
      "Read the DynamoDB design guide and sketch PayLedger's access patterns for a key-value design",
      "Write the comparison table for 3 use cases (ledger, product search, session store)",
      "Answer 10 database-choice interview questions aloud"
    ],
    links: [
      ["MongoDB manual", "https://www.mongodb.com/docs/manual/"],
      ["PostgreSQL: JSON types", "https://www.postgresql.org/docs/current/datatype-json.html"],
      ["DynamoDB developer guide", "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html"],
      ["The DynamoDB Guide", "https://www.dynamodbguide.com/"],
      ["Elasticsearch reference", "https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html"]
    ]
  },

  m3: {
    focus: "System design intensive, harder graph and DP problems, and the elevator machine-coding problem.",
    learn: [
      "Shortest paths (Dijkstra), union-find",
      "Two-dimensional dynamic programming",
      "News feed design: fan-out on write vs read, ranking, caching",
      "Search autocomplete: tries, caching, ranking",
      "LLD: elevator system using the State pattern"
    ],
    how: [
      "DSA 8:00-8:45 PM daily; record time taken for each problem.",
      "Design hours: feed on Tuesday, autocomplete on Thursday; each timed to 45 minutes and spoken aloud.",
      "Mock interview #3: a coding round with a friend or platform."
    ],
    do: [
      "Solve 8: Network Delay Time, Cheapest Flights Within K Stops, Number of Connected Components, Redundant Connection, Unique Paths, Longest Common Subsequence, Edit Distance, Coin Change II",
      "Write the news feed and autocomplete design docs",
      "Implement the elevator LLD with tests",
      "Complete mock interview #3 and list 3 fixes",
      "Add a resilience section to the PayLedger README (timeouts, retries, breaker, degrade)"
    ],
    project: {
      name: "PayLedger on Kubernetes with resilience tests",
      text: "Run on kind with 3 replicas, add the circuit breaker and prove it with a failure-injection test."
    },
    interview: [
      "What does CAP mean in practice? Give an example from payments.",
      "Why can microservices be worse than a monolith?",
      "How does a circuit breaker work and when would it hurt?",
      "What happens in Kubernetes when a pod crashes? When a node dies?",
      "Design a news feed."
    ],
    behavioural: [
      "Prepare a STAR story about a technical decision with real trade-offs: options, how you chose, the result."
    ],
    links: [
      ["NeetCode roadmap", "https://neetcode.io/roadmap"],
      ["System Design Primer", "https://github.com/donnemartin/system-design-primer"],
      ["ByteByteGo", "https://bytebytego.com/"],
      ["Designing Data-Intensive Applications (book site)", "https://dataintensive.net/"]
    ]
  },

  m4: {
    focus: "Convert applications into interviews and prepare to be asked about your work.",
    learn: [
      "Following up professionally after applications and interviews",
      "Preparing questions to ask interviewers",
      "Managing several interview processes at once"
    ],
    how: [
      "Keep one tracker; review it every night for 10 minutes.",
      "After each interview write: what was asked, what went well, what to fix.",
      "Send a short thank-you note within 24 hours."
    ],
    do: [
      "Send 12 applications; follow up on all open ones older than 5 days",
      "Take the AWS Cloud Practitioner exam this week or next",
      "Write a list of 8 questions to ask interviewers",
      "Comment thoughtfully on 5 engineers' posts on LinkedIn",
      "Do 2 mock interviews with feedback"
    ],
    links: [
      ["AWS Certification", "https://aws.amazon.com/certification/"],
      ["Tech Interview Handbook", "https://www.techinterviewhandbook.org/"],
      ["LinkedIn Jobs", "https://www.linkedin.com/jobs/"],
      ["Naukri", "https://www.naukri.com/"]
    ]
  },

  review: ["Phase 3 complete: I can explain how my system behaves when each dependency fails"]
});
