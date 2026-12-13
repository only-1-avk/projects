RM.weeks.push({
  n: 1,
  title: "Restart: Python, SQL, Git",
  theme: "Get your hands typing again and set up the tools you will use every day.",
  objectives: [
    "Write small Python programs (variables, decisions, loops, functions) without looking anything up",
    "Set up a working environment: VS Code, Python venv, Git, GitHub, Docker, Postgres",
    "Run basic SQL (select, filter, join, group by) in Postgres",
    "Solve 8 easy array and hashing problems using a fixed 5-step method",
    "Refresh your GitHub profile and LinkedIn headline"
  ],
  deliverable: "GitHub repo 'payledger-lab' containing a terminal to-do app in Python, a README, daily commits, a Postgres container with a sample bank database, and 8 solved practice problems.",

  m1: {
    focus: "Rebuild Python basics by typing, not reading.",
    learn: [
      "Setup: VS Code, Python 3.12+, venv, pip, running scripts, reading error messages",
      "Python basics: variables, numbers, strings, f-strings, input and output",
      "Decisions and loops: if/elif/else, for, while, range, break, continue",
      "Functions: parameters, return values, default arguments, scope",
      "Lists, tuples and basic dict use",
      "CS fundamentals: how a program runs (source to bytecode to process), files, the terminal, 15 Linux commands"
    ],
    how: [
      "Each weekday: 20 minutes reading the tutorial section, then type every example and change it to see what breaks.",
      "Close the tutorial and solve the day's exercise from a blank file. Peek only after 25 minutes.",
      "Keep an error log: each error, why it happened, the fix.",
      "Friday: rebuild Monday's exercise from memory and compare."
    ],
    do: [
      "Install Python, VS Code and Git; create a venv and run a hello-world script",
      "Python Tutorial sections 3-4 with every example typed",
      "Write: temperature converter, grade calculator, number-guessing game, multiplication table",
      "Write 5 small functions and call them from main() guarded by if __name__ == '__main__'",
      "Build the terminal to-do app v1 (add, list, remove) using a list of dicts",
      "Use only the terminal for file work for two days (ls, cd, cat, grep, mkdir, rm, chmod)"
    ],
    links: [
      ["Python Tutorial (official)", "https://docs.python.org/3/tutorial/"],
      ["CS50P - Python course", "https://cs50.harvard.edu/python/"],
      ["Python Tutor - watch your code run", "https://pythontutor.com/"],
      ["Exercism Python track", "https://exercism.org/tracks/python"],
      ["The Missing Semester (shell and tools)", "https://missing.csail.mit.edu/"]
    ]
  },

  m2: {
    focus: "Make SQL feel familiar again, now in Postgres.",
    learn: [
      "Run Postgres locally with Docker and connect with psql",
      "SELECT, WHERE, ORDER BY, LIMIT, DISTINCT",
      "JOINs: inner, left, right and when to use each",
      "GROUP BY, HAVING, COUNT, SUM, AVG",
      "Postgres vs Oracle: data types (text, numeric, timestamptz), identity columns, no DUAL, LIMIT vs ROWNUM, ILIKE"
    ],
    how: [
      "30 minutes a day on practice sites, not videos.",
      "Write each query yourself first, then compare with the answer.",
      "Keep a two-column note 'Oracle way / Postgres way' and add to it daily."
    ],
    do: [
      "Start Postgres 16 with Docker and connect using psql",
      "Finish SQLBolt lessons 1-12",
      "PG Exercises: Basic and Joins sections",
      "Create a 'bank' database (customers, accounts, transactions) with about 30 sample rows",
      "Write 10 queries on it: total per customer, last 5 transactions, accounts with no activity"
    ],
    links: [
      ["SQLBolt", "https://sqlbolt.com/"],
      ["PG Exercises", "https://pgexercises.com/"],
      ["PostgreSQL official tutorial", "https://www.postgresql.org/docs/current/tutorial.html"],
      ["Postgres Docker image", "https://hub.docker.com/_/postgres"],
      ["PostgreSQL data types", "https://www.postgresql.org/docs/current/datatype.html"]
    ]
  },

  m3: {
    focus: "Learn the problem-solving method and the first pattern: arrays and hashing.",
    learn: [
      "The 5-step method: restate, examples, brute force, improve, code and test",
      "Big-O in plain words: loops, nested loops, hash lookups",
      "Arrays and hashing: frequency counts, seen-before sets, grouping",
      "How the web works: client, server, HTTP request and response, DNS, status codes",
      "Debugging habit: print, then debugger, then read the traceback from the bottom"
    ],
    how: [
      "8:00-8:45 PM daily: one new problem using the 5 steps, written in a notebook before coding.",
      "Next day: redo yesterday's problem from scratch in 15 minutes.",
      "8:45-10:00 PM: three evenings on repo and exercises, two on reading and design basics.",
      "Say each solution out loud as if explaining to an interviewer."
    ],
    do: [
      "Solve 8 easy problems: Two Sum, Contains Duplicate, Valid Anagram, Group Anagrams, Top K Frequent, Longest Consecutive Sequence, Product of Array Except Self, Valid Sudoku",
      "Write the Big-O of each solution in a comment",
      "Create the GitHub repo payledger-lab with folders python-basics, sql, dsa and a README",
      "Draw on paper what happens from typing a URL to seeing the page (10 steps)",
      "Step through one of your programs with the VS Code debugger"
    ],
    project: {
      name: "payledger-lab repository",
      text: "The home for everything you build over 13 weeks. It starts as a lab and grows into the PayLedger payments backend in Week 4."
    },
    interview: [
      "What is the time complexity of looking up a key in a dict, and why?",
      "What happens when you type a URL into a browser and press Enter?",
      "Difference between a list, a tuple and a set?",
      "How do you approach a coding problem you have not seen before?"
    ],
    behavioural: [
      "Write and say a 60-second 'tell me about yourself': current role, strongest skills, what you are moving toward."
    ],
    links: [
      ["NeetCode roadmap", "https://neetcode.io/roadmap"],
      ["LeetCode", "https://leetcode.com/"],
      ["Big-O cheat sheet", "https://www.bigocheatsheet.com/"],
      ["MDN: an overview of HTTP", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview"],
      ["Tech Interview Handbook", "https://www.techinterviewhandbook.org/"]
    ]
  },

  m4: {
    focus: "Make your progress visible from day one: GitHub profile, LinkedIn headline, target list.",
    learn: [
      "What recruiters see on GitHub and LinkedIn in the first 10 seconds",
      "README structure: what it is, why, how to run it, screenshots",
      "Headline and About: role, stack, outcome",
      "Commit habit: small daily commits with clear messages"
    ],
    how: [
      "20 minutes a day, no more. The goal is consistency, not perfection.",
      "Draft in a notes file first, then paste into LinkedIn.",
      "Look at three engineers' profiles you admire and note what you would copy."
    ],
    do: [
      "Update your GitHub profile: photo, bio and a profile README",
      "Rewrite your LinkedIn headline, for example 'Backend Engineer | Python, PostgreSQL, FastAPI | Moving into distributed systems and AI'",
      "List 40 target companies (product, fintech, global capability centres) in a sheet",
      "Adopt a commit message style and use it all week",
      "Check your resume for ATS: one column, standard headings, no tables or images"
    ],
    links: [
      ["Pro Git book", "https://git-scm.com/book/en/v2"],
      ["Learn Git Branching", "https://learngitbranching.js.org/"],
      ["Conventional Commits", "https://www.conventionalcommits.org/en/v1.0.0/"],
      ["Resume guide (Tech Interview Handbook)", "https://www.techinterviewhandbook.org/resume/"],
      ["GitHub account and profile docs", "https://docs.github.com/en/account-and-profile"]
    ]
  },

  review: ["I can write a Python function with a loop and a condition without notes"]
});
