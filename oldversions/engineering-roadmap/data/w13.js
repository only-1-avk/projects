RM.weeks.push({
  n: 13,
  title: "Production readiness and interview mastery",
  theme: "Handle real production problems, revise the core, run full interview loops and plan the offers.",
  objectives: [
    "Diagnose production incidents with a repeatable method and write a postmortem",
    "Recap Python, OS, networking, security and database internals so you can explain them aloud",
    "Complete 6 full mock interviews across coding, system design, LLD and behavioural",
    "Polish the portfolio so every repo can be understood in 60 seconds",
    "Understand offers and negotiation; plan the next 30 days"
  ],
  deliverable: "Portfolio ready (3 repos with READMEs, diagrams, live demo links and a demo video), final resume, 6 mock interviews completed, a personal question bank reviewed, a negotiation plan, and a 30-day plan.",

  m1: {
    focus: "Production scenarios and a recap of the fundamentals you will be asked about.",
    learn: [
      "Incident method: detect, triage, mitigate, find the cause, fix, prevent",
      "Common failures: connection exhaustion, slow queries, memory leaks, retry storms, cache stampede, deadlocks, queue backlog, bad deploys",
      "Safe delivery: feature flags, canary releases, rollbacks; SLIs and SLOs",
      "Blameless postmortems",
      "Recap: Python (GIL, memory, import system, asyncio), OS (processes, threads, virtual memory), networking, security",
      "CS fundamentals: how to explain complex topics simply"
    ],
    how: [
      "For each scenario write: what I see, what I check first, likely causes, how to confirm, how to fix, how to prevent.",
      "Record yourself explaining each recap topic for 3 minutes; listen and cut filler.",
      "Re-read your error log from Weeks 1-12 and drill the top 3 repeat mistakes."
    ],
    do: [
      "Write diagnosis plans for 5 incidents: latency up 10x after a deploy, consumer lag growing, database connections maxed out, Redis down, memory growing",
      "Inject two failures into PayLedger and find them using only logs and metrics",
      "Write a blameless postmortem for one incident",
      "Record 3-minute explanations: GIL, Python memory management, asyncio",
      "Record 3-minute explanations: processes vs threads, TCP handshake, what happens during a request",
      "Fix your top 3 repeat mistakes with a small exercise each"
    ],
    links: [
      ["Google SRE book: postmortem culture", "https://sre.google/sre-book/postmortem-culture/"],
      ["Google SRE book", "https://sre.google/sre-book/table-of-contents/"],
      ["PagerDuty incident response guide", "https://response.pagerduty.com/"],
      ["Real Python: CPython source guide", "https://realpython.com/cpython-source-code-guide/"],
      ["OSTEP (free OS book)", "https://pages.cs.wisc.edu/~remzi/OSTEP/"],
      ["cpu.land", "https://cpu.land/"]
    ]
  },

  m2: {
    focus: "Database interview readiness: fast SQL, clear explanations, quick schema design.",
    learn: [
      "Rapid recall: joins, windows, CTEs, indexes, isolation, MVCC, vacuum",
      "Schema design in 20 minutes: orders, ride booking, social graph",
      "Caching and sharding explained simply",
      "When to pick Postgres, Redis, MongoDB, DynamoDB or Elasticsearch"
    ],
    how: [
      "Write one-page cheat sheets from memory; then check against the docs.",
      "Practise SQL in a plain text editor, without autocomplete.",
      "Explain every answer aloud as if to a junior engineer."
    ],
    do: [
      "Solve 20 mixed SQL problems, timed",
      "Design 3 schemas in 20 minutes each (e-commerce orders, ride booking, social follows)",
      "Explain isolation levels, MVCC, B-tree indexes and vacuum from memory",
      "Answer 30 database questions aloud (indexing, transactions, caching, sharding)",
      "Write your own one-page database cheat sheet"
    ],
    links: [
      ["PG Exercises", "https://pgexercises.com/"],
      ["Use The Index, Luke", "https://use-the-index-luke.com/"],
      ["PostgreSQL documentation", "https://www.postgresql.org/docs/current/"],
      ["Redis documentation", "https://redis.io/docs/latest/"],
      ["CMU Database Systems course", "https://15445.courses.cs.cmu.edu/"]
    ]
  },

  m3: {
    focus: "Full interview loops and a final polish of your portfolio.",
    learn: [
      "The shape of a full loop: coding, system design, low-level design, project deep dive, behavioural",
      "Checking yourself against the 12 DSA patterns",
      "How to present trade-offs and say what you would change at 100x scale"
    ],
    how: [
      "Two mocks per weekday evening block on three days; the other days revise and polish.",
      "After each mock, write 3 fixes and apply them in the next one.",
      "Finish the weak-area list from the mock feedback before the end of the week."
    ],
    do: [
      "Complete 6 mock interviews: 2 coding, 2 system design, 1 LLD (60 minutes), 1 behavioural + project deep dive",
      "Solve one problem per DSA pattern cold in 20 minutes each (12 problems)",
      "Sketch each of the 12 system designs from memory in 10 minutes each",
      "Finalise 8 STAR stories (production issue, conflict, learning, mistake, deadline, ambiguity, leadership, success)",
      "Polish all 3 repos: README, diagram, run instructions, live link",
      "Write your personal question bank: Python, backend, databases, system design, AI"
    ],
    project: {
      name: "Portfolio and demo",
      text: "Three projects: practice apps, PayLedger on AWS, LedgerAssist. Each README answers: what is it, why, how to run, what you would change at 100x scale."
    },
    interview: [
      "Walk me through your best project end to end.",
      "What would you change in PayLedger for 100x traffic?",
      "A service is slow in production: what are your first 10 minutes?",
      "How would you make PayLedger multi-region?",
      "Tell me about a failure and what you changed afterwards."
    ],
    behavioural: [
      "Rehearse 'Why this company?' for your top 5 targets (specific product or engineering reasons).",
      "Prepare 8 questions to ask interviewers about team, on-call, testing, deployment and growth."
    ],
    links: [
      ["Tech Interview Handbook", "https://www.techinterviewhandbook.org/"],
      ["Behavioural interview guide", "https://www.techinterviewhandbook.org/behavioral-interview/"],
      ["interviewing.io", "https://interviewing.io/"],
      ["System Design Primer", "https://github.com/donnemartin/system-design-primer"],
      ["NeetCode roadmap", "https://neetcode.io/roadmap"]
    ]
  },

  m4: {
    focus: "Understand your offers, negotiate calmly and plan the next 30 days.",
    learn: [
      "Reading an offer: fixed vs variable pay, ESOPs, joining bonus, benefits, notice period and buy-out",
      "Negotiation: ask with data, stay polite, never bluff",
      "Comparing offers beyond salary: growth, team, stack, stability",
      "Resigning professionally and handing over well"
    ],
    how: [
      "Decide your minimum acceptable offer and your target before the first call.",
      "Practise the negotiation sentences aloud until they feel normal.",
      "Compare offers in a sheet with weights for what matters to you."
    ],
    do: [
      "Write your minimum acceptable and target offers; check ranges on salary sites",
      "Practise a negotiation script aloud three times",
      "Build an offer comparison sheet (fixed, variable, ESOPs, bonus, growth, notice period)",
      "Prepare a resignation and knowledge-transfer plan",
      "Follow up on every open application; send thank-you notes after every interview",
      "Write a 30-day plan: interviews to finish, topics to revisit, habits to keep"
    ],
    links: [
      ["Salary negotiation (Patrick McKenzie)", "https://www.kalzumeus.com/2012/01/23/salary-negotiation/"],
      ["Negotiation guide (Tech Interview Handbook)", "https://www.techinterviewhandbook.org/negotiation/"],
      ["Levels.fyi", "https://www.levels.fyi/"],
      ["AmbitionBox (India salary data)", "https://www.ambitionbox.com/"]
    ]
  },

  review: ["Final check: I can walk through any of my three projects in 3 minutes and survive 3 follow-up questions"]
});
