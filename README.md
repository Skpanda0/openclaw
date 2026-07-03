# OpenClaw

OpenClaw is an experimental Bun-based AI coding CLI. It provides interactive modes for asking questions about a codebase, drafting implementation plans, and letting an agent stage file, folder, or shell changes for user approval.

The CLI uses OpenRouter through the Vercel AI SDK and stores all proposed mutations in a review flow before applying them.

## Features

- Interactive terminal launcher with CLI and Telegram menu options.
- Agent Mode for codebase changes with staged file edits and shell commands.
- Ask Mode for read-only codebase questions, with an option to save answers as Markdown.
- Plan Mode for researching a goal, generating selectable steps, and executing chosen steps.
- Approval flow that can apply all changes or review individual diffs before writing.
- Optional Firecrawl-backed web tools for search, crawl, and URL fetch support.
- Skill discovery support for local Cursor and Claude-style `SKILL.md` files.

## Requirements

- [Bun](https://bun.sh/)
- An OpenRouter API key
- An OpenRouter model ID, for example `openai/gpt-4.1` or another model available to your account

## Setup

Install dependencies:

```bash
bun install
```

Create a `.env` file in the project root:

```bash
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_DEFAULT_MODEL=provider/model
```

Optional web tooling:

```bash
FIRECRAWL_API_KEY=your_firecrawl_api_key
```

Optional custom skill directories:

```bash
SKILLS_DIRS=/path/to/skills;/another/path
```

## Usage

Start the interactive CLI:

```bash
bun run index.ts wakeup
```

If the package is linked or installed as a binary, you can also run:

```bash
openclaw wakeup
```

The launcher opens a menu with these options:

- `CLI`: opens the main CLI mode selector.
- `Telegram`: currently displays a startup message placeholder.
- `Exit`: quits the app.

Inside CLI mode, choose one of:

- `Agent Mode`: asks for a concrete goal, lets the agent inspect and modify the workspace, then reviews staged changes before applying them.
- `Plan Mode`: asks for a goal, generates a short plan, lets you pick steps, then runs the selected steps through the agent.
- `Ask Mode`: answers questions about the project with read-only tools and can save the answer to a `.md` file after approval.

## Safety Model

OpenClaw keeps mutations staged until approval. File creation, modification, deletion, folder creation, and shell commands are logged as pending actions. Before anything is applied, the CLI asks whether to approve all staged changes, review them one by one, or cancel.

By default, the agent avoids excluded paths such as:

- `node_modules`
- `.git`
- `dist`
- `build`
- `.next`
- `.env*`
- `*.log`

Files larger than 1 MB are not read by the built-in file reader.

## Project Structure

```text
.
├── ai/                  # OpenRouter model configuration
├── modes/
│   ├── agent/           # Agent tools, staging, approval, and execution
│   ├── ask/             # Ask Mode orchestration
│   └── plan/            # Plan Mode planner, selection, and web tools
├── tui/                 # Terminal UI helpers and launcher
├── index.ts             # CLI entrypoint
├── package.json         # Bun package metadata and dependencies
└── tsconfig.json        # TypeScript configuration
```

## Development

Run the CLI directly during development:

```bash
bun run index.ts wakeup
```

Type-check with Bun:

```bash
bunx tsc --noEmit
```

There is not currently a dedicated test script in `package.json`.

## Notes

This project is still early. Some interfaces and mode behavior are likely to change.
