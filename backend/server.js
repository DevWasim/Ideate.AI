const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const OpenAI = require('openai');
const Anthropic = require('@anthropic-ai/sdk');
const { Ollama } = require('ollama');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const systemPrompt = `You are an expert Startup Idea Generator.
Generate 3 distinct, high-quality, and innovative startup ideas.
Respond ONLY with a valid JSON array. Do not include any markdown formatting like \`\`\`json or \`\`\`.
Each object in the array MUST have the exact following structure:
{
  "id": "A unique string ID (e.g. uuid)",
  "title": "Startup name or short concept title",
  "description": "A brief description of the startup idea",
  "bestCase": {
    "revenue": "Projected best case revenue (e.g. '$10M ARR')",
    "users": "Projected best case active users (e.g. '1M+')",
    "capital": "Initial Capital Required (e.g. '$500k')",
    "timeToMarket": "Time to Market (e.g. '3 months')",
    "outcome": "A narrative outcome statement (e.g. 'Acquired by a tech giant.')"
  },
  "worstCase": {
    "revenue": "Projected worst case revenue (e.g. '$0')",
    "users": "Projected worst case active users (e.g. '< 1000')",
    "capital": "Initial Capital Required (e.g. '$50k')",
    "timeToMarket": "Time to Market (e.g. '12 months')",
    "outcome": "A narrative outcome statement (e.g. 'Ran out of funding and shut down.')"
  }
}`;

const handleOpenAI = async (key) => {
  const openai = new OpenAI({ apiKey: key });
  const completion = await openai.chat.completions.create({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: "Generate 3 startup ideas now." }
    ],
    model: "gpt-3.5-turbo",
    response_format: { type: "json_object" }
  });

  return completion.choices[0].message.content;
};

const systemPromptObj = `You are an expert Startup Idea Generator.
Generate 3 distinct, high-quality, and innovative startup ideas.
Respond ONLY with a valid JSON object containing an "ideas" key, which holds an array of ideas.
Do not include any markdown formatting like \`\`\`json.
Each object in the "ideas" array MUST have the exact following structure:
{
  "id": "A unique string ID (e.g. 'idea-1')",
  "title": "Startup name or short concept title",
  "description": "A brief description of the startup idea",
  "bestCase": {
    "revenue": "Projected best case revenue",
    "users": "Projected best case active users",
    "capital": "Initial Capital Required",
    "timeToMarket": "Time to Market",
    "outcome": "A narrative outcome statement"
  },
  "worstCase": {
    "revenue": "Projected worst case revenue",
    "users": "Projected worst case active users",
    "capital": "Initial Capital Required",
    "timeToMarket": "Time to Market",
    "outcome": "A narrative outcome statement"
  }
}`;

app.post('/api/generate-ideas', async (req, res) => {
  const { openAIKey, anthropicKey } = req.body;

  try {
    let resultText = "";

    if (openAIKey) {
      const openai = new OpenAI({ apiKey: openAIKey });
      const completion = await openai.chat.completions.create({
        messages: [
          { role: "system", content: systemPromptObj },
          { role: "user", content: "Generate 3 startup ideas now." }
        ],
        model: "gpt-4o",
        response_format: { type: "json_object" }
      });
      resultText = completion.choices[0].message.content;
    } else if (anthropicKey) {
      const anthropic = new Anthropic({ apiKey: anthropicKey });
      const msg = await anthropic.messages.create({
        model: "claude-3-sonnet-20240229",
        max_tokens: 2000,
        system: systemPromptObj,
        messages: [
          { role: "user", content: "Generate 3 startup ideas now." }
        ]
      });
      resultText = msg.content[0].text;
    } else {
      const ollama = new Ollama({ host: 'http://127.0.0.1:11434' });
      const response = await ollama.chat({
        model: 'mistral',
        messages: [
          { role: 'system', content: systemPromptObj },
          { role: 'user', content: 'Generate 3 startup ideas now.' }
        ],
        format: 'json'
      });
      resultText = response.message.content;
    }

    let parsed;
    try {
      parsed = JSON.parse(resultText);
    } catch (e) {
      const cleaned = resultText.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '');
      parsed = JSON.parse(cleaned);
    }

    res.json(parsed.ideas || parsed);

  } catch (error) {
    console.error("Error generating ideas:", error);
    res.status(500).json({ error: "Failed to generate ideas.", details: error.message });
  }
});

app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
});
