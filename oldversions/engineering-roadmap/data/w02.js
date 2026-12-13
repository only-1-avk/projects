RM.weeks.push({
  n: 2,
  title: "Python structure: OOP, files, modules",
  theme: "Learn to organise code: collections, classes, errors, files and projects.",
  objectives: [
    "Use dicts, sets, lists and tuples confidently and pick the right one",
    "Design 3-4 small classes that work together (OOP and SOLID basics)",
    "Read and write files and JSON; handle errors without crashing",
    "Split a program into modules and run it on a fresh virtual environment",
    "Write SQL with aggregates, subqueries and constraints; create tables properly"
  ],
  deliverable: "A 'Bank CLI' app in payledger-lab: modules, classes (Account, Customer, Transaction), JSON storage, error handling and a README. 10 more practice problems solved.",

  m1: {
    focus: "Turn loose scripts into organised, reusable Python programs.",
    learn: [
      "Dict, set, list and tuple in depth: when to use each, common methods, iteration patterns",
      "Strings and slicing; formatting; sorting with key functions",
      "Files, pathlib, JSON and CSV; context managers (with)",
      "Errors and exceptions: try, except, finally, raising, custom exceptions",
      "Classes: __init__, methods, inheritance, composition, __str__, __eq__; SOLID in plain words",
      "Modules, packages, imports, requirements.txt; PEP 8 style",
      "CS fundamentals: processes vs threads, memory (stack and heap), what a system call is"
    ],
    how: [
      "Mon-Tue: collections and files. Wed: errors. Thu-Fri: classes and modules.",
      "For each concept: read, type 3 examples, then explain it aloud in plain words.",
      "Rebuild the BankAccount class three times on three different days.",
      "Run every project in a fresh venv to practise setup."
    ],
    do: [
      "Word counter: read a text file, count words with a dict, print the top 10",
      "Contact book saved to JSON with add, search, delete",
      "Add try/except around file and input errors; create one custom exception",
      "BankAccount class with deposit, withdraw, balance and a statement; then SavingsAccount via inheritance",
      "Split the Bank CLI into 3 modules (models, storage, cli) with a requirements.txt",
      "Run flake-style checks: follow PEP 8 and format with ruff format"
    ],
    links: [
      ["Python Tutorial: data structures", "https://docs.python.org/3/tutorial/datastructures.html"],
      ["Python Tutorial: classes", "https://docs.python.org/3/tutorial/classes.html"],
      ["Real Python: OOP in Python", "https://realpython.com/python3-object-oriented-programming/"],
      ["Automate the Boring Stuff (files, errors)", "https://automatetheboringstuff.com/"],
      ["PEP 8 style guide", "https://peps.python.org/pep-0008/"]
    ]
  },

  m2: {
    focus: "Go beyond simple queries: aggregates, subqueries, and creating tables the right way.",
    learn: [
      "Aggregates with GROUP BY and HAVING; COUNT(DISTINCT); conditional aggregation with CASE",
      "Subqueries: in WHERE, in FROM, correlated; EXISTS vs IN",
      "DDL: CREATE TABLE, primary and foreign keys, NOT NULL, UNIQUE, CHECK, defaults",
      "INSERT, UPDATE, DELETE, and RETURNING",
      "Oracle bridge: sequences vs identity, MERGE vs INSERT ON CONFLICT, NVL vs COALESCE"
    ],
    how: [
      "30 minutes a day on exercises, then 15 minutes extending your bank database.",
      "Write the Oracle version of a query in your notes first, then the Postgres one.",
      "Break a constraint on purpose and read the error message."
    ],
    do: [
      "PG Exercises: Aggregates and Updates sections",
      "Add constraints to the bank database (keys, CHECK balance >= 0, UNIQUE email)",
      "Write 8 queries using subqueries or EXISTS",
      "Use INSERT ... ON CONFLICT and RETURNING once each",
      "Port one PL/SQL procedure you know into a plain SQL query or a PL/pgSQL function"
    ],
    links: [
      ["PG Exercises", "https://pgexercises.com/"],
      ["PostgreSQL: constraints", "https://www.postgresql.org/docs/current/ddl-constraints.html"],
      ["PostgreSQL: INSERT (ON CONFLICT)", "https://www.postgresql.org/docs/current/sql-insert.html"],
      ["PL/pgSQL documentation", "https://www.postgresql.org/docs/current/plpgsql.html"],
      ["SQLZoo", "https://sqlzoo.net/"]
    ]
  },

  m3: {
    focus: "Two pointers and sliding window, plus your first low-level design: OOP and SOLID.",
    learn: [
      "Two pointers: sorted arrays, palindromes, pair sums",
      "Sliding window: fixed and variable windows",
      "Low-level design basics: classes, responsibilities, relationships, UML-lite sketches",
      "SOLID with real examples (payment methods, notifiers)",
      "Writing readable code: names, small functions, no deep nesting"
    ],
    how: [
      "DSA 8:00-8:45 PM daily: new problem, then redo yesterday's.",
      "Design hour: sketch classes on paper first, then code them.",
      "Explain each solution in one minute out loud; record yourself once this week."
    ],
    do: [
      "Solve 10 problems: Valid Palindrome, Two Sum II, 3Sum, Container With Most Water, Best Time to Buy Stock, Longest Substring Without Repeating, Minimum Window Substring, Longest Repeating Character Replacement, and two of your choice",
      "Design and code a Library Management mini-system using classes and SOLID",
      "Refactor the Bank CLI so each class has one job",
      "Write the Big-O of every solution"
    ],
    project: {
      name: "Bank CLI (continued)",
      text: "Polish it as the first real project: README with run instructions, sample output, and a short 'design decisions' note."
    },
    interview: [
      "Explain the Single Responsibility and Open/Closed principles with an example.",
      "Difference between composition and inheritance? When would you prefer each?",
      "How do you detect a cycle or find a pair that sums to a target in a sorted array?",
      "What is a context manager and why use 'with' for files?"
    ],
    behavioural: [
      "Prepare one story (STAR format: situation, task, action, result) about a production issue you handled at TCS."
    ],
    links: [
      ["NeetCode: two pointers and sliding window", "https://neetcode.io/roadmap"],
      ["Refactoring Guru: SOLID", "https://refactoring.guru/design-patterns"],
      ["Awesome Low Level Design", "https://github.com/ashishps1/awesome-low-level-design"],
      ["Tech Interview Handbook: behavioural", "https://www.techinterviewhandbook.org/behavioral-interview/"],
      ["LeetCode", "https://leetcode.com/"]
    ]
  },

  m4: {
    focus: "Tell a clear story about your TCS experience in modern terms, with numbers.",
    learn: [
      "Turning duties into impact: 'maintained batch jobs' becomes 'cut batch run from 4h to 40min'",
      "Resume bullets: action + what + result",
      "LinkedIn About section structure",
      "Choosing 3 achievements from PL/SQL, JSP and JBoss integration work"
    ],
    how: [
      "20 minutes a day. First list facts and numbers, then write bullets.",
      "Ask: what would break if I did not do this? That reveals the impact.",
      "Read the bullets aloud; cut any word that adds nothing."
    ],
    do: [
      "Write 8 impact bullets from your TCS work (use numbers: time, volume, errors, users)",
      "Rewrite your LinkedIn About (4-6 lines) using those bullets",
      "Update your resume skills to reflect what you can defend today",
      "Commit your Week 2 work to GitHub with a proper README",
      "Follow 15 engineers and 10 companies relevant to your targets"
    ],
    links: [
      ["Resume guide (Tech Interview Handbook)", "https://www.techinterviewhandbook.org/resume/"],
      ["STAR method for behavioural interviews", "https://www.techinterviewhandbook.org/behavioral-interview/"],
      ["Conventional Commits", "https://www.conventionalcommits.org/en/v1.0.0/"],
      ["GitHub: about READMEs", "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes"]
    ]
  },

  review: ["I can design 3 cooperating classes and explain why each exists"]
});
