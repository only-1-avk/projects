RM.weeks.push({
  n: 8,
  title: "Messaging, events and reliability",
  theme: "Make services talk safely when things fail: queues, Kafka, retries and idempotency.",
  objectives: [
    "Use Celery for background jobs with retries and schedules",
    "Explain RabbitMQ vs Kafka and build a Kafka producer and consumer group",
    "Make endpoints and consumers idempotent; use retries with backoff, dead-letter queues and the outbox pattern",
    "Understand replication, partitioning, sharding and connection pooling",
    "Solve DP and backtracking basics; design a payment gateway; complete a system design mock"
  ],
  deliverable: "PayLedger v1.3: transfer_completed events published through an outbox to Kafka, a separate consumer that builds a daily report, a Celery receipt task with retries, Idempotency-Key support on POST /transfers, and a passing duplicate-request test.",

  m1: {
    focus: "Queues and events: decouple, retry safely, never charge twice.",
    learn: [
      "Why queues: decoupling, traffic spikes, retries, async work",
      "Celery: workers, brokers, tasks, retries, beat schedules",
      "RabbitMQ: exchanges, queues, bindings, acknowledgements, prefetch",
      "Kafka: topics, partitions, offsets, consumer groups, retention, replay, ordering",
      "Delivery semantics: at-most-once, at-least-once, exactly-once (and why it is hard)",
      "Idempotency keys; retries with exponential backoff and jitter; dead-letter queues",
      "Outbox pattern; event schemas and versioning; backpressure",
      "CS fundamentals: clocks, ordering and why distributed time is hard"
    ],
    how: [
      "Draw the Kafka diagram (topic, partitions, consumer group) on paper; redraw it from memory the next day.",
      "For each component, write: what happens if it crashes mid-way?",
      "Do the official tutorials in order; do not skip the failure experiments."
    ],
    do: [
      "Celery task send_receipt with retry and exponential backoff",
      "RabbitMQ in Docker: complete tutorials 1-3 in Python (hello world, work queues, publish/subscribe)",
      "Kafka via Docker Compose; write a Python producer and consumer",
      "Run two consumers in one group; stop one and watch the rebalance",
      "Implement the outbox table and a publisher loop for transfer_completed events",
      "Add Idempotency-Key to POST /transfers (store key and result; return the same response on repeat)",
      "Route a failing message to a dead-letter topic and write a test for it"
    ],
    links: [
      ["Celery: first steps", "https://docs.celeryq.dev/en/stable/getting-started/first-steps-with-celery.html"],
      ["RabbitMQ tutorials (Python)", "https://www.rabbitmq.com/tutorials"],
      ["Confluent: Kafka 101", "https://developer.confluent.io/courses/apache-kafka/events/"],
      ["Apache Kafka documentation", "https://kafka.apache.org/documentation/"],
      ["confluent-kafka Python client", "https://docs.confluent.io/kafka-clients/python/current/overview.html"],
      ["Stripe: idempotency", "https://stripe.com/blog/idempotency"],
      ["AWS: timeouts, retries and backoff with jitter", "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"],
      ["Transactional outbox pattern", "https://microservices.io/patterns/data/transactional-outbox.html"]
    ]
  },

  m2: {
    focus: "How databases scale and stay available: replication, partitioning, pooling.",
    learn: [
      "Replication: streaming, synchronous vs asynchronous, replica lag",
      "Read replicas and the 'read your own write' problem",
      "Partitioning (inside one database) vs sharding (across databases); choosing a shard key",
      "Connection pooling: why 500 connections hurt; SQLAlchemy pool; PgBouncer",
      "High availability and failover in plain words; vertical vs horizontal scaling"
    ],
    how: [
      "Always ask: what is the hot spot and what breaks first?",
      "Run each idea on your PayLedger data, not on abstract examples.",
      "Write a short 'what breaks' note for each technique."
    ],
    do: [
      "Partition the transfers table by month; show partition pruning in EXPLAIN",
      "Configure the SQLAlchemy pool; trigger 'too many connections' on purpose and fix it",
      "Optional: run PgBouncer in Docker in front of Postgres",
      "Write a note: what breaks if reads go to a lagging replica (with a payments example)",
      "Compare shard keys for PayLedger (account_id vs time) and pick one with reasons"
    ],
    links: [
      ["PostgreSQL: table partitioning", "https://www.postgresql.org/docs/current/ddl-partitioning.html"],
      ["PostgreSQL: high availability and replication", "https://www.postgresql.org/docs/current/high-availability.html"],
      ["PgBouncer", "https://www.pgbouncer.org/"],
      ["SQLAlchemy: connection pooling", "https://docs.sqlalchemy.org/en/20/core/pooling.html"]
    ]
  },

  m3: {
    focus: "Dynamic programming basics, backtracking, the payment gateway design, and mock interview #2.",
    learn: [
      "Dynamic programming: overlapping sub-problems, memoization, bottom-up tables",
      "Backtracking: choose, explore, undo",
      "Payment gateway design: idempotency, ledger, reconciliation, webhooks, retries",
      "LLD: movie ticket booking with concurrent seat reservation"
    ],
    how: [
      "DSA 8:00-8:45 PM daily; for DP, write the recurrence in words before any code.",
      "Design hour: payment gateway end to end; speak aloud, 45 minutes, then self-review.",
      "Mock interview #2: system design with a friend or a platform."
    ],
    do: [
      "Solve 10: Climbing Stairs, House Robber, Coin Change, Longest Increasing Subsequence, Word Break, Subsets, Combination Sum, Permutations, Palindrome Partitioning, Letter Combinations of a Phone Number",
      "Write the payment gateway design doc, including failure cases",
      "Implement the ticket booking LLD with locking; add a concurrency test",
      "Complete mock interview #2 and record 3 improvements",
      "Update PayLedger README with the event flow diagram"
    ],
    project: {
      name: "PayLedger v1.3: events and idempotency",
      text: "Publish transfer events through an outbox, consume them in a separate service, and prove a duplicate request does not create a second transfer."
    },
    interview: [
      "At-least-once vs exactly-once delivery: what do you actually build?",
      "How do you make a consumer idempotent?",
      "Kafka vs RabbitMQ: when would you choose each?",
      "What is the outbox pattern and what problem does it solve?",
      "Design a payment gateway like Razorpay."
    ],
    behavioural: [
      "Prepare a STAR story about handling unclear requirements or changing priorities."
    ],
    links: [
      ["NeetCode: dynamic programming and backtracking", "https://neetcode.io/roadmap"],
      ["Razorpay engineering blog", "https://engineering.razorpay.com/"],
      ["Hello Interview: system design", "https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction"],
      ["Awesome Low Level Design", "https://github.com/ashishps1/awesome-low-level-design"]
    ]
  },

  m4: {
    focus: "Prepare to talk about your work and learn how target companies build things.",
    learn: [
      "A 3-minute project walkthrough: problem, design, hardest bug, result",
      "Reading engineering blogs to learn what a company values",
      "Matching your project story to a company's domain (payments, trading, delivery)"
    ],
    how: [
      "Write the walkthrough, then say it aloud twice, then cut a third of it.",
      "Read one blog post slowly and write 5 lines: what they built, why, what went wrong.",
      "Practise the walkthrough in front of a friend or on a recorded call."
    ],
    do: [
      "Send 8 applications (at least 4 with referrals)",
      "Research 3 target companies' engineering blogs; 5 lines each",
      "Write and rehearse the PayLedger walkthrough (3 minutes)",
      "Ask 2 people for mock interviews and schedule them",
      "AWS Cloud Practitioner: second practice test and review"
    ],
    links: [
      ["Zerodha tech blog", "https://zerodha.tech/"],
      ["Razorpay engineering", "https://engineering.razorpay.com/"],
      ["Swiggy Bytes", "https://bytes.swiggy.com/"],
      ["Engineering blogs list", "https://github.com/kilimchoi/engineering-blogs"]
    ]
  },

  review: ["I can explain how the outbox pattern and idempotency keys prevent duplicates"]
});
