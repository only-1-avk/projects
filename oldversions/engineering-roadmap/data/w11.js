RM.weeks.push({
  n: 11,
  title: "AI engineering I: LLM APIs and RAG",
  theme: "Build an assistant that answers from your own documents, with sources.",
  objectives: [
    "Call OpenAI and Claude APIs; write good prompts; get structured output you can validate",
    "Understand embeddings, chunking and vector search",
    "Store and search vectors in Postgres with pgvector, including hybrid search",
    "Build a RAG service with citations and honest 'I do not know' behaviour",
    "Use AI coding tools well and review what they produce"
  ],
  deliverable: "LedgerAssist v1: a FastAPI RAG service that answers questions about PayLedger docs using pgvector, returns citations, handles low-confidence results, and has a 20-question test set with recorded accuracy.",

  m1: {
    focus: "LLM APIs, prompt engineering, embeddings and a first RAG pipeline.",
    learn: [
      "How LLMs work in plain words: tokens, context window, temperature",
      "API basics: messages, system prompts, streaming, errors, rate limits, retries and timeouts",
      "Structured output: JSON schema, validation with Pydantic, repair on failure",
      "Prompt engineering: clear instructions, examples, delimiters, versioning prompts",
      "Embeddings; chunking strategies; cosine similarity; top-k retrieval and reranking idea",
      "RAG pipeline: ingest, chunk, embed, store, retrieve, generate, cite",
      "LangChain: loaders, retrievers, chains, and when a plain SDK is simpler",
      "Working with AI coding tools: write a spec, generate, review every line, test, commit",
      "CS fundamentals: vectors, dot product and cosine similarity (linear algebra basics)"
    ],
    how: [
      "Call the raw API first; add frameworks only after you understand what they hide.",
      "Keep a table of prompt versions with scores on the same 10 test cases.",
      "Test retrieval on its own before testing answers.",
      "When an AI tool writes code, you must be able to explain every line and have a test for it."
    ],
    do: [
      "Call both the OpenAI and Claude APIs from Python; compare answers on 5 prompts",
      "Build a transaction summariser returning JSON validated by Pydantic",
      "Score three prompt versions on 10 cases and keep the table",
      "Embed 50 document chunks; compute cosine similarity by hand with numpy",
      "Chunk the same docs three ways and compare retrieval quality on 10 questions",
      "RAG script: top-k retrieval, answer with citations; then rebuild it with LangChain",
      "Use an AI coding assistant for one small feature; review, test and write 5 lines on what it got wrong"
    ],
    links: [
      ["OpenAI API documentation", "https://platform.openai.com/docs"],
      ["OpenAI: embeddings guide", "https://platform.openai.com/docs/guides/embeddings"],
      ["Claude API documentation", "https://docs.claude.com/en/docs/intro"],
      ["Claude prompt engineering guide", "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview"],
      ["LangChain RAG tutorial", "https://python.langchain.com/docs/tutorials/rag/"],
      ["DeepLearning.AI short courses", "https://www.deeplearning.ai/short-courses/"],
      ["Prompt Engineering Guide", "https://www.promptingguide.ai/"],
      ["Anthropic cookbook", "https://github.com/anthropics/anthropic-cookbook"],
      ["OpenAI cookbook", "https://cookbook.openai.com/"]
    ]
  },

  m2: {
    focus: "pgvector: vector search inside the database you already know.",
    learn: [
      "The vector type, distance operators (cosine, inner product, L2)",
      "Indexes: exact scan vs IVFFlat vs HNSW; recall vs speed",
      "Chunk table design: document id, chunk text, embedding, metadata (JSONB), embedding model version",
      "Metadata filtering with vectors",
      "Hybrid search: Postgres full-text search plus vector similarity, combined by rank fusion"
    ],
    how: [
      "Start with 50 chunks so you can check results by eye.",
      "Compare an approximate index to an exact scan and measure recall on 20 queries.",
      "Write down what breaks if you change the embedding model."
    ],
    do: [
      "Run the pgvector Docker image; create the chunks table",
      "Insert embeddings and run top-5 queries with cosine distance",
      "Add an HNSW index; compare EXPLAIN output and timing; measure recall against exact search",
      "Add a tsvector column and full-text search; combine both rankings",
      "Add a metadata filter (document type) and check it with EXPLAIN"
    ],
    links: [
      ["pgvector on GitHub", "https://github.com/pgvector/pgvector"],
      ["pgvector Docker image", "https://hub.docker.com/r/pgvector/pgvector"],
      ["PostgreSQL: full text search", "https://www.postgresql.org/docs/current/textsearch.html"],
      ["PostgreSQL: JSON types", "https://www.postgresql.org/docs/current/datatype-json.html"]
    ]
  },

  m3: {
    focus: "Build LedgerAssist, design an AI chat product, and keep DSA warm.",
    learn: [
      "AI chat product design: ingestion, chunking, embedding, vector store, caching, cost control, evaluation",
      "LLD: an LLM client wrapper with retries, timeouts and fallback model",
      "Revision plan for weak DSA patterns",
      "Debugging AI systems: check retrieval first, then prompt, then model"
    ],
    how: [
      "DSA 8:00-8:45 PM daily: choose problems from your weakest two patterns.",
      "Project time: build in small steps; test retrieval before generation.",
      "Design hour: write the AI chat design with numbers (documents, queries per day, cost per query)."
    ],
    do: [
      "Solve 8 problems from your weakest patterns; redo two without hints",
      "Build LedgerAssist v1: ingest PayLedger docs, retrieve with pgvector, answer with citations",
      "Return 'I do not know' when the best match is below a similarity threshold; test it",
      "Write a 20-question test set with expected answers and record accuracy",
      "Write the AI chat product design doc",
      "Implement the LLM client wrapper with retries and a fallback; test with a failing primary"
    ],
    project: {
      name: "LedgerAssist v1",
      text: "A RAG service on top of PayLedger docs. Show citations, handle unknown questions honestly, and report accuracy on your own test set."
    },
    interview: [
      "Explain RAG. Why use RAG instead of fine-tuning for private data?",
      "How do you choose chunk size and overlap?",
      "What are embeddings and how does vector search work?",
      "How do you reduce hallucinations in a RAG system?",
      "Design a chat-with-your-documents product."
    ],
    behavioural: [
      "Prepare an answer to: how do you use AI tools in your work, and how do you verify their output?"
    ],
    links: [
      ["Eugene Yan: patterns for LLM systems", "https://eugeneyan.com/writing/llm-patterns/"],
      ["Hello Interview: system design", "https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction"],
      ["NeetCode roadmap", "https://neetcode.io/roadmap"],
      ["System Design Primer", "https://github.com/donnemartin/system-design-primer"]
    ]
  },

  m4: {
    focus: "Give back and get seen: first open-source contribution and a technical write-up.",
    learn: [
      "A good first pull request: small, clear, tested, following CONTRIBUTING",
      "Writing a technical blog post: problem, approach, numbers, lessons",
      "Positioning yourself for AI-adjacent backend roles"
    ],
    how: [
      "Use the project you shortlisted in Week 3; start with docs or tests if code is too big.",
      "Write the blog post in one sitting, then edit the next day.",
      "Keep applications going in a fixed block."
    ],
    do: [
      "Open your first pull request to the shortlisted project",
      "Publish a blog post 'Building RAG on Postgres' with a link to the repo",
      "Send 12 applications; include AI-adjacent backend roles",
      "Add an AI section to your resume (RAG, pgvector, evaluation set)",
      "Share the post on LinkedIn with one specific result"
    ],
    links: [
      ["First Contributions guide", "https://github.com/firstcontributions/first-contributions"],
      ["Good First Issue finder", "https://goodfirstissue.dev/"],
      ["Dev.to", "https://dev.to/"],
      ["Hashnode", "https://hashnode.com/"]
    ]
  },

  review: ["I can explain a RAG pipeline end to end and where it usually goes wrong"]
});
