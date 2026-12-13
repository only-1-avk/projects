/* Git, command line and tools reference. */
HUB.tools = {
  gitGroups: [
    { name: "Set up once", items: [
      ["git config --global user.name \"Your Name\"", "Name on your commits"],
      ["git config --global user.email \"you@example.com\"", "Email on your commits"],
      ["git config --global init.defaultBranch main", "New repos start on main"],
      ["git config --global pull.rebase false", "Merge when pulling (simple and predictable)"],
      ["ssh-keygen -t ed25519 -C \"you@example.com\"", "Make an SSH key; add the .pub file in GitHub settings"],
      ["ssh -T git@github.com", "Test the SSH connection"]
    ]},
    { name: "Start a repo", items: [
      ["git init", "Make the current folder a repo"],
      ["git clone <url>", "Copy a repo from GitHub"],
      ["git status", "What changed; run it all the time"],
      ["git add file.py", "Stage one file"],
      ["git add -p", "Stage piece by piece and review each change"],
      ["git commit -m \"Add transfer endpoint\"", "Save a snapshot with a message"],
      ["git commit --amend", "Fix the last commit (only before you push)"]
    ]},
    { name: "Look around", items: [
      ["git diff", "Unstaged changes"],
      ["git diff --staged", "What the next commit will contain"],
      ["git log --oneline --graph --all", "Compact history with branches"],
      ["git show <commit>", "One commit in detail"],
      ["git blame file.py", "Who changed each line"],
      ["git grep \"text\"", "Search tracked files"]
    ]},
    { name: "Branches", items: [
      ["git switch -c feature/auth", "Create and move to a branch"],
      ["git switch main", "Go back to main"],
      ["git branch -a", "List all branches"],
      ["git merge feature/auth", "Merge a branch into the current one"],
      ["git rebase main", "Replay your branch on top of main (before sharing)"],
      ["git branch -d feature/auth", "Delete a merged branch"]
    ]},
    { name: "Remotes", items: [
      ["git remote -v", "Show remote URLs"],
      ["git remote add origin git@github.com:you/repo.git", "Connect a remote"],
      ["git push -u origin main", "First push, then just git push"],
      ["git pull", "Fetch and merge"],
      ["git fetch", "Download without merging"],
      ["git push origin --delete feature/auth", "Delete a remote branch"]
    ]},
    { name: "Undo", items: [
      ["git restore file.py", "Throw away unstaged changes in a file"],
      ["git restore --staged file.py", "Unstage a file"],
      ["git revert <commit>", "New commit that undoes an old one (safe for shared history)"],
      ["git reset --soft HEAD~1", "Undo the last commit, keep changes staged"],
      ["git reset --hard <commit>", "Move back and delete changes (dangerous)"],
      ["git reflog", "Find lost commits"],
      ["git clean -fd", "Delete untracked files (check with -n first)"]
    ]},
    { name: "Stash, tags, conflicts", items: [
      ["git stash push -m \"wip\"", "Put changes aside"],
      ["git stash list / pop", "See and restore stashes"],
      ["git tag -a v0.1.0 -m \"First release\"", "Mark a release"],
      ["git push --tags", "Push tags"],
      ["git merge --abort", "Cancel a merge with conflicts"],
      ["Edit the <<<<<<< ======= >>>>>>> parts, then git add and git commit", "Resolve a conflict"]
    ]},
    { name: "GitHub CLI", items: [
      ["gh auth login", "Sign in"],
      ["gh repo create my-repo --public --source=. --push", "Create a repo from the current folder and push"],
      ["gh pr create --fill", "Open a pull request"],
      ["gh pr merge --squash", "Merge a pull request"],
      ["gh run list", "See CI runs"]
    ]}
  ],
  gitFlow: [
    ["Make the folder", "mkdir -p ~/dev/payledger && cd ~/dev/payledger"],
    ["Create the structure", "mkdir app tests docs && touch README.md .gitignore requirements.txt"],
    ["Create a virtual environment", "python -m venv .venv && source .venv/bin/activate    (Windows: .venv\\Scripts\\activate)"],
    ["Write .gitignore first", ".venv/  __pycache__/  .env  *.pyc  .pytest_cache/  .coverage"],
    ["Start Git", "git init && git add . && git commit -m \"Initial project layout\""],
    ["Create the GitHub repo", "gh repo create payledger --public --source=. --push    (or create it on github.com and add the remote)"],
    ["Work in branches", "git switch -c feature/accounts, commit often, git push -u origin feature/accounts"],
    ["Open a pull request", "gh pr create --fill, read your own diff, merge when CI is green"],
    ["Tag a release", "git tag -a v0.1.0 -m \"First release\" && git push --tags"],
    ["Deploy a static page", "Repo Settings, Pages, choose branch and folder. Your site appears at https://<user>.github.io/<repo>/"],
    ["Deploy a service", "Build a Docker image in GitHub Actions, push to a registry, and run it on a server or managed service. See Week 6."]
  ],
  projectTree: "payledger/\n  app/\n    main.py            # creates the FastAPI app\n    config.py          # settings from environment variables\n    db.py              # engine and session\n    models.py          # SQLAlchemy tables\n    schemas.py         # Pydantic request and response models\n    routers/           # one file per area: accounts.py, transfers.py\n    services/          # business rules, no HTTP code\n  tests/\n  migrations/          # Alembic\n  docs/                # design notes and diagrams\n  .github/workflows/ci.yml\n  Dockerfile\n  docker-compose.yml\n  pyproject.toml       # or requirements.txt\n  .env.example         # names of variables, never real secrets\n  .gitignore\n  README.md",
  readmeTemplate: "# Project name\nOne sentence: what it does and for whom.\n\n## Run it\n    docker compose up --build\n    curl http://localhost:8000/health\n\n## Architecture\nDiagram (Mermaid or image) and 3 to 5 lines of explanation.\n\n## API examples\nCurl commands and responses.\n\n## Tests\n    pytest --cov\n\n## Design choices\nWhy this database, why this queue, what you would change at 10x scale.\n\n## Roadmap and limits",
  commitStyle: [
    ["feat: add transfer endpoint", "A new feature"],
    ["fix: reject negative amounts", "A bug fix"],
    ["docs: explain deploy steps", "Docs only"],
    ["test: cover overdraft case", "Tests only"],
    ["refactor: move rules to services", "Change code, same behaviour"],
    ["chore: bump dependencies", "Housekeeping"]
  ],
  cmdGroups: [
    { name: "Move around", items: [
      ["Where am I", "pwd", "Get-Location (or cd)"],
      ["List files", "ls -la", "dir or Get-ChildItem"],
      ["Change folder", "cd folder, cd .., cd ~", "cd folder, cd .., cd ~"],
      ["Make a folder", "mkdir -p a/b/c", "mkdir a\\b\\c"],
      ["Clear the screen", "clear", "cls"]
    ]},
    { name: "Files", items: [
      ["Create an empty file", "touch f.txt", "ni f.txt (New-Item)"],
      ["Copy", "cp a b, cp -r dir1 dir2", "copy a b, cp -r dir1 dir2"],
      ["Move or rename", "mv a b", "move a b"],
      ["Delete a file", "rm f.txt", "del f.txt"],
      ["Delete a folder", "rm -r dir", "rmdir /s dir (or rm -r dir)"],
      ["Show a file", "cat f.txt", "type f.txt (or cat f.txt)"],
      ["Show start or end", "head -n 20 f, tail -n 20 f, tail -f log", "Get-Content f -TotalCount 20, Get-Content f -Tail 20, Get-Content f -Wait"],
      ["Find files", "find . -name \"*.py\"", "Get-ChildItem -Recurse -Filter *.py"],
      ["Disk space", "df -h, du -sh *", "Get-PSDrive"]
    ]},
    { name: "Text tools", items: [
      ["Search text", "grep -rn \"ERROR\" .", "Select-String -Path *.log -Pattern ERROR"],
      ["Count lines or words", "wc -l f", "(Get-Content f).Count"],
      ["Sort and unique", "sort f | uniq -c | sort -nr", "Get-Content f | Group-Object | Sort-Object Count -Desc"],
      ["Cut columns", "cut -d, -f1,3 f.csv", "Import-Csv f.csv | Select col1,col3"],
      ["Replace text", "sed -i 's/old/new/g' f", "(Get-Content f) -replace 'old','new' | Set-Content f"],
      ["Pipe output", "cmd1 | cmd2", "cmd1 | cmd2"],
      ["Save output", "cmd > out.txt, cmd >> out.txt", "cmd > out.txt, cmd >> out.txt"]
    ]},
    { name: "Processes and system", items: [
      ["List processes", "ps aux, top, htop", "Get-Process, tasklist"],
      ["Stop a process", "kill PID, kill -9 PID", "Stop-Process -Id PID, taskkill /PID PID /F"],
      ["Who uses a port", "lsof -i :8000, ss -ltnp", "netstat -ano | findstr :8000"],
      ["Environment variable", "export KEY=value, echo $KEY", "$env:KEY = \"value\", echo $env:KEY"],
      ["Find a program", "which python", "where python, Get-Command python"],
      ["Run in the background", "cmd &, nohup cmd &", "Start-Job { cmd }"]
    ]},
    { name: "Network", items: [
      ["Test reachability", "ping example.com", "ping example.com"],
      ["DNS lookup", "dig example.com, nslookup example.com", "nslookup example.com, Resolve-DnsName example.com"],
      ["Route path", "traceroute example.com", "tracert example.com"],
      ["HTTP request", "curl -i https://example.com", "curl.exe -i https://example.com"],
      ["Open ports", "ss -tulpn", "netstat -an"]
    ]},
    { name: "Permissions and SSH", items: [
      ["Make a script runnable", "chmod +x run.sh", "n/a (use .ps1 and execution policy)"],
      ["Change owner", "chown user:group f", "icacls f"],
      ["Connect to a server", "ssh user@host", "ssh user@host"],
      ["Copy to a server", "scp f user@host:/path", "scp f user@host:/path"],
      ["Run as admin", "sudo cmd", "Run PowerShell as Administrator"]
    ]}
  ],
  shellScript: "#!/usr/bin/env bash\nset -euo pipefail                 # stop on errors and unset variables\n\nLOG=${1:-app.log}                # first argument, default app.log\n[ -f \"$LOG\" ] || { echo \"no such file: $LOG\" >&2; exit 1; }\n\necho \"errors: $(grep -c ERROR \"$LOG\")\"\nfor level in INFO WARN ERROR; do\n  echo \"$level: $(grep -c \"$level\" \"$LOG\")\"\ndone",
  dockerGroups: [
    { name: "Images and containers", items: [
      ["docker build -t myapp:1.0 .", "Build an image from the Dockerfile"],
      ["docker run -d --name web -p 8000:8000 myapp:1.0", "Run in the background and publish a port"],
      ["docker ps -a", "List containers"],
      ["docker logs -f web", "Follow logs"],
      ["docker exec -it web sh", "Open a shell inside"],
      ["docker stop web && docker rm web", "Stop and remove"],
      ["docker images, docker rmi myapp:1.0", "List and remove images"],
      ["docker system prune", "Clean unused data (read the prompt)"]
    ]},
    { name: "Compose", items: [
      ["docker compose up -d --build", "Start every service"],
      ["docker compose ps", "Status"],
      ["docker compose logs -f api", "Logs of one service"],
      ["docker compose exec db psql -U postgres", "Run psql inside the db service"],
      ["docker compose down -v", "Stop and remove containers and volumes"]
    ]},
    { name: "Postgres in Docker", items: [
      ["docker run -d --name pg -e POSTGRES_PASSWORD=dev -p 5432:5432 -v pgdata:/var/lib/postgresql/data postgres:16", "Start Postgres with a volume so data survives restarts"],
      ["docker exec -it pg psql -U postgres", "Open psql"],
      ["docker exec -i pg psql -U postgres -d study < schema.sql", "Run a SQL file"]
    ]}
  ],
  dockerfile: "FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nRUN useradd -m appuser\nUSER appuser\nEXPOSE 8000\nCMD [\"uvicorn\", \"app.main:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8000\"]",
  psql: [
    ["\\l", "List databases"], ["\\c dbname", "Connect to a database"], ["\\dt", "List tables"], ["\\d table", "Describe a table"],
    ["\\di", "List indexes"], ["\\x", "Toggle expanded output"], ["\\timing", "Show query time"], ["\\i file.sql", "Run a SQL file"],
    ["\\copy t FROM 'f.csv' CSV HEADER", "Load a CSV from your machine"], ["EXPLAIN ANALYZE select ...;", "See the real query plan and timings"], ["\\q", "Quit"]
  ],
  pythonTools: [
    ["python -m venv .venv", "Create a virtual environment"],
    ["source .venv/bin/activate", "Activate it (Windows: .venv\\Scripts\\activate)"],
    ["python -m pip install -r requirements.txt", "Install dependencies"],
    ["python -m pip freeze > requirements.txt", "Save exact versions"],
    ["python -m pytest -q --cov", "Run tests with coverage"],
    ["ruff check . && ruff format .", "Lint and format"],
    ["mypy app", "Type check"],
    ["uvicorn app.main:app --reload", "Run FastAPI in development"],
    ["alembic revision --autogenerate -m \"add accounts\"", "Create a migration"],
    ["alembic upgrade head", "Apply migrations"],
    ["python -m timeit \"sum(range(1000))\"", "Time a snippet"],
    ["python -m http.server 8080", "Serve the current folder over HTTP"]
  ],
  curl: [
    ["curl -i https://api.example.com/health", "Show headers and body"],
    ["curl -X POST url -H \"Content-Type: application/json\" -d '{\"amount\": 100}'", "POST JSON"],
    ["curl -H \"Authorization: Bearer $TOKEN\" url", "Send a token"],
    ["curl -H \"Idempotency-Key: abc-123\" -X POST url -d '{}'", "Send an idempotency key"],
    ["curl -s url | jq '.items[0]'", "Pretty-print and pick a field"],
    ["curl -w \"%{time_total}\\n\" -o /dev/null -s url", "Measure response time"]
  ],
  vscode: [
    ["Ctrl+P", "Open a file by name"], ["Ctrl+Shift+P", "Command palette"], ["Ctrl+`", "Toggle terminal"],
    ["Ctrl+Shift+F", "Search across files"], ["F12 / Shift+F12", "Go to definition / find references"], ["F2", "Rename symbol"],
    ["Alt+Up / Alt+Down", "Move line"], ["Ctrl+D", "Select next match"], ["Ctrl+/", "Comment line"], ["Ctrl+Shift+K", "Delete line"]
  ],
  deployChecklist: [
    "Tests pass in CI",
    "Secrets come from the environment, not the repo",
    "Database migrations run automatically or in a clear step",
    "Health endpoint exists and is used by the platform",
    "Logs go to stdout in a structured format",
    "HTTPS is on; only needed ports are open",
    "You can roll back to the previous image tag",
    "Monitoring and an alert exist",
    "You know what it costs per month and how to switch it off"
  ],
  toolList: [
    ["Editor and shell", ["vscode", "wsl", "ghcli", "explainsh", "tldr"]],
    ["Python workflow", ["uv", "ruff", "mypy", "precommit", "pytest"]],
    ["Database", ["dbeaver", "pgadmin", "dbfiddle", "pgdocs"]],
    ["APIs", ["postman", "bruno", "httpie", "jq", "jwtio"]],
    ["Containers and cloud", ["dockerdl", "pwd", "killercoda", "awsdocs"]],
    ["Diagrams and notes", ["excalidraw", "drawio", "mermaid", "obsidian", "anki"]],
    ["Hosting to try (check current free limits)", ["render", "flyio", "neon", "supabase", "upstash"]],
    ["Load, errors, metrics", ["locust", "sentry", "prom", "grafana"]]
  ]
};
