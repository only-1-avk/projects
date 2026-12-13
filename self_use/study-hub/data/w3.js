/* Week 3: 21 Dec - 27 Dec 2026. FastAPI, Pydantic, SQLAlchemy, PayLedger v1. DSA and system design restart. */
var B = HUB.B;
HUB.W(3, {
  title: "FastAPI and PayLedger v1",
  theme: "Build your first real API on top of the Postgres schema from Week 2. DSA and system design restart in small daily doses.",
  outcomes: [
    "Build REST endpoints with FastAPI, Pydantic and SQLAlchemy 2.0",
    "Use Alembic migrations and keep the schema in Git",
    "Move money between accounts inside one database transaction",
    "Return clear errors and use idempotency keys",
    "Solve 9 arrays-and-hashing problems with the 5-step method",
    "Design a URL shortener out loud in 35 minutes"
  ],
  deliverable: "PayLedger v1 in Git: accounts and transfer endpoints, migrations, tests, Docker Compose, README with curl examples, tagged v0.1.0.",
  proof: ["Swagger page works", "Transfer is atomic (a test proves it)", "pytest passes in CI", "URL shortener diagram saved in repo"]
}, [
  ["FastAPI basics and project layout",
    B("FastAPI and Pydantic basics", [
      "FastAPI tutorial: first steps, path and query parameters, request body, response_model, status codes",
      "Open /docs and /redoc; try each endpoint in the browser",
      "Pydantic models for Account and Transfer with types and constraints"
    ], ["fastapi", "pydantic", "rest"]),
    B("DSA: arrays and hashing (web)", [
      "Learn the 5-step method on the DSA page (understand, examples, brute force, improve, test)",
      "Solve Contains Duplicate, Valid Anagram and Two Sum on LeetCode, in Python",
      "Write each one's time and space cost in a comment"
    ], ["leetcode", "neetmap", "pytime"]),
    B("PayLedger skeleton", [
      "Make repo payledger with app/{main.py, routers/, models.py, schemas.py, db.py, config.py}, tests/, README.md",
      "Read settings from environment variables with pydantic-settings; .env in .gitignore",
      "Add GET /health and run it with uvicorn"
    ], ["fastapi", "pydantic", "uv"]),
    B("Git and career", [
      "Work on a feature branch; open a pull request to main on GitHub and merge it",
      "Resume: rewrite your TCS bullets with numbers (systems, volume, results)",
      "Add one daily AI note: a prompt or API call you tried"
    ], ["ghdocs", "techhb"])],
  ["SQLAlchemy and dependencies",
    B("SQLAlchemy 2.0 and dependency injection", [
      "SQLAlchemy models for users, accounts, transactions, ledger_entries",
      "Session per request with Depends; commit and rollback rules",
      "Connect to the Docker Postgres from Week 2"
    ], ["sqla", "fastapi"]),
    B("DSA: arrays and hashing (web)", [
      "Group Anagrams and Top K Frequent Elements",
      "Write the idea in plain words before coding",
      "Redo Two Sum from memory"
    ], ["leetcode", "neet150"]),
    B("Accounts CRUD", [
      "POST /accounts, GET /accounts/{id}, GET /accounts with pagination, PATCH, DELETE (soft delete)",
      "Return 201, 404 and 409 correctly",
      "Try each with curl and in /docs"
    ], ["fastapi", "mdnhttp"]),
    B("Notes and Git", [
      "Write an api.md that lists each endpoint with a curl example",
      "Commit in small steps; no commit message like 'update'",
      "Log errors in errors.md"
    ], ["convcommit"])],
  ["Migrations, transfers, errors",
    B("Alembic, relationships, error handling", [
      "Alembic: init, autogenerate, upgrade and downgrade; commit the migration files",
      "Relationships and eager loading; avoid the N+1 query problem",
      "HTTPException and a global exception handler with one error format"
    ], ["alembic", "sqla", "fastapi"]),
    B("DSA: arrays and hashing (web)", [
      "Product of Array Except Self and Valid Sudoku",
      "Read the pattern notes for prefix and suffix on the DSA page"
    ], ["leetcode", "visualgo"]),
    B("Transfer endpoint", [
      "POST /transfers: debit one account, credit another, write two ledger entries in one transaction",
      "Use SELECT ... FOR UPDATE to avoid two transfers using the same balance",
      "Reject overdrafts and same-account transfers"
    ], ["pgdocs", "sqla", "idempo"]),
    B("Evidence", [
      "Add a demo section to README with the transfer curl and the response",
      "Push and tag work-in-progress",
      "AI: summarise today's learning with an LLM and compare it to your own notes"
    ], ["claudedocs"])],
  ["Validation, config, logging; URL shortener design",
    B("Pydantic validation, middleware, logging", [
      "Pydantic v2 validators for amount, currency and account ids",
      "Middleware that adds a request id and logs method, path, status and duration",
      "Use the logging module, not print"
    ], ["pydantic", "fastapi"]),
    B("DSA: arrays and hashing (web)", [
      "Longest Consecutive Sequence and Encode and Decode Strings",
      "Add all 9 problems to your solutions log with pattern and cost"
    ], ["leetcode", "neet150"]),
    B("System design 1: URL shortener", [
      "Use the design method on the Design page: requirements, scale, API, data, big picture, trade-offs",
      "Decide ID generation (base62 of counter vs random) and a cache for reads",
      "Draw the diagram in Excalidraw; explain it aloud in 35 minutes; save as docs/url-shortener.md"
    ], ["sdprimer", "bytebyte", "excalidraw", "hellosd"]),
    B("Revision", [
      "Redo two DSA problems from memory",
      "Review today's design: what would break at 10x traffic",
      "Commit"
    ], [])],
  ["Idempotency, API design, tests",
    B("API design and idempotency", [
      "Add an Idempotency-Key header to POST /transfers and store results by key",
      "API design: versioning (/v1), pagination, consistent errors, filtering",
      "Read how Stripe does idempotent requests"
    ], ["idempo", "openapi", "rfc9110"]),
    B("DSA: arrays and hashing (web)", [
      "Re-solve any two problems you got wrong earlier",
      "Time yourself: 25 minutes per problem"
    ], ["leetcode"]),
    B("Tests with pytest", [
      "TestClient and a separate test database; fixtures for accounts",
      "Tests: create account, transfer success, overdraft rejected, duplicate idempotency key, rollback on failure",
      "Aim for 10 tests"
    ], ["pytest", "fastapi"]),
    B("Weekly check", [
      "Count endpoints, tests, commits, DSA problems",
      "Write a 5-line note on what is still weak",
      "Commit"
    ], [])],
  ["Polish PayLedger and Docker",
    B("Docs and polish", [
      "README: what it is, architecture picture, setup, curl examples, tests, design choices",
      "Export a Bruno or Postman collection into the repo",
      "Handle every TODO in the code"
    ], ["bruno", "mermaid", "postman"]),
    B("DSA practice", [
      "Do 6 arrays-and-hashing problems you have not seen from the NeetCode list",
      "Say the approach before you code"
    ], ["neet150", "leetcode"]),
    B("Docker Compose for the API", [
      "Dockerfile for the API (multi-stage if you can); compose with api and postgres",
      "Run alembic upgrade head on start; health checks",
      "docker compose up from a clean clone should work"
    ], ["dockerdocs", "alembic"]),
    B("URL shortener, small build", [
      "Optional: build a minimal URL shortener with two endpoints and SQLite or Postgres",
      "Or write the design page again from memory without notes"
    ], ["sdprimer"])],
  ["Release, review and plan",
    B("Review FastAPI", [
      "Explain the request lifecycle in FastAPI aloud: routing, validation, dependencies, handler, response",
      "Redo any section you could not explain",
      "Answer 10 interview questions on REST and HTTP"
    ], ["fastapi", "mdnhttp"]),
    B("DSA review", [
      "Redo the three hardest problems from this week from memory",
      "Update the solutions log"
    ], ["leetcode"]),
    B("Tag and share", [
      "Tag v0.1.0 and create a GitHub release with notes",
      "Pin payledger on your GitHub profile",
      "Share it with one person for feedback"
    ], ["ghdocs", "semver"]),
    B("Week review and Week 4 plan", [
      "Tick what you finished",
      "Read the Week 4 outline (auth, tests, CI, security)",
      "Export your progress backup"
    ], [])]
]);
