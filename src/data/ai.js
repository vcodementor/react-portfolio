// What an AI engineer does here. Remove anything you do not want to be asked about.
export const aiSkills = [
  { title: 'Agents and orchestration', color: '#4285F4', text: 'Multi-step agents that plan, call tools and hand work to each other.',
    skills: ['LangGraph', 'LangChain', 'Claude Agent SDK', 'OpenAI Agents SDK', 'Autogen', 'CrewAI', 'MCP', 'Tool calling', 'N8N'] },
  { title: 'Retrieval (RAG)', color: '#EA4335', text: 'Answers grounded in your own documents and data.',
    skills: ['Embeddings', 'Chunking', 'Hybrid search', 'Reranking', 'pgvector', 'Pinecone', 'Qdrant', 'LlamaIndex'] },
  { title: 'Models and context', color: '#FBBC04', text: 'Choosing the right model and giving it the right context.',
    skills: ['Claude', 'OpenAI', 'Gemini', 'Open-weight models', 'Ollama', 'Hugging Face', 'Prompt Engineering', 'Context engineering', 'Structured outputs', 'Fine-tuning (LoRA)'] },
  { title: 'Evals, safety and monitoring', color: '#34A853', text: 'Proof that it works, and alarms when it stops working.',
    skills: ['LangSmith', 'Langfuse', 'Ragas', 'Evaluation sets', 'Guardrails', 'Prompt injection defence', 'Cost and latency tracking'] },
  { title: 'AI-assisted development', color: '#5F6368', text: 'Coding agents in the daily workflow, with review and tests.',
    skills: ['Claude Code', 'Cursor', 'GitHub Copilot'] },
];

// What is trending in AI engineering: the parts around the model that make it dependable.
export const trending = [
  ['Harness', 'The code around the model: it runs tools, keeps state and sets limits.', '#4285F4',
    ['Runs the tool calls the model asks for', 'Keeps state, retries failures and stops runaway runs', 'Sets what the agent may read, change and spend']],
  ['Agent loop', 'Plan, act, read the result, repeat until the goal is met.', '#EA4335',
    ['The model proposes the next step, the harness runs it', 'The result goes back in before the next decision', 'A step limit and a clear "done" check end the loop']],
  ['Context', 'Giving the model the right information, and leaving out the rest.', '#FBBC04',
    ['Instructions, documents, history and tool results compete for space', 'Retrieve what the step needs instead of sending everything', 'Summarise or drop old turns as the task grows']],
  ['Tools', 'Search, code and APIs the model can call, often through MCP.', '#34A853',
    ['Each tool has a name, a description and typed inputs', 'MCP offers one standard way to plug tools in', 'Give the narrowest permission that does the job']],
  ['Memory', 'What the agent keeps between steps and between sessions.', '#4285F4',
    ['Short term: the current conversation and results', 'Long term: notes, files or a database read back later', 'Store facts worth keeping and delete wrong ones']],
  ['Orchestration', 'Several agents, each with one job, and one that leads.', '#EA4335',
    ['A supervisor splits the task and hands out parts', 'Specialist agents research, build and review', 'Use one agent until several clearly help']],
  ['Guardrails', 'Checks that stop unsafe input, output and actions.', '#FBBC04',
    ['Check input for prompt injection and private data', 'Check output for format, facts and safety', 'Block or ask before actions that cannot be undone']],
  ['Evals', 'Test cases that score every version before it ships.', '#34A853',
    ['A test set of real tasks with known good results', 'Score quality, cost and speed for each version', 'A worse score stops the release']],
  ['Human review', 'A person approves the steps that matter.', '#4285F4',
    ['Ask before sending, paying, deleting or deploying', 'Show the reviewer what will change and why', 'Turn their corrections into new test cases']],
];
