RM.weeks.push({
  n: 12,
  title: "AI engineering II: agents, evals and guardrails",
  theme: "Make the AI reliable, safe and live: tools, evaluation, guardrails, gateway and deployment.",
  objectives: [
    "Build a LangGraph agent with tools and handle changing, broken or huge tool output",
    "Evaluate an LLM and RAG system with a fixed test set and track scores over changes",
    "Add guardrails: PII redaction, prompt-injection defence, tool allow-lists (Model Armor-style screening)",
    "Route model calls through a gateway with fallback; track cost, latency and traces",
    "Deploy the agent to AWS; profile and tune the database and Python hot spots"
  ],
  deliverable: "LedgerAssist v2 live on AWS: a LangGraph agent that checks transfer status through tools and answers policy questions through RAG, blocks card numbers and prompt-injection attempts, calls models through a gateway with fallback, and has a 40-case eval set with scores recorded in the README.",

  m1: {
    focus: "Agents, evaluation, guardrails and deployment: what separates a demo from a product.",
    learn: [
      "The agent loop: reason, act with a tool, observe, repeat; workflows vs agents",
      "Tool calling in detail: schemas, validation, errors, retries, timeouts",
      "LangGraph: state, nodes, edges, conditional routing, checkpoints and memory, human approval step",
      "Dynamic tool output: changing schemas, empty results, errors, huge payloads (truncate or summarise), untrusted text inside results",
      "Evaluation: golden test set, retrieval metrics (recall@k, MRR), answer quality (faithfulness, relevance), LLM-as-judge and its pitfalls, running evals in CI",
      "Guardrails: input and output checks, PII redaction, direct and indirect prompt injection, least-privilege tools, screening services such as Model Armor, OWASP LLM Top 10",
      "LLM gateways: routing, fallback, caching, budgets, key management",
      "Tracing and cost: prompt and response logging, tokens, latency, cost per request",
      "Deploying an agent: container, secrets, rate limits, timeouts",
      "CS fundamentals: probability and statistics for evals (accuracy, precision, recall, sample size) in plain words"
    ],
    how: [
      "Draw the agent flowchart on paper first; code it second.",
      "Write the eval cases before changing any prompt; change one thing at a time and re-run.",
      "Attack your own agent: try 10 injection prompts and log what gets through.",
      "Feed every tool broken output on purpose."
    ],
    do: [
      "LangGraph agent with 2 tools (transfer_status, refund_policy via RAG) and routing",
      "Make each tool return: an error, empty result, huge text and a changed schema; handle each safely",
      "Build a 40-case eval set (30 normal, 10 adversarial); run it and record scores",
      "Improve one thing (prompt, chunking or retrieval) and re-run; keep the before/after table",
      "Guardrails: redact card numbers, block 10 injection prompts, restrict tools to an allow-list",
      "Put a gateway (LiteLLM) in front of the models; simulate primary failure and confirm fallback",
      "Log tokens, latency and cost per request; show them in your dashboard",
      "Deploy to AWS with the Week 9 pipeline; require an API key header; write a one-page threat model"
    ],
    links: [
      ["LangGraph documentation", "https://langchain-ai.github.io/langgraph/"],
      ["LangGraph tutorials", "https://langchain-ai.github.io/langgraph/tutorials/"],
      ["LangChain: tools", "https://python.langchain.com/docs/concepts/tools/"],
      ["Claude: tool use overview", "https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview"],
      ["Hamel Husain: your AI product needs evals", "https://hamel.dev/blog/posts/evals/"],
      ["Ragas documentation", "https://docs.ragas.io/"],
      ["OWASP Top 10 for LLM apps", "https://genai.owasp.org/llm-top-10/"],
      ["Google Cloud Model Armor overview", "https://cloud.google.com/security-command-center/docs/model-armor-overview"],
      ["Simon Willison: prompt injection", "https://simonwillison.net/series/prompt-injection/"],
      ["LiteLLM documentation", "https://docs.litellm.ai/docs/"],
      ["Langfuse documentation (tracing)", "https://langfuse.com/docs"]
    ]
  },

  m2: {
    focus: "End-to-end database performance: find what is slow under load and fix it with numbers.",
    learn: [
      "Finding hot queries under load with pg_stat_statements",
      "Index review: unused, duplicate and missing indexes",
      "Cache hit ratio, connection pool usage and queueing",
      "Vector query tuning (HNSW search settings) and caching answers or embeddings in Redis",
      "Setting a performance budget: target p95 per endpoint"
    ],
    how: [
      "Load first, guess later: run a load test, then read the numbers.",
      "Change one thing at a time; record before and after in a table.",
      "Stop tuning when you meet the budget."
    ],
    do: [
      "Run a load test (Locust or k6) against PayLedger and LedgerAssist",
      "List the top 5 queries by total time and tune the worst two",
      "Tune vector search settings and compare recall and latency",
      "Cache repeated answers or embeddings in Redis with a TTL; measure the hit rate",
      "Write a one-page performance report with before and after tables",
      "Answer 20 database interview questions rapid-fire, aloud"
    ],
    links: [
      ["pg_stat_statements", "https://www.postgresql.org/docs/current/pgstatstatements.html"],
      ["Grafana k6 documentation", "https://grafana.com/docs/k6/latest/"],
      ["Locust", "https://docs.locust.io/"],
      ["pgvector: HNSW options", "https://github.com/pgvector/pgvector#hnsw"],
      ["Redis documentation", "https://redis.io/docs/latest/"]
    ]
  },

  m3: {
    focus: "Finish, deploy and profile your project; practise as if the interview is real.",
    learn: [
      "Profiling Python: cProfile, py-spy, tracemalloc, reading a flame graph",
      "Agent platform design: queues, tool sandboxing, budgets, observability",
      "Timed practice with no hints",
      "Writing a clear demo script"
    ],
    how: [
      "DSA 8:00-8:45 PM daily; Friday: 3 mixed problems in 75 minutes, no hints.",
      "Profile before optimising; keep the profile output in your repo.",
      "Two mock interviews this week: one coding, one design."
    ],
    do: [
      "Profile a slow PayLedger endpoint, fix the hot spot and record the improvement",
      "Write the agent platform design doc",
      "Complete 2 mock interviews (coding and design) and record feedback",
      "Do a timed set of 3 mixed problems on Friday",
      "Record a 3-minute demo video of LedgerAssist and add it to the README"
    ],
    project: {
      name: "LedgerAssist v2 (live)",
      text: "Agent with tools, evals, guardrails and gateway, deployed on AWS. This is your strongest AI project story."
    },
    interview: [
      "How do you evaluate an LLM application? What is in your test set?",
      "How do you defend against prompt injection, direct and indirect?",
      "What is the difference between an agent and a fixed workflow? When is each better?",
      "How do you control the cost and latency of an LLM feature?",
      "A production endpoint is slow. What are your first 10 minutes?"
    ],
    behavioural: [
      "Prepare: 'Describe a project you are proud of from idea to production' using LedgerAssist."
    ],
    links: [
      ["Python profilers (cProfile)", "https://docs.python.org/3/library/profile.html"],
      ["py-spy", "https://github.com/benfred/py-spy"],
      ["tracemalloc", "https://docs.python.org/3/library/tracemalloc.html"],
      ["ByteByteGo", "https://bytebytego.com/"],
      ["interviewing.io", "https://interviewing.io/"]
    ]
  },

  m4: {
    focus: "Keep the pipeline full and make the AI project visible.",
    learn: [
      "How hiring managers read an AI project: what it proves, what it risks",
      "Updating LinkedIn and GitHub with the live demo",
      "Keeping momentum while interviewing"
    ],
    how: [
      "Apply in a fixed block; review the tracker each night.",
      "Share the demo with one specific result, not a general claim.",
      "Make the second open-source contribution small and reviewable."
    ],
    do: [
      "Send 15 applications and follow up on every open one",
      "Submit a second open-source PR or review someone else's PR",
      "Add the LedgerAssist demo to LinkedIn Featured and your GitHub profile",
      "Write a post about your eval results and guardrails",
      "Take the AWS exam now if you have not yet"
    ],
    links: [
      ["LinkedIn Jobs", "https://www.linkedin.com/jobs/"],
      ["Wellfound", "https://wellfound.com/"],
      ["Good First Issue finder", "https://goodfirstissue.dev/"],
      ["AWS Certification", "https://aws.amazon.com/certification/"]
    ]
  },

  review: ["Phase 4 complete: my agent has tests, guardrails, a gateway and a live demo"]
});
