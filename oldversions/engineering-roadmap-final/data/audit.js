/* Coverage audit. src: "x" = from your Excel roadmap, "new" = added gap. w = weeks that teach it. */
(function () {
  function a(area, rows) {
    return { area: area, items: rows.map(function (r) { return { n: r[0], w: r[1], src: r[2] === "new" ? "new" : "x" }; }) };
  }
  window.RM_AUDIT = [
    a("Programming languages", [
      ["Python syntax, data types, control flow, functions", [1, 2], "x"],
      ["Collections, OOP, files, errors, JSON, modules, venv", [2], "x"],
      ["Comprehensions, generators, decorators, typing, dataclasses", [3], "x"],
      ["Async and concurrency (threads, processes, asyncio)", [7], "x"],
      ["Python internals recap (GIL, memory, how Python runs)", [7, 13], "x"],
      ["Bash and shell scripting", [1, 9], "x"],
      ["Go (optional stretch)", [10], "x"]
    ]),
    a("Backend development & APIs", [
      ["REST API design", [4], "x"],
      ["FastAPI", [4, 5], "x"],
      ["Pydantic and OpenAPI/Swagger", [4], "x"],
      ["OAuth2 and JWT", [5], "x"],
      ["API versioning, pagination, error format, rate limits", [5], "new"],
      ["Webhooks and idempotent endpoints", [8], "new"],
      ["Background work and scheduled jobs", [8], "x"]
    ]),
    a("Databases & caching", [
      ["SQL fundamentals (joins, grouping, subqueries)", [1, 2], "x"],
      ["PostgreSQL and Oracle differences", [1, 2], "x"],
      ["Window functions and CTEs", [3], "x"],
      ["Schema design and normalization", [4], "x"],
      ["SQLAlchemy and Alembic migrations", [4], "x"],
      ["Indexes and query optimization (EXPLAIN)", [5], "x"],
      ["Transactions, isolation and locking", [6], "x"],
      ["PL/SQL kept sharp via PL/pgSQL port", [2, 6], "x"],
      ["Redis caching, pub/sub and rate limiting", [7], "x"],
      ["Replication, partitioning, sharding and connection pooling", [8], "new"],
      ["Production database operations (backups, safe migrations, slow-query monitoring)", [9], "new"],
      ["MongoDB, DynamoDB and Elasticsearch overview", [10], "new"],
      ["pgvector and vector search", [11], "x"],
      ["End-to-end database performance tuning", [12], "new"]
    ]),
    a("Messaging, events & async", [
      ["Celery", [8], "x"],
      ["RabbitMQ", [8], "x"],
      ["Kafka", [8], "x"],
      ["Idempotency and retries", [8], "x"],
      ["Outbox pattern and event-driven design", [8], "x"],
      ["Dead-letter queues, backpressure, ordering", [8], "new"],
      ["Circuit breakers and timeouts", [10], "x"]
    ]),
    a("Cloud, DevOps & developer tools", [
      ["Git, GitHub and team workflows", [1, 6], "x"],
      ["Linux basics", [1, 9], "x"],
      ["Docker and Compose", [6], "x"],
      ["Config, secrets and the 12-factor approach", [6], "new"],
      ["GitHub Actions CI/CD", [9], "x"],
      ["AWS: EC2, RDS, S3, IAM", [9], "x"],
      ["Logs, metrics, traces and dashboards", [9], "x"],
      ["Kubernetes basics", [10], "x"],
      ["Infrastructure as code (Terraform awareness)", [10], "new"]
    ]),
    a("AI, LLMs & AI systems", [
      ["LLM APIs (OpenAI and Claude)", [11], "x"],
      ["Prompt engineering and structured output", [11], "x"],
      ["Embeddings, RAG and vector search", [11], "x"],
      ["LangChain", [11], "x"],
      ["Using AI coding tools well (and reviewing their output)", [11], "new"],
      ["LangGraph and agents", [12], "x"],
      ["LLM and RAG evaluation", [12], "x"],
      ["Guardrails, Model Armor and prompt-injection defence", [12], "x"],
      ["LLM gateways", [12], "x"],
      ["Deploying agents to the cloud and dynamic tool output", [12], "x"],
      ["LLM cost, latency and tracing", [12], "new"]
    ]),
    a("Testing, quality & best practice", [
      ["pytest and unit testing", [3, 6], "x"],
      ["Integration testing", [6], "x"],
      ["ruff, Bandit, mypy and pre-commit", [6], "x"],
      ["Code review", [6], "x"],
      ["Test strategy: mocks, fixtures, test data", [6], "new"]
    ]),
    a("Computer science fundamentals", [
      ["DSA by pattern (arrays to dynamic programming)", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], "x"],
      ["Operating systems", [2, 6, 9], "x"],
      ["Networking and HTTP", [3, 4], "x"],
      ["DBMS theory", [4, 5, 6], "x"],
      ["Software engineering, SOLID, design patterns", [2, 9], "x"],
      ["Security basics (OWASP)", [5], "x"],
      ["Maths and logic (probability, vectors)", [11, 12], "x"]
    ]),
    a("System design & architecture", [
      ["Classic designs (URL shortener, pastebin, rate limiter, notifications, payments, chat, feed, autocomplete, AI chat, agents)", [3, 6, 5, 7, 8, 9, 10, 11, 12, 13], "x"],
      ["Distributed systems basics", [10], "x"],
      ["Microservices and event-driven architecture", [8, 10], "x"],
      ["Load balancing and caching layers", [7, 10], "x"],
      ["Low-level design / machine coding rounds", [2, 3, 4, 5, 7, 8, 9, 10, 11], "new"],
      ["Back-of-envelope estimation", [5], "new"]
    ]),
    a("Production engineering", [
      ["Debugging method and reading stack traces", [1, 13], "new"],
      ["Failure handling and graceful degradation", [10, 13], "new"],
      ["Incident response and postmortems", [13], "new"],
      ["Performance profiling", [12, 13], "new"]
    ]),
    a("Career & professional growth", [
      ["GitHub profile and project READMEs", [1], "new"],
      ["LinkedIn and resume (ATS-ready)", [1, 2, 5], "new"],
      ["Certifications (AWS)", [3, 9], "new"],
      ["Open-source contributions", [3, 11], "new"],
      ["Networking and referrals", [4, 5], "new"],
      ["Job applications and tracking", [6, 7, 8, 9, 10, 11, 12, 13], "new"],
      ["Behavioural interviews and technical communication", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], "new"],
      ["Mock interviews", [6, 8, 10, 12, 13], "new"],
      ["Project walkthrough and demo storytelling", [8, 12, 13], "new"],
      ["Offer comparison and negotiation", [13], "new"]
    ])
  ];
})();
