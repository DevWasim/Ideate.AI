# Ideate.AI

An analytics and discovery platform for startup ideas featuring a gamified, scenario-based simulation. Build with React (Vite), Tailwind CSS, and Express.js, integrating OpenAI, Anthropic, and Ollama.

## Tech Stack
* **Frontend**: React (Vite), Tailwind CSS, Lucide React
* **Backend**: Node.js, Express
* **AI Models Supported**: OpenAI (GPT-3.5/GPT-4o), Anthropic (Claude 3), Ollama (Local)

## Features
- **Glassmorphism UI**: Dynamic, vibrant gradient backgrounds with semi-transparent frosted glass panels.
- **BYOK (Bring Your Own Key)**: Add OpenAI or Anthropic API keys directly in the settings panel to power idea generation. Keys are stored locally in your browser.
- **AI Routing & Fallbacks**: Provide an API key to use a premium model. If none is provided, the backend falls back to a local Ollama instance (`mistral` or `llama3`).
- **Scenario Simulation**: Compare "Best Case" and "Worst Case" scenarios for projected revenue, active users, capital requirements, and outcome.

## Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org/en/) (v16+ recommended)
- Optional: [Ollama](https://ollama.com/) running locally on port 11434 if you plan to use local inference instead of providing an API key.

### Installation

1. **Clone the repository and install all dependencies:**
   From the root folder, run:
   \`\`\`bash
   npm run install:all
   \`\`\`
   *(This will install dependencies for the root, backend, and frontend directories).*

2. **Start the application:**
   From the root folder, run:
   \`\`\`bash
   npm start
   \`\`\`
   This will start both the backend server (on port `5000`) and the frontend Vite development server concurrently.

3. **Access the App:**
   Open your browser and navigate to the URL provided by Vite (usually `http://localhost:5173`).

### Usage
1. Click the **Settings** icon (top right) to enter your OpenAI or Anthropic API key. This will be stored locally.
2. Click **Reroll** to generate 3 new startup ideas.
3. Select an idea from the left panel to open the **Simulation Panel**.
4. Toggle between **Best Case** and **Worst Case** scenarios to see the changing projections.
