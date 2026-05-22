# AI Multi-Agent Web Application

This project is a simple AI web application where multiple agents collaborate to answer user questions.

## Features
- React + Vite frontend
- Express backend with a multi-agent workflow
- Agents: Researcher, Analyst, Verifier
- Optional OpenAI integration via `OPENAI_API_KEY`

## Setup
1. Copy `.env.example` to `.env`
2. Add your OpenAI API key to `.env`
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the app:
   ```bash
   npm run dev
   ```

## Usage
- Open `http://localhost:5173`
- Enter a query and run the workflow
- The app displays each agent's output and the final answer

## Notes
- If no `OPENAI_API_KEY` is provided, the backend returns simulated responses so the app still works locally.
- The frontend sends requests to `/api/ask`, and Vite proxies them to the Express backend.
