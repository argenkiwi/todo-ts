#!/usr/bin/env bun
import { SystemEnv } from "./env/system";
import { todoGraph } from "./graph";
import { TodoState } from "./state";

export async function main() {
  const env = new SystemEnv();
  const args = process.argv.slice(2);
  const state = new TodoState(args);

  try {
    const exit = await todoGraph<SystemEnv>().run(state, env);
    if (exit.state.exitCode !== 0) {
      process.exitCode = exit.state.exitCode;
    }
  } catch (err) {
    console.error("Unexpected error:", err);
    process.exitCode = 1;
  } finally {
    env.close();
  }
}

if (import.meta.main) {
  await main();
}
