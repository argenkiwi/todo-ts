import type { NodeFn } from "anda";
import type { Console, TodoStore } from "../ports";
import type { TodoState } from "../state";
import type { ListOutcome, Todo } from "../types";

type ListNode = NodeFn<TodoState, Console & TodoStore, ListOutcome>;

export const listNode = (): ListNode => async (state, env) => {
  let todos: Todo[];
  try {
    todos = await env.load();
  } catch (err) {
    env.writeLine(
      `Error loading todos: ${
        err instanceof Error ? err.message : String(err)
      }`,
    );
    state.exitCode = 1;
    return [state, "StoreError"];
  }

  state.todos = todos;

  if (todos.length === 0) {
    env.writeLine("No todos found.");
    return [state, "Empty"];
  }

  const flags = new Set(state.args.slice(1));
  const showOnlyDone = flags.has("--done");
  const showOnlyPending = flags.has("--pending");

  let filtered = todos;
  if (showOnlyDone && !showOnlyPending) {
    filtered = todos.filter((t) => t.completed);
  } else if (showOnlyPending && !showOnlyDone) {
    filtered = todos.filter((t) => !t.completed);
  }

  if (filtered.length === 0) {
    env.writeLine("No matching todos found.");
    return [state, "Empty"];
  }

  for (const item of filtered) {
    const status = item.completed ? "[x]" : "[ ]";
    env.writeLine(
      `${status} #${item.id}: ${item.title} (created: ${item.createdAt})`,
    );
  }

  return [state, "Listed"];
};
