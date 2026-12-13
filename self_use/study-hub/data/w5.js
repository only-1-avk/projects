/* Week 5: 4 Jan - 10 Jan 2027. Redis, queues, async services, WebSockets. */
var B = HUB.B;
HUB.W(5, {
  title: "Redis, queues and event-driven services",
  theme: "Make PayLedger fast and let slow work run in the background. Start referral messages.",
  outcomes: [
    "Cache with Redis using TTLs and explain cache invalidation",
    "Run background tasks with Celery and a broker",
    "Explain queue vs topic, at-least-once delivery, retries, and dead-letter queues",
    "Publish and consume events with Kafka or RabbitMQ and make consumers idempotent",
    "Add a WebSocket endpoint for live updates",
    "Solve 10 problems: binary search and linked lists"
  ],
  deliverable: "PayLedger v0.3.0: Redis cache and rate limiter, a Celery email task, an event consumer that builds a daily report, a WebSocket status feed, and load-test numbers.",
  proof: ["Cached endpoint is faster, with numbers", "Duplicate event test passes", "Locust report saved", "5 referral messages sent"]
}, [
  ["Redis caching",
    B("Redis fundamentals", [
      "Run Redis in Docker; redis-cli: SET, GET, EXPIRE, HSET, INCR, LPUSH, ZADD",
      "Cache-aside pattern, TTL, invalidation on write, cache stampede",
      "Read how Redis persistence (RDB, AOF) works"
    ], ["redisdocs", "redisu", "dockerdocs"]),
    B("DSA: binary search (web)", [
      "Binary Search, Search a 2D Matrix, Koko Eating Bananas",
      "Write the loop invariant: what is always true in the loop"
    ], ["leetcode", "neet150", "visualgo"]),
    B("Cache PayLedger reads", [
      "Cache GET /accounts/{id} for 60 seconds; delete the key on transfer",
      "Measure latency before and after with a simple script",
      "Add Redis to docker compose"
    ], ["redisdocs", "fastapi"]),
    B("Notes and outreach", [
      "Write cache.md: what you cache, TTLs, invalidation rules",
      "Send 2 referral messages: short, specific, with your GitHub link",
      "Commit"
    ], ["linkedinjobs", "techhb"])],
  ["Redis rate limiter and async",
    B("Redis in the rate limiter and async Redis", [
      "Rewrite the Week 4 rate limiter with Redis INCR and EXPIRE, then with a Lua script or sorted set",
      "Use redis-py's async client in an async endpoint",
      "Understand atomic operations and why they matter"
    ], ["redisdocs", "fastapi"]),
    B("DSA: binary search (web)", [
      "Find Minimum in Rotated Sorted Array and Search in Rotated Sorted Array",
      "Time and Median of Two Sorted Arrays: read the idea only"
    ], ["leetcode", "neet150"]),
    B("Build and test", [
      "Tests for the Redis limiter with a test Redis container or fakeredis",
      "Show a 429 after the limit and recovery after the window"
    ], ["pytest"]),
    B("Outreach", [
      "Send 2 more referral messages to people at target companies",
      "Update the Job Search list in your notes"
    ], ["naukri", "wellfound", "instahyre"])],
  ["Celery and background jobs",
    B("Celery", [
      "Concepts: producer, broker, worker, result backend, retries, eta",
      "Install Celery with Redis as the broker; write a task and run a worker",
      "Retry with backoff; set time limits; make the task idempotent"
    ], ["celery", "redisdocs"]),
    B("DSA: linked lists (web)", [
      "Reverse Linked List, Merge Two Sorted Lists, Linked List Cycle",
      "Draw the pointers for each step before coding"
    ], ["leetcode", "neet150", "usfcviz"]),
    B("Add a Celery task", [
      "POST /transfers queues an email notification task",
      "Show the worker log; add flower or a log line for task state",
      "Test the task function directly"
    ], ["celery", "fastapi"]),
    B("Notes", [
      "Write queues.md: when to use a queue and what can go wrong",
      "Commit"
    ], [])],
  ["Messaging: RabbitMQ and Kafka",
    B("Messaging systems", [
      "RabbitMQ tutorials 1 to 4 (hello, work queues, pub/sub, routing)",
      "Kafka: topics, partitions, offsets, consumer groups; run a local broker in Docker",
      "Compare: RabbitMQ is a smart queue, Kafka is a distributed log"
    ], ["rabbit", "kafkadocs", "confluent", "amqp"]),
    B("DSA: linked lists (web)", [
      "Remove Nth Node From End, Reorder List, LRU Cache",
      "LRU Cache links to Program 56 in the Programs page"
    ], ["leetcode", "neet150"]),
    B("Publish transfer events", [
      "Publish a transfer.completed event after the database commit",
      "Write a consumer that builds a daily totals table",
      "Make the consumer idempotent using an event id table"
    ], ["kafkadocs", "rabbit", "idempo"]),
    B("Revision", [
      "Explain at-least-once, at-most-once and exactly-once delivery, with one example each",
      "Commit"
    ], [])],
  ["Reliability and design night",
    B("Reliability patterns", [
      "Retries with backoff and jitter, timeouts, circuit breaker, dead-letter queue, outbox pattern",
      "Why a database commit and a message publish can disagree, and how the outbox fixes it",
      "Read the microservices.io saga and outbox pages"
    ], ["microsvc", "stripe", "postmortems"]),
    B("DSA: review (web)", [
      "Redo LRU Cache from scratch",
      "Add Add Two Numbers"
    ], ["leetcode"]),
    B("System design 4 and 5", [
      "Notification system: channels, queues, retries, priority, templates, rate limits (45 minutes)",
      "Payment gateway: idempotency, ledger, webhooks, reconciliation (60 minutes)",
      "Save both as docs/*.md with a diagram each"
    ], ["sdprimer", "bytebyte", "stripe", "webhooks", "excalidraw"]),
    B("Weekly check", [
      "Re-explain the payment design aloud in 10 minutes",
      "Commit"
    ], [])],
  ["WebSockets and load testing",
    B("WebSockets and live updates", [
      "How WebSockets differ from HTTP polling and server-sent events",
      "FastAPI WebSocket endpoint that pushes transfer status; handle disconnects",
      "Test with a small Python client"
    ], ["rfc6455", "mdnsse", "fastapi"]),
    B("DSA practice", [
      "6 problems: binary search and linked lists you have not done",
      "Log each miss with the reason"
    ], ["neet150", "leetcode"]),
    B("Load test", [
      "Write a Locust file for login, read account and transfer",
      "Run 50 users; save the report; find the slowest endpoint",
      "Fix one bottleneck (index, cache or N+1) and re-run"
    ], ["locust", "indexluke"]),
    B("Outreach", [
      "Send 3 more referral messages",
      "Update your resume with the Redis and messaging work"
    ], ["techhb", "rxresume"])],
  ["Release and plan",
    B("Revision of the week", [
      "Explain cache-aside, a queue, a topic, a consumer group and an outbox aloud",
      "Answer 15 questions on Redis and messaging"
    ], ["redisdocs", "kafkadocs"]),
    B("DSA review", [
      "Redo three problems from memory",
      "Update the solutions log"
    ], ["leetcode"]),
    B("Release v0.3.0", [
      "Tag v0.3.0 with release notes: numbers for latency before and after",
      "Update README with an architecture diagram that shows API, Postgres, Redis, worker, broker"
    ], ["mermaid", "ghdocs"]),
    B("Week review and Week 6 plan", [
      "Tick what you finished",
      "Read the Week 6 outline (AWS, observability, NoSQL, applications)",
      "Create an AWS account and set a billing alert before anything else",
      "Export your progress backup"
    ], ["awsfree", "awsdocs"])]
]);
