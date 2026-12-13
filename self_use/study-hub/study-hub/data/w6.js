/* Week 6: 11 Jan - 17 Jan 2027. Cloud deploy, observability, NoSQL. Applications start. */
var B = HUB.B;
HUB.W(6, {
  title: "Cloud deploy, observability and NoSQL",
  theme: "Put PayLedger on the internet, watch it run, and start applying.",
  outcomes: [
    "Deploy a containerised API to AWS with a managed database",
    "Explain IAM, VPC, security groups, S3, RDS and EC2 in plain words",
    "Add structured logs, metrics and a dashboard",
    "Use one NoSQL database (DynamoDB or MongoDB) and say when to choose it",
    "Solve 12 problems: trees and heaps",
    "Send 10 applications and 5 more referral messages"
  ],
  deliverable: "PayLedger v0.4.0 running at a public URL with a deploy pipeline, a Grafana or CloudWatch dashboard, and a NoSQL audit-log store; 10 applications sent.",
  proof: ["Public URL responds", "Pipeline deploys on tag", "Dashboard shows request rate and errors", "10 applications logged"]
}, [
  ["AWS core and IAM",
    B("AWS fundamentals", [
      "Account safety: root MFA, an admin IAM user, a billing alarm",
      "IAM users, roles, policies; least privilege; never put keys in code",
      "EC2, S3, RDS, VPC, security groups; draw how they connect",
      "Check the AWS Free Tier page for current limits before creating anything"
    ], ["awsdocs", "awsfree", "skillbuilder", "wellarch"]),
    B("DSA: trees (web)", [
      "Invert Binary Tree, Maximum Depth, Same Tree, Subtree of Another Tree",
      "Write the recursion in two lines: base case and recursive case"
    ], ["leetcode", "neet150", "visualgo"]),
    B("Prepare the deploy", [
      "Create an RDS Postgres instance (smallest size) or choose a managed alternative you trust",
      "Create an S3 bucket for uploads with a private policy",
      "Put every secret in an environment or AWS Secrets Manager entry, not in Git"
    ], ["awsdocs", "pgdocs"]),
    B("Applications", [
      "Make a tracking sheet: company, role, link, date, referral, status",
      "Send 3 applications for backend or Python roles in Mumbai and remote",
      "Use the same resume headline as LinkedIn"
    ], ["naukri", "linkedinjobs", "instahyre", "cutshort", "wellfound"])],
  ["Deploy the API",
    B("Deploy PayLedger", [
      "Run the container on EC2 behind nginx, or on a managed container service you choose",
      "Open only the ports you need; use a security group rule for 443 and 22 from your IP",
      "HTTPS with a free certificate (Let's Encrypt or the cloud provider's)"
    ], ["awsdocs", "dockerdocs", "rfc8446"]),
    B("DSA: trees (web)", [
      "Level Order Traversal, Right Side View, Count Good Nodes",
      "Do BFS and DFS versions of one problem"
    ], ["leetcode", "neet150"]),
    B("Health, config, rollback", [
      "Add /health and /ready endpoints and use them in a health check",
      "Keep config in environment variables; test a rollback by deploying the previous image tag",
      "Write the deploy steps in docs/deploy.md"
    ], ["f12", "dockerdocs"]),
    B("Applications", [
      "Send 3 applications",
      "Send 2 referral messages; follow up on earlier ones"
    ], ["linkedinjobs", "hirist", "foundit"])],
  ["Continuous deployment and logs",
    B("CI/CD to the cloud", [
      "GitHub Actions: on a tag, build the image, push to a registry, deploy and run migrations",
      "Use GitHub Actions secrets or OIDC to the cloud; no long-lived keys",
      "Add a smoke test step that calls /health"
    ], ["ghactions", "awsdocs"]),
    B("DSA: trees (web)", [
      "Validate Binary Search Tree, Kth Smallest in BST, Lowest Common Ancestor of a BST",
      "Explain BST in-order traversal and why it is sorted"
    ], ["leetcode", "neet150"]),
    B("Structured logs", [
      "JSON logs with request id, user id and latency; ship them to CloudWatch or read them with docker logs",
      "Read how OpenTelemetry describes logs, metrics and traces",
      "Create an alert on error rate"
    ], ["otel", "sentry", "sre"]),
    B("Applications", [
      "Send 2 applications",
      "Log every application in your sheet"
    ], ["naukri", "ambition"])],
  ["Metrics, dashboards, NoSQL",
    B("Metrics and dashboards", [
      "Expose /metrics with request count, latency histogram and errors",
      "Run Prometheus and Grafana in Compose; make one dashboard",
      "Learn the four golden signals: latency, traffic, errors, saturation"
    ], ["prom", "grafana", "sre"]),
    B("DSA: heap and trie (web)", [
      "Kth Largest Element in a Stream, Last Stone Weight, K Closest Points to Origin",
      "heapq in Python: push, pop, nsmallest; invert signs for a max heap"
    ], ["leetcode", "neet150", "pytime"]),
    B("NoSQL", [
      "Choose DynamoDB or MongoDB; model an audit log (partition key or document shape)",
      "Write 5 reads and writes in Python",
      "Write a note: when to choose NoSQL over Postgres (and when not to)"
    ], ["dynamodb", "mongou", "ddia"]),
    B("Applications", [
      "Send 2 applications and 2 referral messages",
      "Prepare two project stories: PayLedger design and a hard bug"
    ], ["techhb"])],
  ["Load, failure and design night",
    B("Resilience and cost", [
      "Run Locust against the live URL gently; read CPU and memory",
      "Kill the container and watch it restart; note recovery time",
      "Read the AWS Well-Architected pillars: reliability, security, cost, operations, performance"
    ], ["locust", "wellarch", "sre"]),
    B("DSA: heap and trie (web)", [
      "Task Scheduler, Design Twitter, Implement Trie",
      "Redo Kth Largest from memory"
    ], ["leetcode", "neet150"]),
    B("System design 6, 7 and 8", [
      "Chat application: WebSockets, message storage, delivery status (40 minutes)",
      "News feed: fan-out on write vs read, ranking, caching (40 minutes)",
      "Search autocomplete: trie, caching, ranking (40 minutes)"
    ], ["sdprimer", "bytebyte", "hellosd", "awesomescale", "excalidraw"]),
    B("Weekly check", [
      "Re-explain one design aloud in 10 minutes",
      "Commit docs"
    ], [])],
  ["Interview practice and polish",
    B("Behavioural and project stories", [
      "Write 6 STAR stories: conflict, failure, ownership, deadline, learning, leadership",
      "Practise the PayLedger story in 3 minutes: problem, design, trade-offs, result",
      "Record yourself once and listen"
    ], ["techhb", "pragmatic"]),
    B("DSA practice", [
      "6 problems on trees and heaps you have not done",
      "Say the approach aloud before coding"
    ], ["neet150", "leetcode"]),
    B("Polish and docs", [
      "README: architecture picture with cloud parts, deploy steps, monitoring screenshot",
      "Add a cost note: what the deployment costs per month and how to switch it off",
      "Tag v0.4.0"
    ], ["mermaid", "semver"]),
    B("Applications", [
      "Send 3 applications this evening to reach 10 this week",
      "Update the tracker"
    ], ["linkedinjobs", "cutshort"])],
  ["Review and plan",
    B("Kubernetes awareness", [
      "Kubernetes basics tutorial: pods, deployments, services",
      "Run one lab in the browser; write what a pod, deployment and service are in one line each",
      "This is awareness level; you will not deploy PayLedger to Kubernetes"
    ], ["k8sbasics", "killercoda"]),
    B("DSA review", [
      "Redo three problems",
      "Update the solutions log"
    ], ["leetcode"]),
    B("Mock interview 1", [
      "Run a mock: 40 minutes of DSA, 20 minutes of PayLedger questions, with a friend or an AI interviewer",
      "Write what went wrong"
    ], ["techhb"]),
    B("Week review and Week 7 plan", [
      "Tick what you finished; count applications",
      "Read the Week 7 outline (AI engineering)",
      "Export your progress backup"
    ], [])]
]);
