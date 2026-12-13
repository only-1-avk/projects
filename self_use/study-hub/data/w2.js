/* Week 2: 14 Dec - 20 Dec 2026. SQL, DBMS, networking, OS, Docker basics, first AI skills. No DSA, no system design. */
var B = HUB.B;
HUB.W(2, {
  title: "SQL, DBMS, networking, OS, Docker and first AI skills",
  theme: "Rebuild every base topic with hands-on practice: SQL in Postgres, how the web and the OS work, containers, and your first LLM calls.",
  outcomes: [
    "Write joins, aggregates, CTEs and window functions in Postgres without help",
    "Explain ACID, normalization, indexes and transactions in plain words",
    "Explain what happens when you open a website: DNS, TCP, TLS, HTTP",
    "Use 40 Linux commands and write a small shell script",
    "Run Postgres in Docker and write a Dockerfile for a Python script",
    "Make a first LLM API call from Python and get JSON back"
  ],
  deliverable: "A repo payledger-db with a Postgres schema, 20 queries, a Docker Compose file, a Python loader script, and a log-analyzer CLI with tests running in GitHub Actions.",
  proof: ["20 SQL queries saved in the repo", "docker compose up starts Postgres", "CI runs green on GitHub", "One LLM script that returns JSON"]
}, [
  ["SQL basics and Postgres in Docker",
    B("SQL part 1: SELECT to filtering", [
      "SQLBolt lessons 1 to 12 (SELECT, WHERE, LIKE, ORDER BY, LIMIT, NULL)",
      "pgexercises: Simple SQL queries and Basic string/date queries",
      "Write each answer in a file sql/01_basics.sql and commit"
    ], ["sqlbolt", "pgex", "pgdocs"]),
    B("Browser practice", [
      "pgexercises: 10 more questions in the browser",
      "DB Fiddle: build a small table and test NULL behaviour"
    ], ["pgex", "dbfiddle"]),
    B("Docker and Postgres setup", [
      "Install Docker Desktop (or use Play with Docker if your laptop cannot)",
      "docker run postgres with a volume and a password; connect with psql and DBeaver",
      "Create the database study and load a sample table",
      "Write the exact run command in README so you can repeat it"
    ], ["dockerstart", "dockerdl", "dbeaver", "pwd"]),
    B("DBMS 1 and AI 1", [
      "DBMS: what a database is, relational model, primary and foreign keys, 5 types of keys; write notes",
      "AI: read what an LLM, token and context window are; try one prompt in Claude and one in Google AI Studio"
    ], ["cmudb", "promptdocs", "aistudio"])],
  ["Joins and aggregates",
    B("SQL part 2: joins, GROUP BY", [
      "SQLBolt lessons on JOINs, aggregates, GROUP BY, HAVING",
      "pgexercises: Joins and Subqueries, Aggregation sections",
      "Write inner, left, right, full and self joins on your own tables, and note when each returns what"
    ], ["sqlbolt", "pgex", "modesql"]),
    B("Browser practice", [
      "LeetCode SQL 50: 5 easy joins problems",
      "Explain each result in one sentence"
    ], ["lcsql"]),
    B("Networking 1: the stack", [
      "Learn the TCP/IP layers, IP address, subnet, port, DNS",
      "Run ping, nslookup or dig, traceroute (tracert on Windows) on a site and explain the output",
      "Draw the path of a request from your laptop to a website"
    ], ["osi", "howdns", "cfl"]),
    B("DBMS 2 and AI 2", [
      "DBMS: normalization 1NF, 2NF, 3NF with a small example; ER diagrams",
      "AI: get an API key, store it in an environment variable, never commit it; send one message from Python"
    ], ["claudedocs", "gemini"])],
  ["CTEs, windows, subqueries",
    B("SQL part 3: advanced queries", [
      "Subqueries, CASE, CTEs (WITH), UNION, EXISTS",
      "Window functions: ROW_NUMBER, RANK, LAG, LEAD, running totals",
      "Write 8 queries that use CTEs or windows on your own data"
    ], ["modesql", "pgdocs", "pgtut"]),
    B("Browser practice", [
      "DataLemur: 3 window-function questions",
      "LeetCode SQL 50: 3 medium problems"
    ], ["datalemur", "lcsql"]),
    B("Networking 2: HTTP in depth", [
      "Methods, status codes, headers, cookies, caching, CORS, HTTPS and TLS handshake",
      "Practise with curl -v on 3 sites; read the request and response headers",
      "Call a public JSON API from curl and from Python"
    ], ["mdnhttp", "mdncors", "httpx"]),
    B("DBMS 3 and AI 3", [
      "DBMS: ACID and transactions, isolation levels; write what dirty, non-repeatable and phantom reads are",
      "AI: ask the model to return JSON only; validate it with Python's json.loads and handle errors"
    ], ["pgdocs", "claudedocs"])],
  ["DDL, indexes, transactions",
    B("SQL part 4: design and performance", [
      "CREATE TABLE with constraints (PK, FK, UNIQUE, CHECK, NOT NULL), ALTER, views",
      "Indexes: create one, run EXPLAIN ANALYZE before and after on 100,000 rows",
      "Transactions in psql: BEGIN, COMMIT, ROLLBACK, a deadlock demo with two sessions"
    ], ["indexluke", "pgdocs", "pgtut"]),
    B("Browser practice", [
      "Read Use The Index, Luke: the first three chapters",
      "pgexercises: Modifying data section"
    ], ["indexluke", "pgex"]),
    B("OS 1 and Linux commands", [
      "Processes, threads, memory, scheduling, file system, permissions (chmod/chown)",
      "Bandit levels 0 to 10 using ssh",
      "Use ls, cd, cat, grep, find, head, tail, wc, sort, uniq, cut, awk, sed, ps, top, kill, df, du"
    ], ["linuxj", "bandit", "ostep", "tldr"]),
    B("DBMS 4 and AI 4", [
      "DBMS: how a B-tree index works, clustered vs non-clustered, locking basics",
      "AI: explain embeddings in your own words; compute similarity between 3 sentences with an embedding API"
    ], ["indexluke", "hflearn"])],
  ["Postgres from Python, Oracle mapping, Docker",
    B("Postgres and Python; Oracle to Postgres", [
      "Map Oracle to Postgres: NVL to COALESCE, SYSDATE to now(), ROWNUM to LIMIT, sequences to IDENTITY, PL/SQL to PL/pgSQL",
      "Write a PL/pgSQL function and a trigger",
      "Use psycopg to connect and run a parameterised query (never build SQL with f-strings)"
    ], ["pgdocs", "pgtut"]),
    B("Browser practice", [
      "DataLemur: 3 more questions",
      "Write your own SQL cheat sheet (10 patterns) in the repo"
    ], ["datalemur"]),
    B("Docker 2: Dockerfile and Compose", [
      "Write a Dockerfile for a Python script; docker build and docker run",
      "docker-compose.yml with Postgres and your script; volumes and environment variables",
      "Learn ps, logs, exec, stop, rm, images, prune"
    ], ["dockerdocs", "dockerstart", "pwd"]),
    B("Weekly check", [
      "Redo 5 SQL queries from memory",
      "Explain ACID aloud in 60 seconds",
      "Commit and push"
    ], [])],
  ["Schema design project",
    B("Design the PayLedger schema", [
      "Tables: users, accounts, transactions, ledger_entries with keys, constraints and indexes",
      "Draw the ER diagram in Mermaid or draw.io and put it in the README",
      "Write schema.sql and seed.sql; load them into the Docker Postgres"
    ], ["mermaid", "drawio", "pgdocs"]),
    B("SQL practice set", [
      "Do 20 problems from LeetCode SQL 50 or DataLemur",
      "Save your queries in sql/ with the problem name"
    ], ["lcsql", "datalemur"]),
    B("Python loader script", [
      "Load a CSV into Postgres with psycopg",
      "Run 5 report queries and print results as JSON",
      "Put the script in a Docker image run through docker compose"
    ], ["dockerdocs", "pgdocs"]),
    B("Shell and cron", [
      "Write a bash script to back up the database with pg_dump",
      "Learn what cron does; write the crontab line (do not enable it yet)",
      "Commit the script"
    ], ["tldr", "explainsh"])],
  ["Revision, CI and week review",
    B("DBMS and networking revision", [
      "Write a 2-page cheat sheet each: DBMS and Networking",
      "Answer 20 interview questions aloud (keys, ACID, joins, index, DNS, HTTP, TLS)",
      "Add all the notes to the repo"
    ], ["cmudb", "cfl"]),
    B("OS and Linux revision", [
      "Bandit levels 11 to 20",
      "Explain process vs thread, virtual memory, and a context switch aloud",
      "Write a bash script that counts ERROR lines in a log"
    ], ["bandit", "ostep"]),
    B("log-analyzer with CI", [
      "Build log-analyzer: a Python CLI that counts log levels and top messages",
      "Add 6 pytest tests and a GitHub Actions workflow that runs them on push",
      "Make the workflow green"
    ], ["ghactions", "pytest"]),
    B("Week review and Week 3 prep", [
      "Tick what you finished; count queries and commits",
      "Install FastAPI and uvicorn in a new venv; run the hello example",
      "Export your progress backup"
    ], ["fastapi"])]
]);
