/* Week 8: 25 Jan - 31 Jan 2027. Interview readiness, portfolio, applications. */
var B = HUB.B;
HUB.W(8, {
  title: "Interview readiness and portfolio",
  theme: "Close the gaps, record the demo, finish the certification, and keep applications moving.",
  outcomes: [
    "Solve 10 problems: dynamic programming, intervals, greedy",
    "Complete the 12th system design and two full mock interviews",
    "Finish at least one certification attempt",
    "Have a polished GitHub profile, two pinned projects, a resume and a 5-minute demo video",
    "Reach 30 applications and referrals in total",
    "Write a plan for the next 30 days"
  ],
  deliverable: "A portfolio ready to send: GitHub profile, PayLedger and LedgerAssist READMEs, a demo video, resume v3, LinkedIn updated, and a 30-day plan.",
  proof: ["Demo video recorded", "Resume reviewed by one person", "Two mocks done", "Tracker shows 30 applications or referrals"]
}, [
  ["Dynamic programming",
    B("DP basics", [
      "Learn the DP recipe: state, transition, base case, order, then optimise space",
      "Climbing Stairs, House Robber, Min Cost Climbing Stairs",
      "Write the recursive solution, then add memoisation, then make it a table"
    ], ["neetmap", "leetcode", "cpalgo", "visualgo"]),
    B("DSA: dynamic programming (web)", [
      "Coin Change, Longest Increasing Subsequence",
      "Decode Ways"
    ], ["leetcode", "neet150"]),
    B("Portfolio: GitHub profile", [
      "Pin PayLedger and LedgerAssist; write the profile README with 3 lines about you and links",
      "Archive old experiments or mark them as practice",
      "Check every README renders: diagrams, images and links"
    ], ["ghreadme", "ghdocs"]),
    B("Applications", [
      "Send 3 applications and follow up on 3 older ones",
      "Update the tracker"
    ], ["naukri", "linkedinjobs", "hirist"])],
  ["Intervals and greedy",
    B("Greedy and intervals", [
      "Greedy idea: take the best choice now when it is safe; learn how to argue it is safe",
      "Merge Intervals, Insert Interval, Non-overlapping Intervals",
      "Jump Game, Maximum Subarray"
    ], ["neetmap", "leetcode", "cpalgo"]),
    B("DSA: greedy (web)", [
      "Meeting Rooms, Gas Station",
      "Redo Merge Intervals from memory"
    ], ["leetcode", "neet150"]),
    B("Resume v3", [
      "One page; top: headline and 3 skills lines; bullets with numbers; links to GitHub and the live demo",
      "Ask one person to read it and mark anything unclear",
      "Export as PDF; keep the source file in Git"
    ], ["rxresume", "overleaf", "techhb"]),
    B("Revision", [
      "Update the tracker; send 2 referral follow-ups",
      "Commit"
    ], [])],
  ["System design 12 and mock practice",
    B("Review weak topics", [
      "Open your error log and solutions log; list the 5 weakest topics",
      "Spend the morning on the weakest 2: re-read, redo, explain aloud",
      "Add them to the Must-Memorize list"
    ], ["techhb"]),
    B("DSA: mixed review (web)", [
      "Pick 3 problems you missed before and solve them in 25 minutes each",
      "Mix: one array, one tree, one graph"
    ], ["leetcode", "neet150"]),
    B("System design 12: trading app", [
      "Live prices and order placement: streaming data, order matching, consistency (60 minutes)",
      "Compare it with the payment gateway design: where is it stricter",
      "Save as docs/trading-app.md"
    ], ["zerodha", "sdprimer", "ddia", "excalidraw"]),
    B("Notes", [
      "Review all 12 designs: say the first minute of each aloud",
      "Commit"
    ], [])],
  ["Mocks and demo video",
    B("Mock interview 3", [
      "Full loop: 45 minutes DSA, 45 minutes system design, 20 minutes behavioural",
      "Ask for honest feedback; write three changes to make",
      "Use a friend, a colleague you trust, or an AI interviewer"
    ], ["hellosd", "techhb"]),
    B("DSA practice (web)", [
      "Two timed problems, 25 minutes each",
      "Write what you would say to the interviewer at each step"
    ], ["leetcode"]),
    B("Record the demo", [
      "Script a 5-minute demo: the problem, PayLedger live, a transfer, Redis cache, dashboard, LedgerAssist answering with citations",
      "Record it with any screen recorder; keep it under 5 minutes",
      "Upload as unlisted and add the link to the README and LinkedIn"
    ], ["mermaid"]),
    B("Applications", [
      "Send 3 applications",
      "Reply to every recruiter message within a day"
    ], ["linkedinjobs", "instahyre", "cutshort"])],
  ["Certification exam and revision",
    B("Certification exam preparation", [
      "Take two full practice tests for your chosen certification",
      "Revise the weak sections; sit the exam if you score above the pass line twice",
      "Log the result"
    ], ["gskills", "awscp", "ai900", "anthacad", "mslearn"]),
    B("DSA practice (web)", [
      "Two timed problems: one medium, one easy",
      "Update the solutions log"
    ], ["leetcode"]),
    B("Python and CS revision", [
      "Read the Last-Minute Revision sheet of PYTHON_MASTER_NOTES.md",
      "Answer 25 questions from the Final Interview Bank aloud",
      "Review SQL: join, window, index, transaction questions"
    ], ["pytut", "pgex", "datalemur"]),
    B("Weekly check", [
      "Count applications and replies",
      "Commit"
    ], [])],
  ["Mock 4 and applications push",
    B("Mock interview 4", [
      "Another full mock; this time pick the design you feel weakest on",
      "Write a feedback list; fix the top 3 items today"
    ], ["hellosd", "techhb"]),
    B("DSA practice", [
      "Three unseen mediums, 25 minutes each, solved aloud",
      "Add them to the log"
    ], ["neet150", "leetcode"]),
    B("Applications push", [
      "Send 5 applications; reach out to 5 people for referrals with a short, specific message",
      "Check your LinkedIn: headline, About, featured links, open to work setting",
      "Reply to every message"
    ], ["linkedinjobs", "naukri", "wellfound", "hirist", "foundit", "indeed"]),
    B("Offer rules", [
      "Write your rules: minimum salary, notice period you can offer, questions to ask",
      "Check salary ranges at AmbitionBox and Levels.fyi",
      "Do not resign until you hold a signed offer"
    ], ["ambition", "levels", "glassdoor"])],
  ["Final review and next 30 days",
    B("Full revision", [
      "Run through every reference page in this site: DSA, System Design, Git and tools, Python notes",
      "Pick the 3 weakest and redo them",
      "Write a one-page summary of everything you can now explain"
    ], ["techhb"]),
    B("DSA review", [
      "Redo three hard-for-you problems",
      "Review the solutions log pattern by pattern"
    ], ["leetcode"]),
    B("Plan the next 30 days", [
      "Write what to learn next: Kubernetes depth, Go or Java, more system design, open source",
      "Plan interviews: how many per week, how you will prepare for each",
      "Choose one new project that fills a gap in job postings"
    ], ["roadmap", "gfi", "gsoc"]),
    B("Month review", [
      "Tick the final items; check progress on every week",
      "Export your progress backup and store it in two places"
    ], [])]
]);
