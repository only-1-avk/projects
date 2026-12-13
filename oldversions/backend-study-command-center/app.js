const start = new Date('2026-11-16T00:00:00');
const DAY = 86400000;
const storeKey = 'backend90-progress-v1';
const state = JSON.parse(localStorage.getItem(storeKey) || '{"selected":0,"tasks":{},"days":{}}');
const weeks = [
 ['Python from zero (part 1)','Python basics, collections, functions, Git and Bash.','To-do app works; 7 days of commits; 25 DSA basics done'],
 ['Python from zero (part 2)','Strings, files, JSON, errors, OOP, modules and virtual environments.','Bank CLI app runs; OOP explained from memory'],
 ['Python power tools and testing','Comprehensions, generators, decorators, typing, pytest and requests.','15 tests passing, checkpoint cleared, 1 design done'],
 ['SQL and PostgreSQL','Refresh SQL, learn Postgres, CTEs, indexes, transactions and SQLAlchemy.','Schema in Postgres; 2 tuned queries with timings'],
 ['FastAPI and APIs','FastAPI, Pydantic, REST design, Alembic and OpenAPI.','Swagger works; transfer endpoint is transactional'],
 ['Login, tests, Docker','OAuth2, JWT, test suite, ruff, Bandit, Docker and Compose.','PayLedger v1 tagged; tests pass'],
 ['Redis, Celery, async','Async Python, Redis caching, rate limiting and background jobs.','Cached endpoint faster with numbers recorded'],
 ['Messaging and reliability','Kafka, RabbitMQ, idempotency, retries and circuit breakers.','Duplicate-payment test passes'],
 ['CI/CD, AWS, monitoring','GitHub Actions, AWS, logging, metrics and dashboards.','Live URL; CI green; 10 applications sent'],
 ['Kubernetes and system design','Kubernetes, distributed systems, microservices and load balancing.','K8s demo done; 8 designs practised'],
 ['AI foundations and RAG','LLM APIs, prompts, RAG, pgvector and LangChain.','LedgerAssist answers 10 test questions'],
 ['Agents, evaluation, guardrails','LangGraph, evals, guardrails, gateways and deployment.','Agent live; eval scores in README'],
 ['Polish, mocks, offers','Revision, portfolio polish, mocks, resume and negotiation.','Portfolio ready; interviews booked']
];
const python = [
 ['Install, run, print, variables','Install Python and VS Code. Build a temperature converter.','Python Tutorial: Informal intro','https://docs.python.org/3/tutorial/introduction.html'],
 ['Numbers, strings, input','Build a tip calculator and a name formatter.','CS50P Lecture 0–1','https://cs50.harvard.edu/python/'],
 ['if / elif / else','Write a grade calculator and a leap-year checker.','Python Tutorial: if statements','https://docs.python.org/3/tutorial/controlflow.html#if-statements'],
 ['Loops: for, while, range','Build a number guessing game and times-table printer.','Python Tutor','https://pythontutor.com/'],
 ['Functions','Turn your earlier programs into reusable functions.','Python Tutorial: defining functions','https://docs.python.org/3/tutorial/controlflow.html#defining-functions'],
 ['Lists and tuples + weekend build','Build a terminal to-do list with add, remove and show.','Python Tutorial: lists','https://docs.python.org/3/tutorial/introduction.html#lists'],
 ['Dictionaries and sets + review','Build a word counter and contact book. Redo days 1–5.','Python Tutorial: dictionaries','https://docs.python.org/3/tutorial/datastructures.html#dictionaries'],
 ['String methods and slicing','Build a palindrome checker, vowel counter and password checker.','Real Python: strings','https://realpython.com/python-strings/'],
 ['Files and JSON','Save and load the to-do app from a JSON file.','Automate the Boring Stuff','https://automatetheboringstuff.com/'],
 ['Errors and exceptions','Add try/except to the to-do app and create a custom error.','Python Tutorial: errors','https://docs.python.org/3/tutorial/errors.html'],
 ['Classes and objects','Create BankAccount with deposit, withdraw and balance.','Real Python: OOP','https://realpython.com/python3-object-oriented-programming/'],
 ['Inheritance and dunder methods','Extend BankAccount and add __str__ and __eq__.','Python Tutorial: classes','https://docs.python.org/3/tutorial/classes.html'],
 ['Modules, venv, pip + weekend build','Build a Bank CLI with 3 modules, JSON storage and a venv.','Python Packaging: venv','https://packaging.python.org/en/latest/guides/installing-using-pip-and-virtual-environments/'],
 ['Review week 2','Redo days 8–12. Update Error Log. Solve 5 easy DSA problems.','Exercism Python','https://exercism.org/tracks/python'],
 ['Comprehensions and lambda','Rewrite 10 earlier loops as comprehensions.','Real Python: comprehensions','https://realpython.com/list-comprehension-python/'],
 ['Generators and iterators','Write a generator that reads a large file line by line.','Real Python: generators','https://realpython.com/introduction-to-python-generators/'],
 ['Decorators and context managers','Write @timer and @retry decorators plus a custom with block.','Real Python: decorators','https://realpython.com/primer-on-python-decorators/'],
 ['Type hints and dataclasses','Add types to Bank CLI and make a Transaction dataclass.','Python docs: dataclasses','https://docs.python.org/3/library/dataclasses.html'],
 ['pytest basics','Write 15 tests for Bank CLI, including a fixture.','pytest getting started','https://docs.pytest.org/en/stable/getting-started.html'],
 ['HTTP, requests, APIs + weekend build','Build a tested CLI that fetches and caches public API data.','Requests quickstart','https://requests.readthedocs.io/en/latest/user/quickstart/'],
 ['Python checkpoint','Solve 10 easy + 5 medium problems. Write and fix weak points.','Exercism Python','https://exercism.org/tracks/python']
];
const schedule = [
 ['06:00 — 09:00','Deep work','DSA (45m), quick digest (15m), then learning + focused implementation.','#42e8d1'],
 ['19:30 — 21:30','Build session','Turn today’s topic into working code. Push one meaningful commit.','#6c8cff'],
 ['23:00 — 00:00','Close the loop','Redo from memory, write your error log, set up tomorrow.','#ffbd70']
];
const $ = s => document.querySelector(s);
function save(){ localStorage.setItem(storeKey, JSON.stringify(state)); }
function dayDate(n){ return new Date(start.getTime() + n * DAY); }
function clampDay(n){ return Math.max(0,Math.min(90,n)); }
function currentOffset(){ return clampDay(Math.floor((new Date().setHours(0,0,0,0)-start)/DAY)); }
function key(n){return `d${n}`}
function taskSet(n){return state.tasks[key(n)] || []}
function isComplete(n){const t=taskSet(n);return state.days[key(n)] || (t.length===3)}
function formatDate(d){return new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric'}).format(d).toUpperCase()}
function taskData(n){
 const d=dayDate(n), w=Math.floor(n/7), py=python[n];
 const base=[['DSA, no exceptions','One new problem + one old problem. Stop at 25 minutes, take the hint, then redo it tomorrow.'],['Tech digest','Capture one news item, one new term, and one useful tool.']];
 if(py) base.push([py[0],py[1]]); else base.push([weeks[w][0],`${weeks[w][1]} Today: move one visible piece of the weekly proof forward.`]);
 return {d,w,py,base};
}
function render(){
 const n=state.selected, x=taskData(n), date=x.d, weekend=[0,6].includes(date.getDay());
 $('#dateLabel').textContent=`DAY ${String(n+1).padStart(2,'0')} · ${formatDate(date)}`;
 $('#dailyTitle').textContent= x.py ? x.py[0] : `Week ${x.w+1} · ${weeks[x.w][0]}`;
 $('#dailyFocus').textContent=weekend ? `Weekend expansion mode: protect the core ritual, then use your extra time to ship the weekly build. ${x.base[2][1]}` : x.base[2][1];
 $('#weekSummary').textContent=`Week ${x.w+1} — ${weeks[x.w][0]}. Your only job today: create evidence you can show.`;
 $('#activeWeekLabel').textContent=`WEEK ${x.w+1}`;
 $('#sourceLink').innerHTML=x.py ? `Source: <a href="${x.py[3]}" target="_blank" rel="noreferrer">${x.py[2]} ↗</a>` : `Weekly proof: ${weeks[x.w][2]}`;
 const chosen=taskSet(n); $('#taskList').innerHTML=x.base.map((t,i)=>`<label class="task ${chosen.includes(i)?'done':''}"><input type="checkbox" data-task="${i}" ${chosen.includes(i)?'checked':''}><span><span class="task-name">${t[0]}</span><span class="task-detail">${t[1]}</span></span></label>`).join('');
 $('#taskCount').textContent=`${chosen.length} / 3 missions`;
 $('#completeDay').textContent=isComplete(n)?'Day complete ✓':'Mark day complete'; $('#completeDay').classList.toggle('is-done',isComplete(n));
 $('#dateInput').value=date.toISOString().slice(0,10);
 renderStats(); renderRoadmap();
}
function renderStats(){
 const completed=Array.from({length:91},(_,i)=>isComplete(i)).filter(Boolean).length, pct=Math.round(completed/91*100);
 $('#doneDays').textContent=`${completed} / 91 days`;$('#overallProgress').textContent=`${pct}%`;$('#miniProgress').style.width=`${pct}%`;document.querySelector('.ring').style.setProperty('--progress',`${pct}%`);
 let streak=0; for(let i=Math.min(currentOffset(),90);i>=0&&isComplete(i);i--)streak++; $('#streakValue').textContent=streak;
}
function renderRoadmap(){const active=Math.floor(state.selected/7);$('#roadmapGrid').innerHTML=weeks.map((w,i)=>`<article class="week-card ${active===i?'active':''}" data-week="${i}"><small>WEEK ${i+1} · DAYS ${i*7+1}–${Math.min((i+1)*7,91)}</small><h3>${w[0]}</h3><p>${w[1]}</p><p class="proof">PROOF → ${w[2]}</p></article>`).join('')}
function renderSchedule(){$('#scheduleGrid').innerHTML=schedule.map(s=>`<article class="slot" style="--slot-color:${s[3]}"><div class="slot-time">${s[0]}</div><h3>${s[1]}</h3><p>${s[2]}</p></article>`).join('')}
$('#taskList').addEventListener('change',e=>{if(!e.target.matches('input'))return;const n=state.selected, i=+e.target.dataset.task, list=taskSet(n);state.tasks[key(n)]=e.target.checked?[...new Set([...list,i])]:list.filter(v=>v!==i);save();render()});
$('#completeDay').onclick=()=>{const n=state.selected;state.days[key(n)]=!isComplete(n);save();render()};
$('#datePicker').onclick=()=>$('#dateInput').showPicker?.();
$('#dateInput').onchange=e=>{state.selected=clampDay(Math.round((new Date(`${e.target.value}T00:00:00`)-start)/DAY));save();render()};
$('#jumpToday').onclick=()=>{state.selected=currentOffset();save();render();$('#today').scrollIntoView({behavior:'smooth'})};
$('#roadmapGrid').onclick=e=>{const card=e.target.closest('.week-card');if(card){state.selected=+card.dataset.week*7;save();render();$('#today').scrollIntoView({behavior:'smooth'})}};
$('#resetProgress').onclick=()=>{if(confirm('Clear all saved checklist progress?')){localStorage.removeItem(storeKey);location.reload()}};
let total=25*60, left=total, tick, running=false;
function drawTimer(){const m=String(Math.floor(left/60)).padStart(2,'0'),s=String(left%60).padStart(2,'0');$('#timer').textContent=`${m}:${s}`;$('#timerStatus').textContent=running?'FOCUS MODE · RUNNING':'POMODORO · READY'}
$('#timerToggle').onclick=()=>{running=!running;$('#timerToggle').textContent=running?'Pause':'Start';if(running){tick=setInterval(()=>{if(left>0){left--;drawTimer()}else{running=false;clearInterval(tick);$('#timerToggle').textContent='Start';$('#timerStatus').textContent='SESSION COMPLETE · TAKE 5';}},1000)}else clearInterval(tick);drawTimer()};
$('#timerReset').onclick=()=>{running=false;clearInterval(tick);left=total;$('#timerToggle').textContent='Start';drawTimer()};
document.querySelector('.preset-row').onclick=e=>{if(!e.target.dataset.minutes)return;total=left=+e.target.dataset.minutes*60;document.querySelectorAll('.preset-row button').forEach(b=>b.classList.toggle('active',b===e.target));$('#timerReset').click()};
renderSchedule(); state.selected=Number.isInteger(state.selected)?state.selected:currentOffset(); render(); drawTimer();
