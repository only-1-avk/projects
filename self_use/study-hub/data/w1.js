/* Week 1: 7 Dec - 13 Dec 2026. Reset: Python, Git, coding practice. */
var B = HUB.B;
HUB.W(1, {
  title: "Reset: Python, Git and daily coding",
  theme: "Type Python every day, use Git for everything, and finish the week with a small project online.",
  outcomes: [
    "Write small Python programs without looking anything up",
    "Use Git daily: init, add, commit, branch, merge, push, pull, resolve a conflict",
    "Set up a clean project folder and a GitHub repo for each project",
    "Finish 42 practice programs (see Programs)",
    "Publish a first page on GitHub Pages"
  ],
  deliverable: "GitHub repo study-lab with programs 1-42, a todo-cli project with tests, a README, daily commits, and a live GitHub Pages page.",
  proof: ["7 days of commits", "Programs 1-42 ticked", "todo-cli runs and has a README", "GitHub Pages link opens"]
}, [
  ["Set up and first programs",
    B("Install, set up and write first programs", [
      "Install Python 3.12 or newer, VS Code and Git; check with python --version and git --version",
      "Make the folder ~/dev/study-lab, create a venv inside it and activate it",
      "Read Python Tutorial section 3 (numbers and text); type every example and change it",
      "Write programs 1 to 5 from the Programs page"
    ], ["pytut", "vscode", "gitdl", "pytutor"]),
    B("Browser practice", [
      "Open Python Tutor and step through program 1, watching how variables change",
      "HackerRank Python: first five Introduction challenges"
    ], ["pytutor", "hrpy"]),
    B("First Git repo", [
      "git config for name and email; create a GitHub account and add an SSH key",
      "In study-lab: git init, add README.md, first commit, push to a new GitHub repo",
      "Learn status, add, commit, log by using them after each program"
    ], ["progit", "ghdocs", "ghcli"]),
    B("Notes and evidence", [
      "Create errors.md in the repo and log every error you hit today with its fix",
      "Update your GitHub profile photo, bio and pinned repo",
      "Make 1 commit with today's notes"
    ], ["ghreadme"])],
  ["Strings, decisions and loops",
    B("Strings, if and loops", [
      "Read Tutorial sections 3.1.2 and 4.1 to 4.6",
      "Write programs 6 to 12; close the tutorial first, peek only after 25 minutes",
      "Use f-strings in every output line"
    ], ["pytut", "pytutor"]),
    B("Browser practice", [
      "HackerRank: Conditional Statements and Loops challenges",
      "Codewars: two 8 kyu Python katas"
    ], ["hrpy", "codewars"]),
    B("Git habits", [
      "Write a .gitignore (__pycache__, .venv, .env)",
      "Use git diff before every commit and git log --oneline after",
      "Undo a change with git restore; write good commit messages (one line, present tense)",
      "Make at least 5 small commits today"
    ], ["gitdocs", "convcommit"]),
    B("Notes and flashcards", [
      "Add 10 Anki cards: syntax you forgot today",
      "Rewrite your LinkedIn headline (backend engineer moving to Python, FastAPI and Postgres)",
      "Commit errors.md"
    ], ["anki"])],
  ["Functions and modules",
    B("Functions and modules", [
      "Read Tutorial sections 4.7 to 4.9 and chapter 6",
      "Write programs 13 to 19; split programs 13 and 14 into their own module files",
      "Practise defaults, keyword arguments, *args and **kwargs once each"
    ], ["pytut", "pep8"]),
    B("Browser practice", [
      "HackerRank: Functions challenges",
      "Python Tutor: step through program 9 (recursion) and watch the call stack"
    ], ["hrpy", "pytutor"]),
    B("Branches and project layout", [
      "Create the layout: src/, tests/, README.md, requirements.txt, .gitignore",
      "git switch -c feature/utils, make a change, merge into main, delete the branch",
      "Run git branch -a and git log --graph --oneline"
    ], ["lgb", "progit"]),
    B("Notes and revision", [
      "Redo program 13 from memory",
      "Add today's errors to errors.md",
      "Commit and push"
    ], [])],
  ["Lists, dicts, sets, comprehensions",
    B("Data structures", [
      "Read Tutorial chapter 5 completely",
      "Write programs 20 to 27",
      "Write each of programs 20, 24 and 25 twice: once with a loop, once with a comprehension"
    ], ["pytut", "pytime"]),
    B("Browser practice", [
      "HackerRank: Lists, Sets and Dictionaries challenges",
      "Codewars: two 7 kyu katas"
    ], ["hrpy", "codewars"]),
    B("GitHub remote work", [
      "Compare HTTPS and SSH remotes with git remote -v",
      "Clone your repo to a second folder, change a file there, push, then git pull in the first folder",
      "Open a pull request from a branch into main on your own repo and merge it on GitHub"
    ], ["ghdocs", "ghskills"]),
    B("Notes and flashcards", [
      "Write a one-page summary: list vs tuple vs set vs dict",
      "Add 10 Anki cards",
      "Commit"
    ], ["anki"])],
  ["Files, JSON and errors",
    B("Files, JSON and exceptions", [
      "Read Tutorial chapters 7 and 8",
      "Write programs 28 to 34",
      "Always use with open(...) and encoding='utf-8'"
    ], ["pytut", "pylib"]),
    B("Browser practice", [
      "Exercism Python: two exercises on dictionaries or exceptions",
      "Read the docs for the json and csv modules"
    ], ["exercism", "pylib"]),
    B("Conflicts, stash, undo", [
      "Create a merge conflict on purpose (edit the same line on two branches) and resolve it",
      "Practise git stash, git reset --soft, git revert and git tag v0.1",
      "Finish the Learn Git Branching main levels you have not done"
    ], ["lgb", "progit"]),
    B("Weekly check", [
      "Redo three programs from memory in a blank file",
      "Count how many programs you finished; write the gaps in errors.md",
      "Commit and push"
    ], [])],
  ["OOP and todo-cli",
    B("Classes and objects", [
      "Read Tutorial chapter 9 and Master Notes section 8",
      "Write programs 35 to 38",
      "Explain self, __init__, class vs instance variables aloud, without notes"
    ], ["pytut", "realpy"]),
    B("Practice", [
      "Codewars: three 7 kyu katas",
      "Redo programs 27 and 35 in a fresh file"
    ], ["codewars"]),
    B("Build: todo-cli", [
      "New repo todo-cli with src/todo.py, tests/, README.md",
      "Add, list, done and delete commands using argparse and a JSON file",
      "Handle a missing file and bad input with clear messages"
    ], ["pylib", "pep8"]),
    B("Review", [
      "Git: tidy history, add a README with usage examples",
      "Tag v0.1.0 and push the tag",
      "Write what you would improve in errors.md"
    ], ["convcommit", "semver"])],
  ["Advanced Python and first deploy",
    B("Iterators, generators, decorators, context managers", [
      "Read Master Notes sections 9 to 11",
      "Write programs 39 to 42",
      "Explain what a decorator does in two sentences, aloud"
    ], ["realpy", "pytutor"]),
    B("Deploy 1: GitHub Pages", [
      "Make docs/index.html or index.html: your name, skills and links to your repos",
      "Push, turn on GitHub Pages in repo settings, open the live link",
      "Add the link to your LinkedIn and GitHub profile"
    ], ["ghpages", "ghdocs"]),
    B("Tests and polish", [
      "Install pytest; write 5 tests for todo-cli",
      "Add requirements.txt and run python -m pytest",
      "Fix every failing test"
    ], ["pytest"]),
    B("Week review and Week 2 plan", [
      "Tick what you finished in the app; count programs and commits",
      "Read the Week 2 outline (SQL, DBMS, networking, OS, Docker)",
      "Export your progress backup from Settings"
    ], [])]
]);
