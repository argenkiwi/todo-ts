import type { Node } from "anda";
import type { Console, TodoStore } from "../ports";
import type { TodoState } from "../state";
import type { EditOutcome, Todo } from "../types";

export class EditNode<E extends Console & TodoStore>
  implements Node<TodoState, E, EditOutcome>
{
  async run(state: TodoState, env: E): Promise<[TodoState, EditOutcome]> {
    const rawId = state.args[1];
    const id = parseInt(rawId, 10);

    if (isNaN(id) || id <= 0) {
      env.writeLine("Error: Please provide a valid numeric todo ID (e.g. 'todo edit 1').");
      state.exitCode = 1;
      return [state, "InvalidInput"];
    }

    let todos: Todo[];
    try {
      todos = await env.load();
    } catch (err) {
      env.writeLine(`Error loading todos: ${err instanceof Error ? err.message : String(err)}`);
      state.exitCode = 1;
      return [state, "StoreError"];
    }

    const todoIndex = todos.findIndex((t) => t.id === id);
    if (todoIndex === -1) {
      env.writeLine(`Error: Todo #${id} not found.`);
      state.exitCode = 1;
      return [state, "NotFound"];
    }

    const todo = todos[todoIndex];
    const restArgs = state.args.slice(2);
    const flags = new Set(restArgs.filter((a) => a.startsWith("--")));
    const titleTokens = restArgs.filter((a) => !a.startsWith("--"));
    let newTitle = titleTokens.join(" ").trim();

    const hasDone = flags.has("--done");
    const hasPending = flags.has("--pending");
    const hasToggle = flags.has("--toggle");

    if (!newTitle && !hasDone && !hasPending && !hasToggle) {
      if (env.isInteractive?.()) {
        newTitle = (await env.readLine(`Enter new title for todo #${id} (leave blank to keep current): `)).trim();
      }
    }

    if (!newTitle && !hasDone && !hasPending && !hasToggle) {
      env.writeLine("Error: No update parameters provided (provide a new title or --done, --pending, --toggle).");
      state.exitCode = 1;
      return [state, "InvalidInput"];
    }

    if (newTitle) {
      todo.title = newTitle;
    }

    if (hasToggle) {
      todo.completed = !todo.completed;
    } else if (hasDone) {
      todo.completed = true;
    } else if (hasPending) {
      todo.completed = false;
    }

    try {
      await env.save(todos);
    } catch (err) {
      env.writeLine(`Error saving todos: ${err instanceof Error ? err.message : String(err)}`);
      state.exitCode = 1;
      return [state, "StoreError"];
    }

    state.todos = todos;
    const status = todo.completed ? "[x]" : "[ ]";
    env.writeLine(`✓ Updated todo #${id}: ${status} "${todo.title}"`);
    return [state, "Updated"];
  }
}
