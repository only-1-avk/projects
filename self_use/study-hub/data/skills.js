/* Complete skill map. Row: [id, skill, depth, week, what you must be able to say or do, resource ids]
   depth: Build = you build it; Practise = you solve problems on it; Aware = you can explain it.
   week: 1-8 = taught in the 8-week plan; 0 = extension queue (do after Week 8, in the order shown, or fit into weekend slots). */
HUB.skillAreas = [];
(function () {
  function A(name, note, rows) { HUB.skillAreas.push({ name: name, note: note, rows: rows.map(function (r, i) { return { id: r[0], n: r[1], d: r[2], w: r[3], k: r[4], r: r[5] || [] }; }) }); }

  A("Python", "The language you will be tested in. You must write it without looking things up.", [
    ["py-core", "Syntax, types, control flow, functions", "Build", 1, "Explain mutable versus immutable, truthiness, scope (LEGB), default argument trap, *args and **kwargs.", ["pytut", "pytutor"]],
    ["py-coll", "Lists, dicts, sets, tuples, comprehensions", "Build", 1, "Costs: list append O(1), insert O(n), dict and set lookup O(1) average. Sort with key.", ["pytut"]],
    ["py-files", "Files, JSON, errors, context managers", "Build", 1, "with open, json load and dump, try/except/else/finally, raise from, custom exceptions.", ["pytut"]],
    ["py-oop", "OOP: classes, inheritance, dunder methods, properties", "Build", 1, "__init__, __repr__, __eq__, @property, classmethod versus staticmethod, composition over inheritance.", ["realpy"]],
    ["py-adv", "Decorators, generators, iterators, closures", "Build", 1, "Write a decorator with arguments, a generator pipeline, explain yield and lazy evaluation.", ["pylib"]],
    ["py-typing", "Type hints and mypy", "Build", 4, "Optional, Union, generics, Protocol, TypedDict; run mypy in CI.", ["pep484", "typingdoc", "mypy"]],
    ["py-dc", "Dataclasses and Pydantic models", "Build", 0, "@dataclass, frozen, field(default_factory); Pydantic validation versus dataclass.", ["dataclassesdoc", "pydantic"]],
    ["py-conc", "Threads, processes and asyncio", "Build", 4, "GIL, IO-bound versus CPU-bound, ThreadPoolExecutor, ProcessPoolExecutor, async/await, gather, never block the loop.", ["threaddoc", "asynciodoc"]],
    ["py-internal", "Python internals: memory, GIL, how code runs", "Aware", 8, "Reference counting plus garbage collector, bytecode, interning, why dict is ordered.", ["pylib"]],
    ["py-pkg", "Virtual environments, pip, uv, pyproject, packaging", "Build", 1, "Create venv, pin dependencies, lock file, build a wheel.", ["pypackaging", "uv"]],
    ["py-pbt", "Property-based testing with Hypothesis", "Practise", 4, "Write properties (invariants) instead of single examples; read a shrunk counterexample.", ["hypothesis", "kiropbt"]],
    ["py-test", "pytest: fixtures, parametrize, mocks", "Build", 4, "Arrange-act-assert, fixtures, monkeypatch, test a FastAPI app with a test client.", ["pytest"]],
    ["py-quality", "ruff, Bandit, pre-commit", "Build", 4, "Lint, format and security scan before every commit.", ["ruff", "bandit", "precommit"]],
    ["py-profile", "Profiling and performance", "Practise", 0, "Use cProfile and timeit; fix the real hotspot, not a guess.", ["cprofile", "pytime"]],
    ["py-regex", "Regular expressions", "Practise", 1, "Groups, anchors, greedy versus lazy, re.findall and re.sub.", ["pytut"]],
    ["py-data", "pandas and numpy basics", "Aware", 0, "Load CSV, filter, group, merge. Enough to read a data script.", ["kagglelearn"]],
    ["py-go", "Go (optional stretch)", "Aware", 0, "Goroutines, channels, simple HTTP server. Read-level only.", ["roadmap"]]
  ]);

  A("Git, command line and tools", "Daily habits. Interviewers notice if you are slow here.", [
    ["git-core", "Git: init, add, commit, branch, merge, rebase, stash", "Build", 1, "Explain the three areas (working tree, index, repository) and what each command moves.", ["progit", "gitdocs"]],
    ["git-remote", "GitHub: remote, push, pull, pull requests, issues", "Build", 1, "Fork, branch, pull request, review, squash merge; SSH key setup.", ["ghdocs", "ghcli"]],
    ["git-conflict", "Conflicts, reset, revert, reflog, cherry-pick", "Build", 1, "Undo any mistake: revert versus reset, recover a lost commit with reflog.", ["progit"]],
    ["git-flow", "Team workflows and commit style", "Practise", 1, "GitHub flow, trunk-based, conventional commits, semantic versioning.", ["convcommit", "semver"]],
    ["cli-linux", "Linux command line", "Build", 2, "ls, cd, grep, find, sed, awk, xargs, pipes, redirects, chmod, ps, top, kill, df, du, tail -f.", ["linuxj", "explainsh"]],
    ["cli-win", "Windows command line and WSL", "Practise", 1, "PowerShell and cmd equivalents; install WSL for Linux tools.", ["wsl"]],
    ["cli-shell", "Shell scripting", "Build", 2, "Variables, loops, if, exit codes, set -e, cron, a backup script.", ["explainsh"]],
    ["cli-net", "curl, ssh, scp, ping, dig, netstat", "Build", 2, "Call an API with curl, debug DNS with dig, check open ports.", ["httpie", "tldr"]],
    ["tool-editor", "VS Code, debugger, extensions", "Build", 1, "Breakpoints, watch, launch.json, Python interpreter selection.", ["vscode"]],
    ["tool-db", "DBeaver or pgAdmin for SQL work", "Build", 2, "Connect to Postgres in Docker, run queries, read plans.", ["dbeaver", "pgadmin"]],
    ["tool-api", "Postman, Bruno, Swagger UI", "Build", 3, "Save a collection, use environments, run tests.", ["postman", "bruno"]],
    ["tool-docs", "README, diagrams, notes", "Build", 1, "README with setup, usage, design; draw with Mermaid or Excalidraw.", ["ghreadme", "mermaid", "excalidraw"]]
  ]);

  A("Databases and caching", "Your strongest area. Make it the thing that sets you apart.", [
    ["db-sql", "SQL: select, joins, group by, subqueries", "Build", 2, "Explain inner, left, full join; WHERE versus HAVING; NULL logic.", ["sqlbolt", "sqlzoo", "pgtut"]],
    ["db-adv", "CTEs, window functions, recursive queries", "Build", 2, "ROW_NUMBER, RANK, LAG, running totals; top N per group.", ["modernsql", "lcsql", "datalemur"]],
    ["db-design", "Schema design and normalisation", "Build", 2, "1NF to 3NF, keys, constraints, one to many, many to many, when to denormalise.", ["cmudb"]],
    ["db-index", "Indexes and EXPLAIN", "Build", 2, "B-tree, composite order, covering, partial; read a plan and spot a seq scan.", ["indexluke", "pgexplain"]],
    ["db-tx", "Transactions, isolation levels, locking", "Build", 2, "ACID, anomalies, MVCC, deadlocks, SELECT FOR UPDATE.", ["pgdocs"]],
    ["db-orm", "SQLAlchemy and Alembic migrations", "Build", 3, "Session, relationships, N+1, safe migrations.", ["sqla", "alembic"]],
    ["db-oracle", "Oracle to Postgres mapping", "Build", 2, "Sequences, ROWNUM versus LIMIT, packages versus schemas, dual, NVL versus COALESCE.", ["pgdocs"]],
    ["db-plpgsql", "PL/SQL skills kept sharp through PL/pgSQL", "Practise", 0, "Port three of your Oracle procedures to PL/pgSQL functions and triggers.", ["plpgsql"]],
    ["db-redis", "Redis: types, caching, TTL, pub/sub, rate limiting", "Aware", 5, "Cache-aside, eviction, sorted-set leaderboard, token bucket in Redis.", ["redisdocs", "redisu"]],
    ["db-pool", "Connection pooling", "Aware", 0, "Why too many connections hurt; pool size; PgBouncer modes.", ["pgbouncer"]],
    ["db-repl", "Replication, partitioning, sharding", "Aware", 0, "Read replicas and lag, range partitioning, shard keys and hot spots.", ["pgrepl", "pgpartition", "ddia"]],
    ["db-ops", "Backups, point-in-time recovery, safe migrations, slow-query logs", "Aware", 0, "Test a restore; add columns without locks; find slow queries.", ["pgdocs", "alembic"]],
    ["db-nosql", "MongoDB, DynamoDB, Elasticsearch overview", "Aware", 6, "When each fits; DynamoDB key design; inverted index.", ["mongou", "dynamodb"]],
    ["db-vector", "pgvector and vector search", "Build", 7, "Store embeddings, cosine distance, IVFFlat versus HNSW.", ["pgvector"]],
    ["db-tune", "End-to-end performance tuning", "Practise", 0, "Take a slow query from 2 s to 20 ms with an index and a rewrite; write up the steps.", ["pgexplain", "indexluke"]]
  ]);

  A("Backend and APIs", "What most 20-25 LPA postings test.", [
    ["be-http", "HTTP, REST design, status codes", "Build", 2, "Methods, idempotency, 401 versus 403, resource naming, caching headers.", ["mdnhttp", "rest", "rfc9110"]],
    ["be-fastapi", "FastAPI: routes, dependencies, validation", "Build", 3, "Dependency injection, Pydantic models, background tasks, OpenAPI docs.", ["fastapi"]],
    ["be-api", "Pagination, filtering, versioning, error format", "Build", 3, "Cursor pagination, /v1, Problem Details.", ["rfc9457"]],
    ["be-idem", "Idempotent endpoints and webhooks", "Build", 3, "Idempotency key table; verify webhook signatures; retries.", ["idempo", "webhooks", "stripeidem"]],
    ["be-auth", "JWT, OAuth2, OIDC, password hashing", "Build", 4, "Login flow, refresh tokens, scopes, PKCE, Argon2 or bcrypt.", ["jwtio", "oauth2", "oidc"]],
    ["be-authz", "Authorisation: RBAC, ownership checks", "Build", 4, "Avoid IDOR; role and owner checks in dependencies.", ["owaspapi"]],
    ["be-owasp", "OWASP Top 10 and API Top 10", "Practise", 4, "Name each risk and the fix for it.", ["owasp10", "owaspapi"]],
    ["be-django", "Django and Django REST Framework", "Practise", 5, "Models, admin, ORM, serializers, viewsets; one CRUD API with tests.", ["djangotut", "drfquick"]],
    ["be-bg", "Background jobs and scheduling (Celery)", "Aware", 5, "Celery workers, retries, periodic tasks, cron.", ["celery"]],
    ["be-ws", "WebSockets and server-sent events", "Build", 5, "Chat room with WebSockets; when to use SSE.", ["rfc6455", "mdnsse"]],
    ["be-grpc", "gRPC and GraphQL awareness", "Aware", 0, "Protobuf, streaming, versus REST; GraphQL N+1 and DataLoader.", ["grpc", "graphql", "protobuf"]],
    ["be-load", "Load testing", "Build", 5, "Locust script; read p95 and error rate.", ["locust"]],
    ["be-config", "Config, secrets, 12-factor", "Build", 3, "Environment variables, no secrets in Git, settings class.", ["twelvefactor"]],
    ["be-log", "Structured logging and error handling", "Build", 3, "JSON logs with request id; one error format.", ["otel"]]
  ]);

  A("Messaging and reliability", "Common in payment and fintech interviews.", [
    ["ms-queue", "Queues: RabbitMQ and SQS", "Aware", 5, "Ack, nack, prefetch, dead-letter queue, visibility timeout.", ["rabbitdocs", "sqsdocs"]],
    ["ms-kafka", "Kafka: topics, partitions, consumer groups", "Aware", 5, "Ordering per partition, offsets, replay, retention, exactly-once limits.", ["kafkadocs", "confluent"]],
    ["ms-retry", "Retries, backoff, idempotent consumers", "Build", 5, "Exponential backoff with jitter; dedupe by message id.", ["idempo"]],
    ["ms-outbox", "Outbox, saga, event-driven design", "Practise", 5, "Why dual writes fail; outbox table; saga compensations.", ["mspatterns"]],
    ["ms-dlq", "Dead-letter queues, backpressure, ordering", "Aware", 0, "What to do with poison messages; slow consumers; keyed ordering.", ["rabbitdocs", "kafkadocs"]],
    ["ms-cb", "Circuit breakers, timeouts, bulkheads", "Practise", 0, "Set timeouts everywhere; open the breaker after failures; degrade gracefully.", ["mspatterns"]],
    ["ms-events", "CloudEvents and AsyncAPI", "Aware", 0, "Event envelope and documenting event APIs.", ["cloudevents", "asyncapi"]]
  ]);

  A("Cloud, DevOps and infrastructure", "Enough to deploy and run what you build.", [
    ["dv-linuxops", "Linux for servers: processes, permissions, systemd, logs", "Build", 2, "Find why a process is slow or dead.", ["linuxj"]],
    ["dv-net", "Networking: TCP, DNS, TLS, load balancing", "Practise", 2, "What happens when you type a URL; handshake steps.", ["howdns", "cfhttp", "hpbn"]],
    ["dv-docker", "Docker and Compose", "Build", 2, "Dockerfile layers, multi-stage, volumes, networks, Compose with Postgres and Redis.", ["dockerdocs", "dockerstart"]],
    ["dv-ci", "GitHub Actions CI/CD", "Build", 4, "Test, lint, build image, deploy on merge; secrets in Actions.", ["ghactions"]],
    ["dv-aws", "AWS: EC2, RDS, S3, IAM, VPC", "Build", 6, "Deploy the API, restrict a security group, use a role not a key.", ["awsdocs", "awsfree", "skillbuilder"]],
    ["dv-obs", "Logs, metrics, traces, dashboards, alerts", "Build", 6, "Instrument a service; build a Grafana dashboard; write one useful alert.", ["otel", "prom", "grafana"]],
    ["dv-k8s", "Kubernetes basics", "Practise", 5, "Pod, Deployment, Service, probes, config; run PayLedger on a local kind cluster.", ["k8sbasics", "kind", "killercoda"]],
    ["dv-iac", "Infrastructure as code: Terraform awareness", "Aware", 0, "Write a small Terraform file that makes a bucket; plan versus apply; state.", ["terraform", "opentofu"]],
    ["dv-helm", "Helm charts (Argo CD awareness)", "Practise", 6, "Write a Helm chart for PayLedger; values per environment; helm upgrade and rollback.", ["helm", "argocd"]],
    ["dv-azure", "Azure awareness: App Service, AKS, Azure OpenAI", "Aware", 6, "Map App Service, AKS, Blob, Entra ID and Azure OpenAI to their AWS equivalents.", ["azaws", "ai900"]],
    ["dv-rel", "Release patterns: blue-green, canary, feature flags, rollback", "Aware", 6, "Pick a pattern and explain the rollback.", ["k8sbasics"]],
    ["dv-sec", "Secrets, KMS, least privilege", "Practise", 4, "Where secrets live; rotate; no long-lived keys.", ["awsdocs"]],
    ["dv-cert", "AWS Cloud Practitioner or similar", "Build", 7, "Pass the exam or finish the learning path.", ["awscp", "skillbuilder"]]
  ]);

  A("AI engineering", "Your growth lane and your differentiator.", [
    ["ai-basics", "How LLMs work: tokens, context, temperature", "Aware", 2, "Explain tokens, context window, sampling, hallucination.", ["dlai", "hflearn"]],
    ["ai-api", "LLM APIs: Claude, OpenAI, Gemini", "Build", 2, "Messages, system prompts, streaming, errors and rate limits.", ["claudedocs", "openaidocs", "gemini"]],
    ["ai-prompt", "Prompting and structured output", "Build", 7, "Few-shot, JSON schema output, tool calling.", ["promptdocs", "promptguide"]],
    ["ai-embed", "Embeddings, chunking, vector search", "Build", 7, "Embed, store in pgvector, search, rerank.", ["pgvector", "mteb"]],
    ["ai-rag", "RAG system end to end", "Build", 7, "Ingest, chunk, retrieve, generate with citations, handle no answer.", ["ragas", "p_rag"]],
    ["ai-agent", "Agents, tool use, MCP, LangGraph", "Build", 7, "Loop, tools, state, limits, human confirmation; build an MCP server.", ["langgraph", "mcp", "mcpspec"]],
    ["ai-eval", "Evals for LLM and RAG systems", "Build", 7, "Golden set, faithfulness, retrieval recall, LLM as judge.", ["ragas"]],
    ["ai-guard", "Guardrails and prompt-injection defence", "Practise", 7, "Untrusted text, limited tools, output checks, OWASP LLM Top 10.", ["owaspllm"]],
    ["ai-cost", "Cost, latency and tracing for LLM apps", "Practise", 0, "Token budgets, caching, smaller models, trace spans.", ["otelgenai"]],
    ["ai-gateway", "LLM gateways and fallbacks", "Aware", 0, "One proxy for keys, retries and provider failover.", ["claudedocs"]],
    ["ai-codetools", "Build an MCP server; AI coding tools on a real repo", "Practise", 5, "Use an AI coding assistant with review discipline; build a small MCP server.", ["mcppy", "mcp", "claudecode", "copilot"]],
    ["ai-framework", "LangChain and LangGraph", "Build", 7, "Build the LedgerAssist agent as a LangGraph graph; know when plain code is simpler.", ["langgraph", "langchaindocs"]],
    ["ai-ft", "Fine-tuning (LoRA) versus RAG, Hugging Face basics", "Practise", 7, "Run a pipeline, LoRA-tune a small model on a tiny dataset, explain when to fine-tune instead of RAG.", ["hfdocs", "peft", "hflearn"]],
    ["ai-tools", "AI coding tools: using and reviewing their output", "Build", 1, "Give clear tasks, read every diff, run tests, never paste secrets.", ["ghskills"]],
    ["ai-gov", "AI governance: NIST AI RMF, ISO 42001, EU AI Act", "Aware", 0, "One sentence each and why a bank would ask.", ["nistai", "iso42001", "euaiact"]],
    ["ai-math", "Maths for AI: vectors, probability, cosine similarity", "Aware", 0, "Dot product, cosine, mean and variance, conditional probability, Bayes.", ["dlai"]]
  ]);

  A("Computer science fundamentals", "Asked in every screening round.", [
    ["cs-dsa", "Data structures and algorithms by pattern", "Practise", 3, "Recognise the pattern, state the time and space cost, code it cleanly.", ["neetmap", "leetcode"]],
    ["cs-os", "Operating systems", "Practise", 2, "Process versus thread, scheduling, memory, paging, deadlock, file system, system calls.", ["ostep"]],
    ["cs-net", "Computer networks", "Practise", 2, "OSI and TCP/IP, TCP versus UDP, DNS, HTTP, TLS, NAT.", ["osi", "hpbn"]],
    ["cs-dbms", "DBMS theory", "Practise", 2, "Keys, normal forms, ACID, indexing, transactions, relational algebra.", ["cmudb"]],
    ["cs-oop", "OOP, SOLID and design patterns", "Practise", 0, "Explain each SOLID letter with a code example; Factory, Strategy, Observer, Adapter, Decorator.", ["solidref"]],
    ["cs-lld", "Low-level design and machine coding", "Practise", 0, "Parking lot, elevator, LRU cache, rate limiter, splitwise; classes in 45 minutes.", ["lldgit", "solidref"]],
    ["cs-sec", "Security basics", "Practise", 4, "Hashing versus encryption, TLS, XSS, CSRF, SQL injection.", ["owasp10", "mdncsp"]],
    ["cs-math", "Maths and logic: probability, combinatorics", "Aware", 0, "Permutations, combinations, expected value; enough for puzzles and AI.", ["cpalgo"]]
  ]);

  A("System design", "Rounds for 4+ years of experience.", [
    ["sd-method", "Method: requirements, estimates, API, data, design, deep dive, failures", "Practise", 3, "Follow the same order every time.", ["sdprimer", "hellosd"]],
    ["sd-blocks", "Building blocks: cache, queue, load balancer, CDN, DB, search", "Practise", 3, "Say what each does, when to add it, and its cost.", ["bytebyte", "ddia"]],
    ["sd-classic", "Twelve classic designs", "Practise", 8, "URL shortener to trading app; one page per design in this site.", ["hellosd", "bytebyte"]],
    ["sd-dist", "Distributed systems basics: CAP, consensus, quorum", "Aware", 8, "Plain explanations and one real example each.", ["ddia", "raftsite"]],
    ["sd-micro", "Microservices and event-driven architecture", "Aware", 5, "Boundaries, API gateway, saga, when not to split.", ["microsvc", "mspatterns"]],
    ["sd-estimate", "Back-of-envelope estimation", "Practise", 3, "QPS, storage, bandwidth, memory from daily users.", ["latency"]],
    ["sd-lb", "Load balancing and caching layers", "Practise", 5, "L4 versus L7, round robin, least connections, cache invalidation.", ["cfhttp"]],
    ["sd-ai", "AI system design: RAG product, agent platform", "Practise", 7, "Ingestion, retrieval, evals, cost, guardrails.", ["latentspace"]],
    ["sd-case", "Real case studies and postmortems", "Aware", 0, "Read one a week; summarise cause, fix, lesson.", ["postmortems", "awesomescale", "highscale"]]
  ]);

  A("Production engineering", "What separates a coder from an engineer.", [
    ["pe-debug", "Debugging: reading stack traces, reproducing, bisecting", "Build", 0, "State a hypothesis, test it, change one thing at a time.", ["pytutor"]],
    ["pe-incident", "Incident response and blameless postmortems", "Aware", 0, "Roles, mitigate first, timeline, actions; write one postmortem for your own bug.", ["srebook", "postmortems"]],
    ["pe-slo", "SLI, SLO, SLA, error budgets", "Aware", 6, "Define an SLO for PayLedger and how you would alert on it.", ["sre", "srebook"]],
    ["pe-degrade", "Graceful degradation and failure handling", "Practise", 0, "Fallbacks, timeouts, partial results; test with a killed dependency.", ["mspatterns"]],
    ["pe-perf", "Performance and capacity", "Practise", 0, "Find the bottleneck with profiling and load tests before scaling.", ["locust", "cprofile"]],
    ["pe-debt", "Refactoring and technical debt", "Aware", 0, "Small safe steps with tests.", ["refactoring"]],
    ["pe-spec", "Specs, invariants and spec-driven work with AI agents", "Practise", 5, "Write spec.md before prompting; turn each requirement into a test or property; accept AI code only when they pass.", ["kiropbt", "hypothesis"]],
    ["pe-formal", "Formal verification awareness: TLA+, Lean, model checking", "Aware", 8, "Explain what a model checker or proof finds that tests miss; read one small TLA+ spec.", ["learntla", "lean", "kleppfv"]],
    ["pe-review", "Code review", "Practise", 4, "Review a pull request for bugs, tests, naming and risk.", ["ghdocs"]]
  ]);

  A("Career and interviews", "Turns skill into offers.", [
    ["cr-resume", "Resume and LinkedIn (ATS-ready)", "Build", 8, "One page; numbers; keywords from real postings.", ["rxresume", "linkedinjobs"]],
    ["cr-github", "GitHub profile, project READMEs, deployed demos", "Build", 8, "Three pinned repos with live links.", ["ghreadme", "ghpages"]],
    ["cr-apply", "Applications, referrals, tracking", "Build", 6, "Five referrals a week; track in a sheet.", ["naukri", "linkedinjobs", "wellfound", "instahyre"]],
    ["cr-behave", "Behavioural interviews (STAR)", "Practise", 8, "Six stories: conflict, failure, ownership, deadline, learning, leadership.", ["starmethod"]],
    ["cr-walk", "Project walkthrough and demo video", "Practise", 8, "Two-minute pitch and a five-minute demo.", ["ghreadme"]],
    ["cr-mock", "Mock interviews", "Practise", 8, "At least four: coding, system design, SQL, behavioural.", ["pwd"]],
    ["cr-oss", "Open-source contribution", "Practise", 0, "One merged pull request to a small project.", ["gfi", "ghskills"]],
    ["cr-offer", "Offer comparison and negotiation", "Aware", 8, "Compare total pay, growth and risk; counter with data.", ["levels", "negotiate"]],
    ["cr-cert", "Certifications (Claude, Google, AWS)", "Build", 7, "Finish the ones you started; list on resume.", ["anthacad", "gskills", "awscp"]],
    ["cr-news", "Keep up: news, papers, releases", "Aware", 0, "Twenty minutes a day from the News page; one paper a week.", ["hn", "tldrnews", "arxivai"]]
  ]);
})();
