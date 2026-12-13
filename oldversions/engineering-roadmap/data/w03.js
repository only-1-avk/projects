RM.weeks.push({
  n: 3,
  title: "Pythonic code and testing",
  theme: "Write Python the way professionals do, and prove it works with tests.",
  objectives: [
    "Use comprehensions, generators, decorators, context managers and type hints",
    "Write unit tests with pytest (fixtures, parametrize, mocks)",
    "Write window functions and CTEs; read a query plan at a basic level",
    "Solve stack, queue and binary search problems",
    "Design your first system (URL shortener) and first LLD (parking lot); choose a certification"
  ],
  deliverable: "A tested CLI that calls a public web API (requests + caching in JSON, with pytest tests passing). Window-function and CTE query set. Parking lot LLD and URL shortener design written up.",

  m1: {
    focus: "Pythonic tools, testing, and talking to the web from Python.",
    learn: [
      "Comprehensions (list, dict, set) and lambda; sorting with key",
      "Iterators and generators; lazy evaluation and memory",
      "Decorators and context managers: write your own @timer and @retry",
      "Type hints, dataclasses, Enum",
      "pytest: assertions, fixtures, parametrize, monkeypatch, mock basics",
      "HTTP from Python: requests/httpx, timeouts, status codes, JSON, error handling",
      "CS fundamentals: networking layers, IP, TCP vs UDP, DNS, ports"
    ],
    how: [
      "Learn one tool per day: read, write three examples, then write one 'when NOT to use it' note.",
      "Write the test first for your next three functions (red, green, refactor).",
      "Friday: redo the decorator and generator from memory."
    ],
    do: [
      "Rewrite 10 earlier loops as comprehensions; sort a list of dicts with a key function",
      "Generator that reads a large file line by line; measure memory vs reading it all",
      "Write @timer and @retry(times=3) decorators; use a custom context manager",
      "Add type hints and a dataclass to the Bank CLI",
      "Write 15 pytest tests including fixtures and parametrize",
      "Build the API-calling CLI: fetch, cache to JSON, handle timeouts and bad responses; test with mocks"
    ],
    links: [
      ["Real Python: decorators", "https://realpython.com/primer-on-python-decorators/"],
      ["Real Python: generators", "https://realpython.com/introduction-to-python-generators/"],
      ["pytest getting started", "https://docs.pytest.org/en/stable/getting-started.html"],
      ["Python docs: dataclasses", "https://docs.python.org/3/library/dataclasses.html"],
      ["HTTPX quickstart", "https://www.python-httpx.org/quickstart/"]
    ]
  },

  m2: {
    focus: "Window functions and CTEs: the SQL interviewers love.",
    learn: [
      "CTEs (WITH) for readable queries; recursive CTE basics",
      "Window functions: ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, running totals, moving averages",
      "PARTITION BY vs GROUP BY: what changes",
      "Date and time functions: date_trunc, intervals, timezones",
      "Top-N per group and de-duplication patterns"
    ],
    how: [
      "One concept a day, 3 problems each, in this order: running total, rank, lag/lead, CTE rewrite.",
      "Take a messy nested query and rewrite it as CTEs.",
      "Explain each result row in plain words."
    ],
    do: [
      "Write: top 3 customers per month, running balance per account, 7-day moving average",
      "Find duplicate rows and remove them with ROW_NUMBER",
      "Rewrite two subquery-heavy queries as CTEs",
      "Solve 10 window-function problems on pgexercises or a similar site",
      "Compare the Oracle analytic function you know with the Postgres version"
    ],
    links: [
      ["PostgreSQL: window functions tutorial", "https://www.postgresql.org/docs/current/tutorial-window.html"],
      ["PostgreSQL: WITH queries (CTEs)", "https://www.postgresql.org/docs/current/queries-with.html"],
      ["PostgreSQL: date/time functions", "https://www.postgresql.org/docs/current/functions-datetime.html"],
      ["PG Exercises", "https://pgexercises.com/"]
    ]
  },

  m3: {
    focus: "Stacks, queues, binary search; first full system design and first machine-coding problem.",
    learn: [
      "Stack and queue patterns; monotonic stack",
      "Binary search on arrays and on answers",
      "System design framework: requirements, scale numbers, API, data, high-level design, deep dive, failure points",
      "URL shortener: ID generation, redirects, caching, analytics",
      "LLD: parking lot (entities, relationships, extensibility)"
    ],
    how: [
      "DSA 8:00-8:45 PM daily; redo yesterday's problem first.",
      "Design hour (Wed): write the URL shortener on paper, timed to 45 minutes, speaking aloud.",
      "LLD hour (Thu): code the parking lot in Python with tests."
    ],
    do: [
      "Solve 10 problems: Valid Parentheses, Min Stack, Daily Temperatures, Evaluate RPN, Binary Search, Search in Rotated Array, Find Minimum in Rotated Array, Koko Eating Bananas, Time Based Key-Value Store, plus one of your choice",
      "Write the URL shortener design in a markdown file in your repo",
      "Implement the parking lot LLD with 5+ tests",
      "Record yourself explaining one design for 5 minutes and listen back"
    ],
    project: {
      name: "URL shortener (design + tiny prototype)",
      text: "Write the design doc, then build a dict-backed prototype in Python with a few tests. It returns in Week 5 as a real FastAPI service if time allows."
    },
    interview: [
      "Design a URL shortener. How do you generate unique short IDs?",
      "When is binary search applicable beyond sorted arrays?",
      "Difference between a generator and a list comprehension?",
      "How does pytest fixture scope work, and when do you use mocks?"
    ],
    behavioural: [
      "Prepare a 'why are you leaving TCS?' answer: positive, specific, forward-looking (2 sentences)."
    ],
    links: [
      ["System Design Primer", "https://github.com/donnemartin/system-design-primer"],
      ["Hello Interview: system design in a hurry", "https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction"],
      ["NeetCode roadmap", "https://neetcode.io/roadmap"],
      ["Awesome Low Level Design", "https://github.com/ashishps1/awesome-low-level-design"],
      ["ByteByteGo", "https://bytebytego.com/"]
    ]
  },

  m4: {
    focus: "Pick one certification and one open-source target so they have time to compound.",
    learn: [
      "Which certification pays off: AWS Cloud Practitioner (quick win) vs Developer Associate (stronger signal)",
      "How to find a beginner-friendly open-source project (good first issues)",
      "Reading a project's CONTRIBUTING file and issue tracker",
      "How to write a useful pull request"
    ],
    how: [
      "20 minutes on certification planning, 20 on open-source scouting, spread through the week.",
      "Choose by fit with your stack (Python, FastAPI, Postgres).",
      "Make a small, realistic plan; the exam date comes later."
    ],
    do: [
      "Pick the AWS certification and read its exam guide; list the domains",
      "Create an AWS free-tier account and set a billing alarm",
      "Shortlist 3 Python projects with 'good first issue' labels; read their CONTRIBUTING files",
      "Fork one repo and run its tests locally",
      "Post your first short LinkedIn note: what you are learning this quarter (3-4 lines)"
    ],
    links: [
      ["AWS Certified Cloud Practitioner", "https://aws.amazon.com/certification/certified-cloud-practitioner/"],
      ["AWS Certified Developer - Associate", "https://aws.amazon.com/certification/certified-developer-associate/"],
      ["AWS Skill Builder", "https://explore.skillbuilder.aws/learn"],
      ["First Contributions guide", "https://github.com/firstcontributions/first-contributions"],
      ["Good First Issue finder", "https://goodfirstissue.dev/"]
    ]
  },

  review: ["I can explain what a window function does and write a running total from memory"]
});
