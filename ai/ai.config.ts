import { readFileSync } from "node:fs";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";

const projectEnv = loadProjectEnv();

function loadProjectEnv(): Map<string, string> {
  const values = new Map<string, string>();

  try {
    const contents = readFileSync(new URL("../.env", import.meta.url), "utf8");

    for (const line of contents.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (!match) continue;

      const [, name, rawValue] = match;
      let value = rawValue ?? "";
      if (
        (value.startsWith("\"") && value.endsWith("\"")) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      values.set(name!, value);
    }
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") throw error;
  }

  return values;
}

function getConfigValue(name: string): string | undefined {
  return process.env[name]?.trim() || projectEnv.get(name)?.trim() || undefined;
}

export function getAgentModel() {
  const apiKey = getConfigValue("OPENROUTER_API_KEY");
  const modelId = getConfigValue("OPENROUTER_DEFAULT_MODEL");

  if (!apiKey) {
    throw new Error(
      "OpenRouter API key is missing. Add OPENROUTER_API_KEY=your_key to the OpenClaw .env file.",
    );
  }
  if (!modelId) {
    throw new Error(
      "OpenRouter model is missing. Add OPENROUTER_DEFAULT_MODEL=provider/model to the OpenClaw .env file.",
    );
  }

  const provider = createOpenRouter({ apiKey });
  return provider(modelId);
}
