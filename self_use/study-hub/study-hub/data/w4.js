/* Week 4: 28 Dec 2026 - 3 Jan 2027. Auth, security, tests, CI. */
var B = HUB.B;
HUB.W(4, {
  title: "Auth, security, tests and CI",
  theme: "Make PayLedger secure and tested, and make GitHub check every push.",
  outcomes: [
    "Add login with hashed passwords, JWT and role checks",
    "Name the OWASP Top 10 risks and fix the ones that apply to your API",
    "Reach 80 percent test coverage and keep ruff and mypy clean",
    "Run lint, test and Docker build in GitHub Actions",
    "Solve 12 problems: two pointers, sliding window, stack",
    "Design a pastebin and a rate limiter out loud"
  ],
  deliverable: "PayLedger v0.2.0: register and login, JWT, roles, 80 percent coverage, CI pipeline, rate limiter middleware, and two design write-ups.",
  proof: ["CI badge is green", "Coverage report above 80 percent", "Bandit scan has no high findings", "Pastebin and rate limiter designs in docs/"]
}, [
  ["Login and JWT",
    B("Authentication", [
      "Hash passwords with a slow hash (argon2 or bcrypt); never store plain text",
      "FastAPI OAuth2 password flow, access tokens as JWT, expiry, refresh idea",
      "Decode a token at jwt.io and read each part"
    ], ["fastapi", "oauth2", "rfc7519", "jwtio", "owaspcs"]),
    B("DSA: two pointers (web)", [
      "Valid Palindrome, Two Sum II, 3Sum",
      "Write when two pointers works: sorted data or a pair condition"
    ], ["leetcode", "neet150"]),
    B("Build: register and login", [
      "POST /auth/register and /auth/login; a get_current_user dependency",
      "Protect account routes: a user sees only their own accounts",
      "Tests for wrong password and expired token"
    ], ["fastapi", "pytest"]),
    B("Git and notes", [
      "Branch feature/auth; commit in small steps; open a pull request and review your own diff",
      "Never commit secrets: check git log for .env",
      "Add an auth section to the README"
    ], ["ghdocs"])],
  ["Authorization and OWASP",
    B("Authorization and API security", [
      "Roles (user, admin) and permission checks as dependencies",
      "OWASP Top 10: read each risk and match it to your API",
      "CORS, security headers, input limits, parameterised SQL, secrets in environment variables"
    ], ["owasp10", "owaspcs", "mdncors"]),
    B("DSA: two pointers (web)", [
      "Container With Most Water and Trapping Rain Water",
      "Draw the pointer moves on paper for one example"
    ], ["leetcode", "visualgo"]),
    B("Security pass on PayLedger", [
      "Run Bandit and pip-audit; fix what they find",
      "Write 5 abuse tests: huge payload, negative amount, wrong owner, SQL-like text, repeated login",
      "Add a SECURITY.md that says how to report a bug"
    ], ["owasp10", "uv"]),
    B("Revision", [
      "Say the OWASP Top 10 list aloud with one example each",
      "Add 10 Anki cards on security terms",
      "Commit"
    ], ["anki"])],
  ["Testing in depth and code quality",
    B("pytest, mocks and coverage", [
      "Fixtures, parametrize, monkeypatch, mocking an external call",
      "Run pytest --cov and read the missing lines",
      "Write tests for the edge cases you skipped"
    ], ["pytest"]),
    B("DSA: sliding window (web)", [
      "Best Time to Buy and Sell Stock and Longest Substring Without Repeating Characters",
      "Longest Repeating Character Replacement"
    ], ["leetcode", "neet150"]),
    B("Reach 80 percent coverage", [
      "Add ruff, mypy and pre-commit; fix what they report",
      "Make pre-commit run on every commit",
      "Write the make targets: make test, make lint, make run"
    ], ["ruff", "mypy", "precommit"]),
    B("Notes", [
      "Write a testing.md: what you test, what you mock, what you do not test",
      "Log errors; commit"
    ], [])],
  ["GitHub Actions and Docker practice",
    B("CI/CD with GitHub Actions", [
      "Workflow: install, ruff, mypy, pytest with Postgres service, docker build",
      "Cache pip, run on pull requests and on main",
      "Add the status badge to README"
    ], ["ghactions", "dockerdocs"]),
    B("DSA: stack (web)", [
      "Valid Parentheses, Min Stack, Daily Temperatures",
      "Explain why a stack fits each one"
    ], ["leetcode", "neet150"]),
    B("Pipeline for PayLedger", [
      "Dockerfile best practices: slim image, non-root user, .dockerignore, health check",
      "Push a failing test on purpose and watch CI go red, then fix it",
      "Protect main: require the checks to pass"
    ], ["ghactions", "dockerdocs"]),
    B("Notes", [
      "Write cicd.md: the pipeline stages and why each exists",
      "Commit"
    ], [])],
  ["Async, background work, design night",
    B("Async and background tasks", [
      "Master Notes section 12: asyncio, await, gather, TaskGroup, to_thread",
      "FastAPI: async def vs def endpoints; BackgroundTasks for a welcome email",
      "Use httpx.AsyncClient to call a public API 10 times concurrently"
    ], ["httpx", "fastapi", "pylib"]),
    B("DSA: stack and revision (web)", [
      "Evaluate Reverse Polish Notation and Generate Parentheses",
      "Redo Valid Parentheses from memory"
    ], ["leetcode"]),
    B("System design 2 and 3", [
      "Pastebin: object storage, expiry, unique ids, read-heavy traffic (45 minutes)",
      "Rate limiter: fixed window, sliding window, token bucket, Redis counters (60 minutes)",
      "Save both as docs/pastebin.md and docs/rate-limiter.md with a diagram each"
    ], ["sdprimer", "bytebyte", "excalidraw", "hellosd"]),
    B("Weekly check", [
      "Re-explain both designs aloud, without notes, in 10 minutes each",
      "Commit"
    ], [])],
  ["Rate limiter and clean architecture",
    B("Build: rate limiter middleware", [
      "Token-bucket limiter keyed by user or IP; return 429 with a Retry-After header",
      "Unit tests for burst, refill and different users",
      "Write the Redis version as a TODO for next week"
    ], ["fastapi", "pytest"]),
    B("DSA practice", [
      "Do 6 problems across two pointers and sliding window not yet done",
      "Time yourself and log every miss"
    ], ["neet150", "leetcode"]),
    B("Refactor to layers", [
      "Split routers, services and repositories; routers only handle HTTP",
      "Pass the database session in; do not create it inside services",
      "Re-run all tests after each move"
    ], ["refactoring", "fowler"]),
    B("Quiz and README", [
      "Answer 15 security and testing interview questions aloud",
      "Update README"
    ], ["techhb"])],
  ["Server basics, release and plan",
    B("Servers and reverse proxy", [
      "SSH, systemd, nginx as a reverse proxy, environment variables on a server",
      "Run PayLedger behind nginx in Docker Compose",
      "Read how TLS ends at the proxy"
    ], ["dockerdocs", "linuxj", "rfc8446"]),
    B("DSA review", [
      "Redo three problems you missed",
      "Update the solutions log"
    ], ["leetcode"]),
    B("Release v0.2.0", [
      "Tag v0.2.0 and write release notes",
      "Write a short case study in README: problem, design, trade-offs, results",
      "Update LinkedIn: add PayLedger and the skills it proves"
    ], ["semver", "ghdocs"]),
    B("Week review and Week 5 plan", [
      "Tick what you finished",
      "Read the Week 5 outline (Redis, Celery, queues, WebSockets)",
      "Export your progress backup"
    ], [])]
]);
