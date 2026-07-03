import { confirm, isCancel, text } from "@clack/prompts";
import chalk from "chalk";
import { defaultAgentConfig } from "./types";
import { ActionTracker } from "./action-tacker";
import { ToolExecutor } from "./tool-executor";
import { createAgentTool } from "./agent-tool";
import { stepCountIs, ToolLoopAgent } from "ai";
import { getAgentModel } from "../../ai";
import { renderTerminalMarkdown } from "../../tui/terminal-md";
import { runApprovalFlow } from "./approval";

export async function runAgentMode() {
  console.log(chalk.bold("\nAgent Mode\n"));

  const goal = await text({
    message: "What would you like the agent to do?",
    placeholder: "Concrete task for this codebase...",
  });

  if (isCancel(goal) || !goal.trim()) return;

  const config = defaultAgentConfig();
  const tracker = new ActionTracker();
  const executor = new ToolExecutor(tracker, config);
  const tools = createAgentTool(executor);

  const agent = new ToolLoopAgent({
    model: getAgentModel(),
    stopWhen: stepCountIs(40),
    instructions: [
      `Workspace root: ${config.codebasePath}`,
      "All mutations are staged until approval.",
    ].join("\n"),
    tools,
  });

  const result = await agent.generate({
    prompt: goal.trim(),
    onStepFinish: ({ toolCalls }) => {
      for (const toolCall of toolCalls) {
        const preview = JSON.stringify(toolCall.input).slice(0, 160);
        console.log(
          chalk.green(" +"),
          chalk.bold(String(toolCall.toolName)),
          chalk.dim(preview + (preview.length >= 160 ? "..." : "")),
        );
      }
    },
  });

  if (result.text?.trim()) console.log(renderTerminalMarkdown(result.text));

  const ok =  await runApprovalFlow(tracker)
  if(!ok){
    return executor.clearStaging()
  }

  const {errors} = executor.applyApprovedFromTracker()
  if(errors.length){
    console.log(chalk.red("\nSome operations reported errors:\n"))
    for(const e of errors) console.log(chalk.red(` >${e}`))
  }else{
    console.log(chalk.green('\n✓ Applied.\n'));
  }
  executor.clearStaging()

  //   const pending = tracker.getPendingMutations();
  //   if (pending.length === 0) return;

  //   console.log(chalk.bold(`\nPending changes (${pending.length})`));
  //   for (const action of pending) {
  //     const approved = await confirm({
  //       message: `Apply ${action.type.replaceAll("_", " ")}: ${action.path}?`,
  //       initialValue: true,
  //     });

  //     tracker.updateStatus(
  //       action.id,
  //       !isCancel(approved) && approved ? "approved" : "rejected",
  //       !isCancel(approved) && approved,
  //     );
  //   }

  //   const approvedCount = pending.filter(
  //     (action) => action.status === "approved",
  //   ).length;
  //   const { errors } = executor.applyApprovedFromTracker();
  //   executor.clearStaging();

  //   if (errors.length > 0) {
  //     console.log(chalk.red(`\nCould not apply all changes:\n${errors.join("\n")}\n`));
  //     return;
  //   }

  //   console.log(
  //     approvedCount > 0
  //       ? chalk.green(`\nApplied ${approvedCount} change(s).\n`)
  //       : chalk.dim("\nNo changes applied.\n"),
  //   );
  // } catch (error) {
  //   const message = error instanceof Error ? error.message : String(error);
  //   console.log(chalk.red(`\nAgent error: ${message}\n`));
  // }
}
