/* Plan v2: 3 phases, 19 Dec 2026 to 28 Mar 2027 (stretch pace, about 5 units a week).
   A "unit" is one hub day page, addressed as W<module>.D<day> (for example W1.D2).
   Dates here are fixed planned labels. The site never reads the system clock to pick a day:
   "Next up" is the first unit you have not finished, in schedule order.

   schedule row: [planned date label, kind, module, day, note]
     kind "unit"  = one full day (Fri, Sat, Sun or holiday), all 4 blocks
     kind "split" = two weekdays: Day A = blocks 1-2, Day B = blocks 3-4
     kind "test"  = phase exit test day
     kind "done"  = already finished before plan v2 */
HUB.v2 = {
  version: "2.2.0",
  built: "2026-12-18",
  finish: "Sun 28 Mar 2027",
  pace: "5 units a week: Mon-Tue = 1 unit, Wed-Thu = 1 unit, Fri = 1 unit, Sat = 1 unit, Sun = 1 unit.",
  phases: [
    { id: "p1", n: 1, name: "Core and revision", dates: "Sat 19 Dec to Tue 5 Jan", span: "2.5 weeks", modules: [1, 2],
      goal: "Fluent in Python, Git, command line, SQL, DBMS, networking, OS and Linux, Docker basics and a first LLM call.",
      exit: [
        "Write 5 random programs from 1-50 in 60 minutes with nothing open",
        "Write 20 SQL queries with joins, CTEs and window functions in 45 minutes",
        "Explain what happens when you open a URL (DNS, TCP, TLS, HTTP) in 3 minutes",
        "Start Postgres with docker compose from memory",
        "todo-cli and log-analyzer repos public, with README and green CI"
      ] },
    { id: "p2", n: 2, name: "Advanced backend and AI", dates: "Wed 6 Jan to Tue 23 Feb", span: "7 weeks", modules: [3, 4, 5, 6, 7],
      goal: "Ship production-style services: FastAPI, Django/DRF, auth, tests, CI/CD, AWS plus Azure awareness, Kubernetes with Helm, observability, RAG, LangGraph agents, MCP, LoRA and evals. Redis, Celery and Kafka at Aware level.",
      exit: [
        "PayLedger live on AWS with auth, 80% test coverage and CI/CD",
        "PayLedger has structured logs and metrics, and runs on a local kind cluster through a Helm chart",
        "Explain Redis caching, a Celery queue and Kafka consumer groups at Aware level, 3 minutes each",
        "ledger-admin: a Django and DRF CRUD API with tests",
        "One MCP server exposing PayLedger read-only tools, used from an AI coding tool",
        "LedgerAssist RAG app with a LangGraph agent, a written eval set and guardrails",
        "One LoRA fine-tuning exercise on a small Hugging Face model, with a note on when to fine-tune vs RAG",
        "Explain how App Service, AKS and Azure OpenAI map to AWS",
        "PayLedger has Hypothesis property tests for 2 money invariants, and one AI-made change shipped spec-first",
        "About 50 DSA problems done (Easy and Medium)",
        "5 system designs written: URL shortener, pastebin, rate limiter, notification, payment",
        "Resume v2 out and 25+ applications or referral requests sent"
      ] },
    { id: "p3", n: 3, name: "Job prep and interviews", dates: "Wed 24 Feb to Sun 28 Mar", span: "5 weeks", modules: [8],
      goal: "Pass product-company and GCC loops: DSA, machine coding, low-level design, system design, behavioural and AI system design.",
      exit: [
        "All 132 hub DSA problems done",
        "All 12 hub system designs explained aloud in 35 minutes each",
        "3 machine-coding rounds finished in 90 minutes each",
        "5+ mock interviews done",
        "50+ applications sent and a live interview pipeline"
      ] }
  ],
  schedule: [
    ["Tue 15 Dec", "done", 1, 1, "Finished before plan v2"],
    ["Sat 19 Dec", "unit", 1, 2, ""],
    ["Sun 20 Dec", "unit", 1, 3, ""],
    ["Mon 21 to Tue 22 Dec", "split", 1, 4, ""],
    ["Wed 23 to Thu 24 Dec", "split", 1, 5, ""],
    ["Fri 25 Dec (holiday)", "unit", 1, 6, ""],
    ["Sat 26 Dec", "unit", 1, 7, ""],
    ["Sun 27 Dec", "unit", 2, 1, ""],
    ["Mon 28 to Tue 29 Dec", "split", 2, 2, ""],
    ["Wed 30 to Thu 31 Dec", "split", 2, 3, "Test-out rule applies"],
    ["Fri 1 Jan (holiday)", "unit", 2, 4, "Test-out rule applies"],
    ["Sat 2 Jan", "unit", 2, 5, ""],
    ["Sun 3 Jan", "unit", 2, 6, ""],
    ["Mon 4 Jan", "unit", 2, 7, "log-analyzer with CI"],
    ["Tue 5 Jan", "test", 1, 0, "Phase 1 exit test"],
    ["Wed 6 to Thu 7 Jan", "split", 3, 1, ""],
    ["Fri 8 Jan", "unit", 3, 2, ""],
    ["Sat 9 Jan", "unit", 3, 3, ""],
    ["Sun 10 Jan", "unit", 3, 4, "Design: URL shortener"],
    ["Mon 11 to Tue 12 Jan", "split", 3, 5, ""],
    ["Wed 13 to Thu 14 Jan", "split", 3, 6, ""],
    ["Fri 15 Jan", "unit", 3, 7, "Release PayLedger v0.1; update LinkedIn"],
    ["Sat 16 Jan", "unit", 4, 1, ""],
    ["Sun 17 Jan", "unit", 4, 2, ""],
    ["Mon 18 to Tue 19 Jan", "split", 4, 3, "Plus property-based tests (verification track)"],
    ["Wed 20 to Thu 21 Jan", "split", 4, 4, ""],
    ["Fri 22 Jan", "unit", 4, 5, "Designs: pastebin, rate limiter"],
    ["Sat 23 Jan", "unit", 4, 6, ""],
    ["Sun 24 Jan", "unit", 4, 7, "Release v0.2; resume v2"],
    ["Mon 25 to Tue 26 Jan", "split", 5, 1, "Redis at Aware level; Django part 1"],
    ["Wed 27 to Thu 28 Jan", "split", 5, 2, "Django and DRF CRUD"],
    ["Fri 29 Jan", "unit", 5, 3, "Celery at Aware level; MCP server, AI coding tools, spec-first"],
    ["Sat 30 Jan", "unit", 5, 4, "Kafka at Aware level; Kubernetes on kind"],
    ["Sun 31 Jan", "unit", 5, 5, "Designs: notification, payment; first 5 referral asks"],
    ["Mon 1 to Tue 2 Feb", "split", 5, 6, ""],
    ["Wed 3 to Thu 4 Feb", "split", 5, 7, "Release v0.3"],
    ["Fri 5 Feb", "unit", 6, 1, "Plus Azure mapping"],
    ["Sat 6 Feb", "unit", 6, 2, "PayLedger on AWS; applications start"],
    ["Sun 7 Feb", "unit", 6, 3, ""],
    ["Mon 8 to Tue 9 Feb", "split", 6, 4, ""],
    ["Wed 10 to Thu 11 Feb", "split", 6, 5, "Designs: chat, feed, autocomplete"],
    ["Fri 12 Feb", "unit", 6, 6, ""],
    ["Sat 13 Feb", "unit", 6, 7, "Helm chart for PayLedger; mock interview 1"],
    ["Sun 14 Feb", "unit", 7, 1, ""],
    ["Mon 15 to Tue 16 Feb", "split", 7, 2, ""],
    ["Wed 17 to Thu 18 Feb", "split", 7, 3, "Agent built with LangGraph"],
    ["Fri 19 Feb", "unit", 7, 4, ""],
    ["Sat 20 Feb", "unit", 7, 5, "Designs: AI chat, agent platform, ride booking"],
    ["Sun 21 Feb", "unit", 7, 6, "Plus LoRA and Hugging Face exercise"],
    ["Mon 22 to Tue 23 Feb", "split", 7, 7, "Mock interview 2 and Phase 2 exit test"],
    ["Tue 23 Feb", "test", 2, 0, "Phase 2 exit test"],
    ["Wed 24 Feb to Sun 28 Mar", "test", 3, 0, "Phase 3: see the Phase 3 drills page"]
  ],
  /* v2.1 overlay from the job-listing check (80 Naukri descriptions, 18 Dec 2026).
     trim: blocks cut to Aware level. They still show, marked optional, and do not count toward the unit.
     addons: extra blocks added to a unit; they count. Task ids: x.<w>.<dayIndex>.<i>. */
  trim: {
    "5.1": { ni: "Aware level: read and explain cache-aside; skip building the cache." },
    "5.2": { am: "Aware level: know INCR+EXPIRE limits; skip the rewrite.", ni: "Aware level: skip." },
    "5.3": { ni: "Aware level: read one Celery task example; skip wiring it into PayLedger." },
    "5.4": { ni: "Aware level: explain the event flow aloud; skip the consumer build." }
  },
  addons: {
    "4.3": { t: "Property-based tests for money invariants (verification track, about 1 hour)", k: [
      "Install Hypothesis; write a property: any sequence of valid transfers keeps the total balance unchanged",
      "Second property: no account balance ever goes below zero",
      "Break the code on purpose and read the shrunk counterexample"], r: ["hypothesis", "kiropbt"] },
    "5.1": { t: "Django part 1 (replaces the Redis build)", k: [
      "Django tutorial parts 1-2: project, app, models, migrations, admin",
      "Compare Django ORM with SQLAlchemy in 5 lines in your notes"], r: ["djangotut"] },
    "5.2": { t: "Django REST Framework CRUD (replaces the Redis limiter build)", k: [
      "New repo ledger-admin: Account model, DRF serializer, ModelViewSet, router",
      "Auth with DRF token or session; pagination; filtering by owner",
      "5 API tests with APITestCase; push with CI",
      "Note: when you would pick Django/DRF over FastAPI and why"], r: ["drfquick", "djangotut"] },
    "5.3": { t: "MCP server and AI coding tools (replaces the Celery build)", k: [
      "Build an MCP server with the Python SDK exposing 2 read-only PayLedger tools: get_balance, list_transfers",
      "Connect it to an MCP client (Claude Desktop or Claude Code) and call both tools",
      "Use an AI coding assistant for one PayLedger change; review every line and write tests yourself",
      "Spec first: write spec.md for that change (inputs, rules, invariants) before prompting the tool",
      "Accept the AI's code only when your tests and Hypothesis properties pass; log what it got wrong",
      "Write ai-tools.md: what you let the tool do, what you always check"], r: ["mcppy", "mcp", "claudecode", "copilot", "kiropbt"] },
    "5.4": { t: "Kubernetes on a local cluster (replaces the Kafka consumer build)", k: [
      "Create a kind cluster; kubectl get nodes",
      "Deploy PayLedger and Postgres with Deployment, Service, ConfigMap and Secret YAML",
      "Add readiness and liveness probes; kubectl logs, describe, port-forward"], r: ["kind", "k8sbasics"] },
    "6.1": { t: "Azure awareness", k: [
      "Map AWS to Azure: EC2 to VM, ECS/App Runner to App Service, EKS to AKS, S3 to Blob, IAM to Entra ID, Bedrock to Azure OpenAI",
      "Read the Azure OpenAI overview: deployments, quotas, content filters; note how it differs from calling the Claude or OpenAI API directly",
      "Write 3 interview answers: when App Service vs AKS, and why many Indian GCCs use Azure"], r: ["azaws", "ai900"] },
    "6.7": { t: "Helm chart for PayLedger (Kubernetes raised to Practise)", k: [
      "helm create payledger; move the kind YAML into templates with values.yaml",
      "helm install, change a value, helm upgrade, helm rollback",
      "Add the chart to the repo README with run commands"], r: ["helm", "kind"] },
    "7.3": { t: "LangGraph for the LedgerAssist agent", k: [
      "Rebuild the read-only agent as a LangGraph graph: state, nodes, tool node, conditional edge",
      "Add a human-approval step before any write action",
      "Note: what LangGraph gave you vs the plain loop, and what it cost"], r: ["langgraph", "langchaindocs"] },
    "7.6": { t: "Hugging Face and LoRA exercise", k: [
      "Run a transformers pipeline (sentiment or summarisation) on 10 PayLedger transfer notes",
      "LoRA-tune a small open model with PEFT on a tiny labelled set (free Colab GPU is enough)",
      "Write ft-vs-rag.md: cost, data needed, when each wins"], r: ["peft", "hflearn", "hfdocs"] }
  },
  optional: [
    ["JS and React basics (one weekend)", "Only if time allows after Phase 2: a small React page that calls LedgerAssist's API.", ["reactlearn"]],
    ["Spring Boot refresher (2 weeks in Phase 3)", "Only if Mumbai banks or Java-heavy GCCs become the main target: rebuild PayLedger's accounts API in Spring Boot.", ["springrest"]]
  ],
  /* Phase 3 drills, one block per week. Each task is a checkbox (key p3.<week>.<i>). */
  drills: [
    { wk: "P3-1", dates: "24 Feb to 28 Feb", units: [[8, 1]], tasks: [
      "DSA: redo arrays and hashing, two pointers, sliding window and stack, 45 minutes per problem, timed",
      "LLD: SOLID with one Python example each",
      "LLD: strategy, factory, observer and singleton patterns, one small class diagram each",
      "Design redo: URL shortener in 45 minutes, aloud",
      "Design redo: rate limiter in 45 minutes, aloud"] },
    { wk: "P3-2", dates: "1 Mar to 7 Mar", units: [[8, 2]], tasks: [
      "DSA: binary search, linked lists, trees; start DP",
      "Machine coding 1: parking lot in 90 minutes (classes, tests, README)",
      "Machine coding 2: expense splitter in 90 minutes",
      "Design redo: notification system and payment system",
      "Resume v3 and 10 applications"] },
    { wk: "P3-3", dates: "8 Mar to 14 Mar", units: [[8, 3]], tasks: [
      "DSA: heap, trie, graphs",
      "Machine coding 3: LRU cache plus a token-bucket rate limiter, with tests",
      "Design redo: chat, news feed, autocomplete",
      "Mock interview 3 (DSA, 60 minutes)",
      "10 applications and 5 referral asks"] },
    { wk: "P3-4", dates: "15 Mar to 21 Mar", units: [[8, 4], [8, 5]], tasks: [
      "DSA: backtracking, DP part 2, greedy",
      "SQL interview set: LeetCode SQL 50",
      "Design redo: AI chat, agent platform, ride booking",
      "Write 8 STAR stories from your 3 projects (40% query speed-up, 2% accuracy gain, 24/7 support)",
      "Record the PayLedger demo video; certification exam prep",
      "Formal verification awareness (one evening): read a small TLA+ spec of a money transfer on learntla.com; explain what model checking finds that tests miss"] },
    { wk: "P3-5", dates: "22 Mar to 28 Mar", units: [[8, 6], [8, 7]], tasks: [
      "DSA: mixed timed sets on weak patterns only",
      "Full mock loop every other day: DSA, design, behavioural",
      "Explain PayLedger and LedgerAssist architecture in 5 minutes each",
      "Python internals and SQL tuning question drill",
      "Salary negotiation prep and the next 30 days plan"] }
  ],
  routine: {
    weekday: [
      ["6:00-9:00 AM", "Day A: block 1 (learn). Day B: block 3 (build). Phone in another room."],
      ["Office, about 1 hour", "Phase 1: block 2 (browser practice). Phase 2: 1 DSA problem. Phase 3: 1 problem or SQL question."],
      ["8:00-10:00 PM", "Day A: exercises on the morning topic. Day B: finish the build, tests, push."],
      ["10:30-11:30 PM", "Block 4: 5-line note from memory, 10 min Anki, commit, log done or not done."],
      ["By 12:00 AM", "Lights out."]
    ],
    friday: "Friday is a full unit: block 1 at 6-9 AM, block 2 in office hours, block 3 at 8-10 PM, block 4 at 10:30 PM. Spill goes to Saturday 12-2 PM.",
    weekend: [
      ["6:00-10:00 AM", "Block 1: hardest topic"],
      ["12:00-2:00 PM", "Block 2: practice (Saturday: catch-up first)"],
      ["3:00-7:00 PM", "Block 3: build"],
      ["8:00-10:00 PM", "Block 4: notes. Sunday: weekly review and scorecard"]
    ],
    minimum: "Bad-day minimum: one 25-minute coding task, one pushed commit, one 5-line note. Never miss twice in a row.",
    valve: "Safety valve: if you end two weeks in a row more than one unit behind, switch to the 25 Apr pace (4 units a week plus a Friday buffer)."
  },
  rules: [
    ["Code first, read second", "Try each program for 25 minutes with nothing open. Read only the part you got stuck on."],
    ["Notes are a lookup", "Search PYTHON_MASTER_NOTES.md when stuck. Do not read it front to back. Its interview questions belong to Phase 3."],
    ["Skim what you know", "You have 4.9 years of experience. Read only what surprises you; type only examples you could not predict."],
    ["Time-box every block", "When the slot ends, commit what you have and move on."],
    ["Test-out rule", "On SQL and DBMS units, do the practice set first. Solve 80% in time and the unit is done."],
    ["Recall, then review", "Close everything and write the 5-line note from memory. Then check it."],
    ["One place for notes", "study-lab/notes/W1.D2.md, one file per unit. No new tools or notebooks."],
    ["Procrastination test", "Before opening anything new, ask: does it move today's unit? If not, 25-minute timer on the unit first."],
    ["Phone and urges", "Phone out of the room 6-9 AM. Urge hits: 10-minute walk, water or one small task, then back."],
    ["Weekly scorecard", "Sunday night: units done vs planned, commits, DSA count, nights asleep by midnight, non-essential spend."]
  ],
  jobs: [
    ["By 5 Jan", "Git commit email set to the GitHub noreply address; profile README clean; daily commits visible"],
    ["15 Jan", "PayLedger v0.1 released; LinkedIn headline and About updated; first post"],
    ["24 Jan", "Resume v2 with PayLedger; one page, ATS-friendly"],
    ["31 Jan", "First 5 referral requests to product companies and GCCs"],
    ["6 Feb", "PayLedger on AWS; 5-8 applications a week, tracked in one sheet"],
    ["24 Feb", "10+ applications a week; treat every interview as practice"],
    ["Offer in hand", "Only then resign from TCS; plan for the notice period in your contract"]
  ],
  position: "Backend engineer with deep database skills, moving into Python and AI: 4.9 years, PL/SQL tuning with 40%+ gains, Python ETL on millions of records, plus PayLedger and LedgerAssist as proof.",
  blocks: ["Block 1: learn", "Block 2: practice", "Block 3: build", "Block 4: notes and Git"]
};
