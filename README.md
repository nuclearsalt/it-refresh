# IT Refresh

A personal IT-support training tool featuring:

- **Scenario Engine**: LLM-roleplayed help desk ticket scenarios with hidden ground truth grading based on accuracy, clarity, and priority
- **Theory Courses**: Four troubleshooting theory courses (Slice the Pie, Network Paths, The Six Steps, and Triage & Prioritization) with LLM-graded recall quizzes
- **Jargon Glossary**: Comprehensive IT terms with external reference links

## Getting Started

### Local Development

```bash
npm install
npm run dev
```

Then open `http://localhost:5173/it-refresh/` in your browser.

### Running Tests

```bash
npm test
```

## API Key Setup

Scenarios require an **Anthropic API key** to generate LLM feedback. To add your key:

1. Click **Settings** in the app
2. Paste your Anthropic API key
3. The key is stored only in this browser, never committed, and only ever sent directly to the Anthropic API

Courses and the glossary work without an API key.

## Live Site

TODO: https://username.github.io/it-refresh/ (enable in GitHub Pages once deployed)

## Development

Built with [Vite](https://vitejs.dev/), [React](https://react.dev/), and [TypeScript](https://www.typescriptlang.org/).
