RM.weeks.push({
  n: 7,
  title: "Async Python and Redis caching",
  theme: "Handle many requests at once, and make PayLedger fast with a cache.",
  objectives: [
    "Explain threads vs processes vs asyncio and pick the right one for a job",
    "Write async FastAPI endpoints that call other services safely (timeouts, retries, limits)",
    "Use Redis for cache-aside, rate limiting and pub/sub, and measure the gain",
    "Solve graph problems (BFS, DFS, topological sort)",
    "Design a notification system and an in-memory pub/sub (machine coding)"
  ],
  deliverable: "PayLedger v1.2: Redis cache-aside on balance and statement endpoints with measured speedup, a Redis rate limiter, async endpoints calling a fake external bank service, and load-test results (before and after) recorded in docs/performance.md.",

  m1: {
    focus: "Concurrency in Python: when to use threads, processes or asyncio.",
    learn: [
      "I/O-bound vs CPU-bound work",
      "Threads, processes and the GIL: what it blocks and what it does not",
      "asyncio: event loop, async/await, tasks, gather, timeouts, cancellation, semaphores",
      "Async in FastAPI: when to use def vs async def; one blocking call can stall everything",
      "httpx.AsyncClient; async database access options",
      "FastAPI background tasks vs real task queues (preview of Week 8)",
      "CS fundamentals: event loop and epoll in plain words; what the GIL does inside CPython (recap of your earlier notes)"
    ],
    how: [
      "Build the same 'download 20 URLs' script three ways (sequential, threads, asyncio) and time each.",
      "Write down in one paragraph why the winner won.",
      "Break the event loop on purpose with a blocking sleep, then fix it.",
      "Friday: explain the GIL and asyncio aloud for 3 minutes without notes."
    ],
    do: [
      "Sequential vs threads vs asyncio timing experiment with results table",
      "Async endpoint calling a fake bank service with timeout, retry and a concurrency limit (semaphore)",
      "Show a blocking call stalling the loop; fix with asyncio.to_thread",
      "Use asyncio.gather with error handling for several calls",
      "Load test PayLedger with Locust and save the numbers",
      "Write a one-page 'which concurrency model when' cheat sheet"
    ],
    links: [
      ["Python asyncio documentation", "https://docs.python.org/3/library/asyncio.html"],
      ["Real Python: async IO", "https://realpython.com/async-io-python/"],
      ["Real Python: the GIL", "https://realpython.com/python-gil/"],
      ["FastAPI: concurrency and async/await", "https://fastapi.tiangolo.com/async/"],
      ["HTTPX async support", "https://www.python-httpx.org/async/"],
      ["Locust load testing", "https://docs.locust.io/"]
    ]
  },

  m2: {
    focus: "Redis and caching strategies: faster reads without wrong answers.",
    learn: [
      "Redis data types: strings, hashes, lists, sets, sorted sets; TTL; persistence basics (RDB, AOF)",
      "Cache-aside, write-through, write-behind: trade-offs",
      "Invalidation, stale data, cache stampede and TTL jitter",
      "Rate limiting with INCR and EXPIRE; token bucket with Lua (preview)",
      "Pub/sub and when to use streams instead",
      "When not to cache; hit-rate and latency metrics"
    ],
    how: [
      "Run Redis in Docker and practise commands in redis-cli before any Python.",
      "Measure before and after every caching change. No numbers, no claim.",
      "Think about what goes wrong: stale balance, double invalidation, cache down."
    ],
    do: [
      "Run Redis in Docker; practise 20 commands across all data types",
      "Cache-aside on the balance endpoint with 60s TTL and invalidation on every transfer",
      "Measure p50 and p95 with and without the cache",
      "Fixed-window rate limiter with INCR and EXPIRE on /transfers",
      "Simulate a cache stampede and fix it with jitter or a lock",
      "Pub/sub demo: publish transfer events, a subscriber prints them"
    ],
    links: [
      ["Redis documentation", "https://redis.io/docs/latest/"],
      ["Redis data types", "https://redis.io/docs/latest/develop/data-types/"],
      ["Redis University (free)", "https://university.redis.io/"],
      ["redis-py", "https://redis-py.readthedocs.io/"],
      ["Redis rate limiting tutorial", "https://redis.io/learn/howtos/ratelimiting"],
      ["AWS: caching strategies", "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html"]
    ]
  },

  m3: {
    focus: "Graphs, a notification system design, and an in-memory pub/sub machine-coding task.",
    learn: [
      "Graph representations; BFS and DFS; connected components; grid problems",
      "Topological sort and cycle detection in directed graphs",
      "Caching layers and CDNs in system design",
      "Notification system: queues, retries, templates, channels, user preferences",
      "LLD: in-memory publish/subscribe"
    ],
    how: [
      "DSA 8:00-8:45 PM daily; redo yesterday's problem first.",
      "Design hour: notification system with numbers (users, messages per day, peak rate).",
      "Machine-coding hour: pub/sub with interfaces, tests, then thread safety."
    ],
    do: [
      "Solve 10: Number of Islands, Clone Graph, Max Area of Island, Pacific Atlantic Water Flow, Rotting Oranges, Course Schedule, Course Schedule II, Surrounded Regions, Walls and Gates, Graph Valid Tree",
      "Write the notification system design doc",
      "Implement the pub/sub LLD with tests",
      "Add the caching diagram (what is cached, where, TTL) to the PayLedger README",
      "Re-solve 5 earlier problems from memory"
    ],
    project: {
      name: "PayLedger v1.2: caching and async",
      text: "Add Redis cache-aside, a rate limiter and async calls to PayLedger. Record the before/after numbers in docs/performance.md."
    },
    interview: [
      "Cache-aside vs write-through: when would you pick each?",
      "What is a cache stampede and how do you prevent it?",
      "What is the GIL, and when does it matter?",
      "asyncio vs threading: how do you choose?",
      "Design a notification system that sends email and SMS reliably."
    ],
    behavioural: [
      "Prepare a STAR story about a time you improved performance or reliability, with numbers."
    ],
    links: [
      ["NeetCode: graphs", "https://neetcode.io/roadmap"],
      ["System Design Primer: cache", "https://github.com/donnemartin/system-design-primer#cache"],
      ["Cloudflare: what is a CDN", "https://www.cloudflare.com/learning/cdn/what-is-a-cdn/"],
      ["Awesome Low Level Design", "https://github.com/ashishps1/awesome-low-level-design"]
    ]
  },

  m4: {
    focus: "Keep applications flowing and make your repo easy to understand at a glance.",
    learn: [
      "How to write a README that a hiring manager reads in 60 seconds",
      "Architecture diagrams in Mermaid (renders on GitHub)",
      "Follow-up etiquette for applications and referrals",
      "AWS Cloud Practitioner practice questions: how to review wrong answers"
    ],
    how: [
      "Applications in one 40-minute block a day; the rest of the hour for follow-ups and diagrams.",
      "For each wrong practice answer, write why in one line.",
      "Ask one friend to read your README and tell you what is unclear."
    ],
    do: [
      "Send 6 applications; follow up on messages from Week 4 and 5",
      "Add a Mermaid architecture diagram and a 'how to run' section to the PayLedger README",
      "Take an AWS Cloud Practitioner practice test and list the weak domains",
      "Post about your caching results (numbers and one lesson)",
      "Ask 2 people for a mock interview next week"
    ],
    links: [
      ["GitHub: creating diagrams (Mermaid)", "https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams"],
      ["Mermaid documentation", "https://mermaid.js.org/"],
      ["AWS Skill Builder", "https://explore.skillbuilder.aws/learn"],
      ["LinkedIn Jobs", "https://www.linkedin.com/jobs/"]
    ]
  },

  review: ["I can explain when I would cache something and when I would not"]
});
