import express from 'express';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();
const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.OPENAI_API_KEY;
const openai = apiKey ? new OpenAI({ apiKey }) : null;

app.use(express.json());
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

function fallbackAgentResponse(agentName, query) {
  const templates = {
    Researcher: `The Researcher agent collects relevant context and fact patterns about the query \"${query}\". It produces a focused overview, example use, and likely sources of truth.`,
    Analyst: `The Analyst agent organizes the Researcher findings into a clear answer structure for \"${query}\". It summarizes the key points and highlights the most useful explanation.`,
    Verifier: `The Verifier agent reads the earlier answers and verifies whether the statements are coherent and complete. It identifies any gaps and produces a polished final answer for \"${query}\".`
  };
  return templates[agentName] || `Agent ${agentName} processed the query: ${query}`;
}

async function callAgent(agentName, instructions, userQuery) {
  if (!openai) {
    return fallbackAgentResponse(agentName, userQuery);
  }

  const prompt = `${instructions}\n\nQuery: ${userQuery}`;
  const response = await openai.responses.create({
    model: 'gpt-4o-mini',
    input: prompt,
    temperature: 0.7,
    max_output_tokens: 400
  });

  return response.output?.[0]?.content?.[0]?.text?.trim() || response.output_text || fallbackAgentResponse(agentName, userQuery);
}

app.post('/api/ask', async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || typeof query !== 'string' || !query.trim()) {
      return res.status(400).json({ error: 'Please provide a valid query.' });
    }

    const research = await callAgent(
      'Researcher',
      'You are a Researcher agent. Collect facts, context, and an information outline relevant to the user question.',
      query
    );

    const analysis = await callAgent(
      'Analyst',
      'You are an Analyst agent. Use the Researcher output to create a concise, informative answer and highlight the strongest evidence.',
      `${query}\n\nResearcher output:\n${research}`
    );

    const verification = await callAgent(
      'Verifier',
      'You are a Verifier agent. Check the Analyst answer for consistency, clarity, and completeness, then produce the final response.',
      `${query}\n\nAnalyst output:\n${analysis}`
    );

    res.json({
      query,
      agents: [
        { name: 'Researcher', output: research },
        { name: 'Analyst', output: analysis },
        { name: 'Verifier', output: verification }
      ],
      finalAnswer: verification
    });
  } catch (error) {
    console.error('API error:', error);
    res.status(500).json({ error: 'Unable to process the request. Please check the server logs.' });
  }
});

app.listen(port, () => {
  console.log(`AI multi-agent server listening on http://localhost:${port}`);
});
