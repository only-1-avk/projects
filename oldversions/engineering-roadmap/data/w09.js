RM.weeks.push({
  n: 9,
  title: "Cloud, CI/CD and observability",
  theme: "Ship PayLedger to the internet, automate the pipeline, and learn to see inside a running system.",
  objectives: [
    "Deploy PayLedger on AWS (compute, database, storage) with sensible IAM permissions",
    "Build a CI/CD pipeline with GitHub Actions",
    "Add logs, metrics and a dashboard; write a runbook",
    "Learn production database operations: backups, safe migrations, slow-query monitoring",
    "Apply design patterns in LLD; design a chat system; ramp applications to 10 a week"
  ],
  deliverable: "PayLedger live on AWS behind a URL, GitHub Actions running tests, lint and security checks on every push and deploying on tag, a dashboard showing requests per second, errors and p95 latency, and a runbook in the README.",

  m1: {
    focus: "Cloud basics, automated delivery and observability.",
    learn: [
      "AWS core: IAM (users, roles, least privilege), VPC and security groups, EC2, RDS, S3, CloudWatch",
      "Ways to run containers: EC2 with Docker, App Runner, ECS Fargate (overview)",
      "GitHub Actions: workflows, jobs, secrets, caching, deploy on tag",
      "Observability: logs, metrics, traces; RED and USE methods; Prometheus, Grafana, OpenTelemetry",
      "Linux in production: processes, signals and graceful shutdown, systemd, journalctl, disk and network tools",
      "Cost control: free tier, budgets, shutting things down"
    ],
    how: [
      "Set a billing alarm and enable MFA before creating any resource.",
      "Do each AWS step in the console once, then write it down as repeatable commands.",
      "After each deploy, break something on purpose and find it using logs and metrics.",
      "Stop or delete resources at the end of each session."
    ],
    do: [
      "Budget alarm, MFA, and an IAM role with least-privilege permissions",
      "Launch the container on EC2 or App Runner (image from a registry)",
      "RDS Postgres with a security group that only the app can reach",
      "S3 bucket for statements; generate a presigned URL from the API",
      "GitHub Actions: test, ruff, mypy and Bandit on push; build image; deploy on tag",
      "Add /metrics with prometheus-client; run Prometheus and Grafana in Compose; build a 4-panel dashboard",
      "Write a runbook: start, stop, roll back, read logs, common failures"
    ],
    links: [
      ["AWS Skill Builder", "https://explore.skillbuilder.aws/learn"],
      ["AWS IAM: introduction", "https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html"],
      ["AWS Free Tier", "https://aws.amazon.com/free/"],
      ["AWS App Runner", "https://docs.aws.amazon.com/apprunner/latest/dg/what-is-apprunner.html"],
      ["GitHub Actions quickstart", "https://docs.github.com/en/actions/quickstart"],
      ["OpenTelemetry documentation", "https://opentelemetry.io/docs/"],
      ["Prometheus overview", "https://prometheus.io/docs/introduction/overview/"],
      ["Grafana documentation", "https://grafana.com/docs/grafana/latest/"],
      ["Linux Journey", "https://linuxjourney.com/"]
    ]
  },

  m2: {
    focus: "Running a database in production: backups, safe changes and finding slow queries.",
    learn: [
      "Backups and point-in-time recovery; restore drills",
      "Safe migrations: nullable columns first, batched backfills, CREATE INDEX CONCURRENTLY",
      "pg_stat_statements to find the slowest and most frequent queries",
      "Autovacuum and table bloat in plain words",
      "Monitoring connections, locks and replication lag",
      "Security: least-privilege roles, SSL connections"
    ],
    how: [
      "Treat the database like production: practise a restore before you need one.",
      "Plan every migration as: what could lock the table, and for how long?",
      "Write results in a DB runbook."
    ],
    do: [
      "Enable pg_stat_statements and list the top 5 queries by total time",
      "Run pg_dump and restore it into a fresh database; check row counts match",
      "Plan a zero-downtime change: add a column, backfill in batches, add an index concurrently",
      "Create a read-only role and test its permissions",
      "Write the DB runbook (backup, restore, slow query check, connection check)"
    ],
    links: [
      ["pg_stat_statements", "https://www.postgresql.org/docs/current/pgstatstatements.html"],
      ["PostgreSQL: backup and restore", "https://www.postgresql.org/docs/current/backup.html"],
      ["PostgreSQL: routine vacuuming", "https://www.postgresql.org/docs/current/routine-vacuuming.html"],
      ["Amazon RDS for PostgreSQL", "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_PostgreSQL.html"],
      ["Strong Migrations (safe-change ideas)", "https://github.com/ankane/strong_migrations"]
    ]
  },

  m3: {
    focus: "Design patterns in code, a chat system design, and mixed timed practice.",
    learn: [
      "Tries, intervals and greedy problems",
      "Design patterns that appear in interviews: Strategy, Factory, Observer, State",
      "Chat system design: WebSockets, message storage, delivery and read status, presence",
      "Timed practice: solving under interview conditions"
    ],
    how: [
      "DSA 8:00-8:45 PM daily; this week add one 2-hour timed set of 5 mixed problems.",
      "For each pattern, find the PayLedger place it would fit (payment methods, notifications).",
      "Design hour: chat system with numbers and failure cases."
    ],
    do: [
      "Solve 10: Implement Trie, Merge Intervals, Insert Interval, Non-overlapping Intervals, Meeting Rooms II, Jump Game, Gas Station, Hand of Straights, plus two earlier weak topics",
      "Complete a timed set of 5 mixed problems in 2 hours",
      "Implement Strategy (payment methods) and Observer (notifications) in Python with tests",
      "Write the chat system design doc",
      "Add the cloud architecture diagram to the README"
    ],
    project: {
      name: "PayLedger on AWS",
      text: "Live URL, CI badge, dashboard screenshot and runbook in the README. This is the piece you show in interviews."
    },
    interview: [
      "Explain the Strategy and Observer patterns with a payments example.",
      "What is the difference between logs, metrics and traces?",
      "Walk me through your CI/CD pipeline. How would you roll back a bad release?",
      "How do you make a database migration safe on a large table?",
      "Design a chat application."
    ],
    behavioural: [
      "Prepare a STAR story about meeting a tight deadline: what you cut, what you protected."
    ],
    links: [
      ["Refactoring Guru: design patterns", "https://refactoring.guru/design-patterns"],
      ["NeetCode roadmap", "https://neetcode.io/roadmap"],
      ["ByteByteGo", "https://bytebytego.com/"],
      ["Awesome Low Level Design", "https://github.com/ashishps1/awesome-low-level-design"]
    ]
  },

  m4: {
    focus: "Ramp up applications, lock in the certification date, and choose your stack strategy.",
    learn: [
      "Stack strategy: your JSP and JBoss experience also fits Java and Spring Boot roles; decide whether to apply to both",
      "Booking an exam date creates a deadline; schedule it within 3 weeks",
      "Case-study posts: problem, design, result, link to the live demo"
    ],
    how: [
      "Apply in a 40-minute daily block; use the other 20 minutes for follow-ups.",
      "Keep the tracker updated the same day; stale trackers lose offers.",
      "Write one case-study post this week."
    ],
    do: [
      "Book the AWS Cloud Practitioner exam (or complete a full practice test with 80%+)",
      "Send 10 applications; at least 5 with referrals",
      "Add the PayLedger live link to LinkedIn Featured and your GitHub profile",
      "Write a PayLedger case-study post and publish it",
      "Decide whether to include Java/Spring roles and note which of your TCS work supports that"
    ],
    links: [
      ["AWS Certified Cloud Practitioner", "https://aws.amazon.com/certification/certified-cloud-practitioner/"],
      ["Naukri", "https://www.naukri.com/"],
      ["LinkedIn Jobs", "https://www.linkedin.com/jobs/"],
      ["Wellfound", "https://wellfound.com/"]
    ]
  },

  review: ["Phase 3 midpoint: PayLedger is live and I can demo it in 5 minutes"]
});
