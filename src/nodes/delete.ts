import type { Node } from "anda";
import type { Console, TodoStore } from "../ports";
import type { TodoState } from "../state";
import type { DeleteOutcome, Todo } from "../types";

export class DeleteNode<E extends Console & TodoStore>
  implements Node<TodoState, E, DeleteOutcome>
{
  async run(state: TodoState, env: E): Promise<[TodoState, DeleteOutcome]> {
    const rawId = state.args[1];
    const id = parseInt(rawId, 10);

    if (isNaN(id) || id <= 0) {
      env.writeLine("Error: Please provide a valid numeric todo ID (e.g. 'todo delete 1').");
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

    const initialLength = todos.length;
    const remaining = todos.filter((t) => t.id !== id);

    if (remaining.length === initialLength) {
      env.writeLine(`Error: Todo #${id} not found.`);
      state.exitCode = 1;
      return [state, "NotFound"];
    }

    try {
      await env.save(remaining);
    } catch (err) {
      env.writeLine(`Error saving todos: ${err instanceof Error ? err.message : String(err)}`);
      state.exitCode = 1;
      return [state, "StoreError"];
    }

    state.todos = remaining;
    env.writeLine(`✓ Deleted todo #${id}`);
    return [state, "Deleted"];
  }
}
