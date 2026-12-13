RM.weeks.push({
  n: 5,
  title: "Secure APIs and fast queries",
  theme: "Add login and security to PayLedger, and learn to make slow queries fast.",
  objectives: [
    "Add signup, login, JWT and role checks to the API",
    "Handle config, secrets, logging and errors the way real services do",
    "Understand common API security risks (OWASP) and fix them in code",
    "Read EXPLAIN ANALYZE and tune slow queries with indexes",
    "Solve tree problems; design a rate limiter; practise back-of-envelope estimates"
  ],
  deliverable: "PayLedger v1.1: JWT login, protected and admin-only routes, config from environment, request logging, 3 slow queries tuned with before/after timings recorded, rate limiter design written up.",

  m1: {
    focus: "Authentication, security basics and service plumbing in FastAPI.",
    learn: [
      "OAuth2 password flow and JWT: claims, expiry, refresh tokens",
      "Password hashing (argon2 or bcrypt); never store plain passwords",
      "FastAPI dependencies for auth and roles; middleware; CORS; exception handlers",
      "Settings from environment variables (pydantic-settings); secrets never in Git",
      "Structured logging with request IDs",
      "OWASP API Top 10: broken auth, injection, excessive data exposure, missing rate limits",
      "API versioning (/v1) and consistent error format",
      "CS fundamentals: sockets and ports, file descriptors, blocking vs non-blocking I/O in plain words"
    ],
    how: [
      "Draw the login flow on paper: who sends what to whom, and what is checked.",
      "For each security risk, break your own app first, then fix it.",
      "Read the official tutorial section, then rebuild it for PayLedger."
    ],
    do: [
      "Signup, login and /me endpoints with hashed passwords",
      "Issue and verify JWTs with expiry; add an admin-only route using roles",
      "Central error handler and a request-ID middleware",
      "Load config from .env with pydantic-settings; confirm .env is git-ignored",
      "Write a deliberately SQL-injectable query, exploit it, then fix with parameters",
      "Run Bandit on the project and fix every finding; move routes under /v1"
    ],
    links: [
      ["FastAPI security tutorial", "https://fastapi.tiangolo.com/tutorial/security/"],
      ["JWT introduction", "https://jwt.io/introduction"],
      ["OWASP API Security Top 10", "https://owasp.org/API-Security/"],
      ["OWASP Top 10", "https://owasp.org/www-project-top-ten/"],
      ["PortSwigger Web Security Academy", "https://portswigger.net/web-security"]
    ]
  },

  m2: {
    focus: "Indexes and query tuning: the most common production database skill.",
    learn: [
      "How a B-tree index works; composite, partial and covering indexes",
      "Selectivity and statistics (ANALYZE)",
      "EXPLAIN and EXPLAIN ANALYZE: sequential vs index scan, cost, rows, actual time",
      "Join algorithms: nested loop, hash join, merge join",
      "Typical slow-query causes: function on indexed column, SELECT *, N+1, missing foreign-key index, OFFSET pagination"
    ],
    how: [
      "Create 1 million rows so differences are visible.",
      "Always: record timing, change one thing, record again. Keep a results table.",
      "Explain every plan line in plain words before changing anything."
    ],
    do: [
      "Generate 1M transfers with generate_series",
      "Run 3 slow queries with EXPLAIN ANALYZE and save the plans",
      "Add the right index to each and compare timings",
      "Test composite index column order (A,B vs B,A) and see which queries benefit",
      "Fix an N+1 query in SQLAlchemy with eager loading",
      "Switch an OFFSET pagination to keyset pagination and compare"
    ],
    links: [
      ["Use The Index, Luke", "https://use-the-index-luke.com/"],
      ["PostgreSQL: using EXPLAIN", "https://www.postgresql.org/docs/current/using-explain.html"],
      ["PostgreSQL: indexes", "https://www.postgresql.org/docs/current/indexes.html"],
      ["explain.depesz.com (plan visualiser)", "https://explain.depesz.com/"],
      ["PostgreSQL: generate_series", "https://www.postgresql.org/docs/current/functions-srf.html"]
    ]
  },

  m3: {
    focus: "Trees, rate limiter design, estimation, and a fintech-style machine-coding problem.",
    learn: [
      "Binary trees: DFS and BFS traversals, depth, balance, lowest common ancestor",
      "Binary search trees: validate, insert, search",
      "Rate limiting algorithms: fixed window, sliding window, token bucket",
      "Back-of-envelope estimation: requests per second, storage, bandwidth",
      "LLD: expense sharing (Splitwise style)"
    ],
    how: [
      "DSA 8:00-8:45 PM daily; redo yesterday's problem first.",
      "Design hour: write requirements, numbers, API, data model, and the failure cases for the rate limiter.",
      "Machine-coding hour: Splitwise in 90 minutes with tests, then refactor."
    ],
    do: [
      "Solve 10: Invert Binary Tree, Maximum Depth, Diameter, Balanced Tree, Same Tree, Subtree of Another Tree, LCA of BST, Level Order Traversal, Right Side View, Validate BST",
      "Write the rate limiter design doc (algorithms, Redis, distributed case)",
      "Estimate traffic and storage for PayLedger at 1 million users",
      "Implement Splitwise-style LLD with tests",
      "Add a simple in-memory rate limit to your API"
    ],
    project: {
      name: "PayLedger v1.1",
      text: "Continue the PayLedger repository: auth, config, logging, tuned queries. Commit results of your tuning experiments into docs/performance.md."
    },
    interview: [
      "What is the difference between authentication and authorization? JWT vs server sessions?",
      "What is SQL injection and how do you prevent it?",
      "Explain what EXPLAIN ANALYZE shows and how you would speed up a slow query.",
      "Design a rate limiter. Compare token bucket and sliding window."
    ],
    behavioural: [
      "Prepare a STAR story about disagreeing with a teammate or lead and how it ended."
    ],
    links: [
      ["NeetCode roadmap", "https://neetcode.io/roadmap"],
      ["Stripe: scaling your API with rate limiters", "https://stripe.com/blog/rate-limiters"],
      ["System Design Primer: estimation numbers", "https://github.com/donnemartin/system-design-primer#appendix"],
      ["Awesome Low Level Design", "https://github.com/ashishps1/awesome-low-level-design"]
    ]
  },

  m4: {
    focus: "Finalize the resume and start building a public voice.",
    learn: [
      "ATS-friendly resume: structure, keywords from job descriptions, one page vs two",
      "Writing a short technical LinkedIn post: problem, what you tried, result",
      "Reading a job description: must-have vs nice-to-have",
      "Starting the AWS Cloud Practitioner path"
    ],
    how: [
      "Tailor the resume top section to each job family: backend, fintech, AI.",
      "Write posts in plain language, one idea, one result, one takeaway.",
      "Study AWS in 25-minute sessions, not long videos."
    ],
    do: [
      "Finish resume v2 with PayLedger bullets and impact numbers",
      "Post about your indexing results (before/after timings)",
      "Send 5 more referral or networking messages; log replies",
      "Start AWS Cloud Practitioner Essentials (about 2 hours of progress)",
      "Read 3 job descriptions and list repeated skills; compare to this roadmap"
    ],
    links: [
      ["Resume guide", "https://www.techinterviewhandbook.org/resume/"],
      ["AWS Skill Builder", "https://explore.skillbuilder.aws/learn"],
      ["AWS Cloud Practitioner exam", "https://aws.amazon.com/certification/certified-cloud-practitioner/"],
      ["LinkedIn Jobs", "https://www.linkedin.com/jobs/"]
    ]
  },

  review: ["I can explain how a JWT login works and how I would test it"]
});
