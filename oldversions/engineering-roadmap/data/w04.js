RM.weeks.push({
  n: 4,
  title: "FastAPI and schema design: PayLedger v1",
  theme: "Build your first real API on a properly designed database.",
  objectives: [
    "Design REST endpoints and build them in FastAPI with Pydantic validation",
    "Design a normalized schema for accounts, transfers and ledger entries and explain every choice",
    "Use SQLAlchemy 2.0 and Alembic migrations",
    "Solve linked list problems and build an LRU cache (machine-coding style)",
    "Send your first referral messages"
  ],
  deliverable: "PayLedger v1 skeleton: FastAPI app with accounts and transfers endpoints, Postgres schema created by Alembic migrations, OpenAPI docs working, 10+ tests passing.",

  m1: {
    focus: "Understand HTTP properly, then build a clean REST API in FastAPI.",
    learn: [
      "HTTP in depth: methods, status codes, headers, safe vs idempotent methods, cookies, CORS",
      "REST design: resources, naming, status codes, pagination, filtering, versioning",
      "FastAPI: routing, path/query/body parameters, response models, dependencies",
      "Pydantic v2: models, validation, serialization, settings",
      "OpenAPI/Swagger: reading and customising the generated docs",
      "Service structure: routers, schemas, services, repositories",
      "CS fundamentals: HTTP/1.1 vs HTTP/2, TLS handshake in plain words, DNS caching"
    ],
    how: [
      "Follow the official FastAPI tutorial in order. Type everything; do not copy-paste.",
      "Before coding each endpoint, write method, path, request, response and error cases on paper.",
      "Test every endpoint through /docs, then through an automated test.",
      "Friday: rebuild one endpoint from a blank file."
    ],
    do: [
      "FastAPI tutorial: first steps through request body, response model and error handling",
      "Write the PayLedger endpoint list on paper (resources, methods, status codes)",
      "Implement POST/GET /accounts and POST /transfers with Pydantic validation",
      "Return consistent error JSON with correct codes (400, 404, 409, 422)",
      "Add pagination to GET /transfers",
      "Write 10 tests with TestClient"
    ],
    links: [
      ["FastAPI tutorial", "https://fastapi.tiangolo.com/tutorial/"],
      ["Pydantic documentation", "https://docs.pydantic.dev/latest/"],
      ["MDN: HTTP guide", "https://developer.mozilla.org/en-US/docs/Web/HTTP"],
      ["Microsoft: API design best practices", "https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design"],
      ["Stripe API reference (study the style)", "https://docs.stripe.com/api"]
    ]
  },

  m2: {
    focus: "Design the PayLedger database properly and connect it to Python.",
    learn: [
      "Modelling: customers, accounts, transfers, ledger entries (double-entry idea)",
      "Normalization 1NF to 3NF, and when to denormalize on purpose",
      "Money: numeric or integer minor units, never float; timestamps in UTC (timestamptz)",
      "SQLAlchemy 2.0: engine, session, models, relationships, queries",
      "Alembic: autogenerate, upgrade, downgrade",
      "Keys: bigint vs UUID trade-offs"
    ],
    how: [
      "Draw the ER diagram before writing any SQL.",
      "Write the same query in raw SQL first, then in SQLAlchemy, and compare.",
      "Break a migration on purpose and fix it."
    ],
    do: [
      "Draw the ER diagram (dbdiagram.io or paper)",
      "Write the SQL schema with constraints and foreign-key indexes",
      "Map tables to SQLAlchemy models",
      "Create the first Alembic migration; apply, roll back, re-apply",
      "Write 5 queries through SQLAlchemy, including a join",
      "Explain 3NF out loud using your own schema"
    ],
    links: [
      ["SQLAlchemy 2.0 tutorial", "https://docs.sqlalchemy.org/en/20/tutorial/"],
      ["SQLAlchemy ORM quick start", "https://docs.sqlalchemy.org/en/20/orm/quickstart.html"],
      ["Alembic tutorial", "https://alembic.sqlalchemy.org/en/latest/tutorial.html"],
      ["dbdiagram.io", "https://dbdiagram.io/"],
      ["PostgreSQL: numeric types", "https://www.postgresql.org/docs/current/datatype-numeric.html"]
    ]
  },

  m3: {
    focus: "Linked lists, the LRU cache, and building PayLedger v1 with a real workflow.",
    learn: [
      "Linked lists: reverse, merge, cycle detection, fast and slow pointers",
      "LRU cache: hash map plus doubly linked list",
      "Machine-coding approach: requirements, entities, interfaces, code and tests in 60-90 minutes",
      "Writing a short design note that others can follow",
      "Project workflow: branches, small commits, pull requests even when working alone"
    ],
    how: [
      "DSA 8:00-8:45 PM daily; redo yesterday's problem first.",
      "Machine-coding drill: set a 60-minute timer, no internet except docs.",
      "Project time: work on a branch, open a PR to yourself, read the diff before merging."
    ],
    do: [
      "Solve 8: Reverse Linked List, Merge Two Lists, Reorder List, Remove Nth From End, Linked List Cycle, Add Two Numbers, Copy List With Random Pointer, LRU Cache",
      "Implement the LRU cache in Python with tests, timed to 60 minutes",
      "Create the 'payledger' repository (separate from payledger-lab) and work by branch and PR",
      "Implement transfer logic inside a database transaction",
      "Write a README with an architecture sketch and run instructions"
    ],
    project: {
      name: "PayLedger v1",
      text: "Accounts and transfers API on FastAPI and Postgres. Each transfer writes two ledger entries (debit and credit) in one transaction."
    },
    interview: [
      "Why should money never be stored as a float?",
      "What does idempotent mean? Which HTTP methods are idempotent?",
      "How does an LRU cache work and what is the complexity of get and put?",
      "Walk me through a transfer between two accounts: what must be atomic?"
    ],
    behavioural: [
      "Prepare a STAR story about a time you learned a new technology quickly."
    ],
    links: [
      ["NeetCode roadmap", "https://neetcode.io/roadmap"],
      ["LeetCode: LRU Cache", "https://leetcode.com/problems/lru-cache/"],
      ["Awesome Low Level Design", "https://github.com/ashishps1/awesome-low-level-design"],
      ["System Design Primer", "https://github.com/donnemartin/system-design-primer"]
    ]
  },

  m4: {
    focus: "Start networking: referrals open more doors than cold applications.",
    learn: [
      "How referrals work: who can refer, how to ask, what to send",
      "Writing a 5-line outreach message",
      "Using your TCS network, college alumni and communities",
      "Tracking conversations so none is forgotten"
    ],
    how: [
      "20-30 minutes a day. Write messages in the morning notes, send them at night.",
      "Be specific: name the role, say why you are a fit, attach your resume link.",
      "Follow up once after 5 days; never more than twice."
    ],
    do: [
      "List 20 people (ex-colleagues, college friends, seniors) at your target companies",
      "Write 3 templates: referral ask, informational chat, follow-up",
      "Send 5 messages this week and log them",
      "Join 2 engineering communities and read them daily",
      "Commit this week's PayLedger work with a clear README"
    ],
    links: [
      ["Tech Interview Handbook", "https://www.techinterviewhandbook.org/"],
      ["Wellfound (startup jobs)", "https://wellfound.com/"],
      ["Cutshort", "https://cutshort.io/"],
      ["LinkedIn Jobs", "https://www.linkedin.com/jobs/"]
    ]
  },

  review: ["I can explain my PayLedger schema and why each table exists"]
});
