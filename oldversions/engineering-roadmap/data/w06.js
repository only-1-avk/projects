RM.weeks.push({
  n: 6,
  title: "Quality, containers and transactions",
  theme: "Make PayLedger tested, containerised and safe under concurrent use. Applications begin.",
  objectives: [
    "Write integration tests against a real database and reach 80% coverage",
    "Set up ruff, mypy, Bandit and pre-commit; containerise the app with Docker and Compose",
    "Understand isolation levels, locks and deadlocks, and prove there is no double spend",
    "Solve heap problems; complete your first mock interview",
    "Tag PayLedger v1.0 and send your first 5 job applications"
  ],
  deliverable: "PayLedger v1.0 tagged: 'docker compose up' starts the API and Postgres, 80% coverage, ruff/mypy/Bandit clean, and a concurrency test that proves two simultaneous withdrawals cannot overdraw an account.",

  m1: {
    focus: "Testing strategy, code-quality tooling, Docker and a clean Git workflow.",
    learn: [
      "Test pyramid: unit, integration, end-to-end; what to mock and what not to",
      "Fixtures, factories, throwaway Postgres for tests, coverage",
      "ruff (lint and format), mypy (types), Bandit (security), pre-commit hooks",
      "Docker: images, layers, Dockerfile, multi-stage builds, non-root user, .dockerignore",
      "Docker Compose: services, networks, volumes, healthchecks, environment",
      "Twelve-factor config and secrets",
      "Git workflow: branches, PRs, rebase vs merge, code review habits",
      "CS fundamentals: race conditions, locks, deadlocks (the OS view)"
    ],
    how: [
      "Write the failing test first for each bug you find.",
      "Add one quality tool per day so each is understood, not just installed.",
      "Build the Docker image, then shrink it and note the size difference.",
      "Review your own PR line by line before merging."
    ],
    do: [
      "Integration tests using a throwaway Postgres database",
      "Reach 80% coverage with pytest-cov; list what the missing 20% is",
      "Configure ruff, mypy and Bandit; add pre-commit hooks",
      "Dockerfile: slim base, multi-stage, non-root user",
      "docker-compose.yml with api, db and healthchecks; one command starts everything",
      "Open a PR to yourself, leave 3 review comments on your own diff, then merge",
      "Review one open-source pull request with 2 useful comments"
    ],
    links: [
      ["pytest documentation", "https://docs.pytest.org/en/stable/"],
      ["FastAPI: testing", "https://fastapi.tiangolo.com/tutorial/testing/"],
      ["Testcontainers for Python", "https://testcontainers-python.readthedocs.io/"],
      ["Docker: get started", "https://docs.docker.com/get-started/"],
      ["Docker Compose quickstart", "https://docs.docker.com/compose/gettingstarted/"],
      ["ruff", "https://docs.astral.sh/ruff/"],
      ["mypy: getting started", "https://mypy.readthedocs.io/en/stable/getting_started.html"],
      ["Bandit", "https://bandit.readthedocs.io/"],
      ["pre-commit", "https://pre-commit.com/"],
      ["The Twelve-Factor App", "https://12factor.net/"]
    ]
  },

  m2: {
    focus: "Transactions, isolation and locking: how payments stay correct under load.",
    learn: [
      "ACID in plain words, and what a transaction really guarantees",
      "Isolation levels in Postgres: read committed, repeatable read, serializable",
      "Anomalies: dirty read, non-repeatable read, phantom, lost update, write skew",
      "Row locks: SELECT FOR UPDATE, SKIP LOCKED; advisory locks",
      "Deadlocks and lock ordering; optimistic locking with a version column",
      "Idempotency through unique constraints"
    ],
    how: [
      "Use two terminal windows (two psql sessions) to reproduce each anomaly yourself.",
      "Write what you expected, what happened, and why, in a short note.",
      "Then fix each anomaly and show the fix works."
    ],
    do: [
      "Reproduce a lost update with two psql sessions; fix it with FOR UPDATE",
      "Create a deadlock on purpose; fix it with consistent lock ordering",
      "Write a Python test with threads that fires 20 simultaneous withdrawals; verify the balance is never negative",
      "Add a version column and implement optimistic locking in SQLAlchemy",
      "Port one more PL/SQL procedure to PL/pgSQL or Python to keep your Oracle skills fresh"
    ],
    links: [
      ["PostgreSQL: transaction isolation", "https://www.postgresql.org/docs/current/transaction-iso.html"],
      ["PostgreSQL: explicit locking", "https://www.postgresql.org/docs/current/explicit-locking.html"],
      ["PostgreSQL: MVCC introduction", "https://www.postgresql.org/docs/current/mvcc-intro.html"],
      ["Jepsen: consistency models", "https://jepsen.io/consistency"]
    ]
  },

  m3: {
    focus: "Heaps, your first mock interview, a storage design, and the v1.0 release.",
    learn: [
      "Heaps and priority queues: top-K, streaming median, scheduling",
      "Revisit binary search and two pointers under time pressure",
      "Design: pastebin and object storage (IDs, expiry, storage, caching, CDN)",
      "Running a mock interview: how to think aloud, ask clarifying questions, manage time",
      "Writing release notes and a changelog"
    ],
    how: [
      "DSA 8:00-8:45 PM daily; two of the five days are timed (25 minutes) problems.",
      "Mock interview #1 on Saturday or Sunday with a friend or an online platform: 45 minutes coding, 15 minutes feedback.",
      "After the mock, write three things to fix."
    ],
    do: [
      "Solve 8: Kth Largest in a Stream, Last Stone Weight, K Closest Points, Kth Largest Element, Task Scheduler, Design Twitter, Find Median from Data Stream, Merge K Sorted Lists",
      "Write the pastebin design doc (requirements, scale, API, storage, failure cases)",
      "Complete mock interview #1 and write down the feedback",
      "Tag PayLedger v1.0 on GitHub with release notes",
      "Re-solve 5 earlier problems (arrays, trees) without hints"
    ],
    project: {
      name: "PayLedger v1.0 release",
      text: "Tag the release, write release notes, and record a 2-minute screen demo (docker compose up, create accounts, make a transfer, view docs)."
    },
    interview: [
      "Explain ACID and the isolation levels. How would you prevent a double spend?",
      "What is the difference between a Docker image and a container?",
      "What do you look for in a code review?",
      "How would you find the K most frequent items in a very large stream?"
    ],
    behavioural: [
      "Prepare a STAR story about a mistake in production: what happened, what you did, what changed afterwards."
    ],
    links: [
      ["NeetCode roadmap", "https://neetcode.io/roadmap"],
      ["interviewing.io", "https://interviewing.io/"],
      ["System Design Primer", "https://github.com/donnemartin/system-design-primer"],
      ["Google engineering practices: code review", "https://google.github.io/eng-practices/review/"]
    ]
  },

  m4: {
    focus: "Start applying in a careful, tracked way: quality over quantity.",
    learn: [
      "Where to apply: referrals first, then company career pages, then job boards",
      "Tailoring your resume summary to the role in 10 minutes",
      "Tracking: company, role, date, stage, next step, follow-up date",
      "Handling recruiter calls: salary expectations, notice period, location"
    ],
    how: [
      "Apply in a fixed 40-minute block, not all day.",
      "Never send the same resume unedited; change the summary and top skills.",
      "Prepare short answers for the three standard recruiter questions."
    ],
    do: [
      "Send 5 applications, at least 3 with a referral",
      "Create the application tracker (copy from the Excel Job Search sheet)",
      "Write answers to: notice period, current CTC, expected CTC, why switching",
      "Post a short write-up about transaction isolation or Docker",
      "AWS Cloud Practitioner: finish one more domain"
    ],
    links: [
      ["Naukri", "https://www.naukri.com/"],
      ["Instahyre", "https://www.instahyre.com/"],
      ["Wellfound", "https://wellfound.com/"],
      ["LinkedIn Jobs", "https://www.linkedin.com/jobs/"]
    ]
  },

  review: ["Phase 2 check: I can start the whole stack with one command and explain every part"]
});
