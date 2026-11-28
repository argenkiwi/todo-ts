import type { Node } from "anda";
import type { Console, TodoStore } from "../ports";
import type { TodoState } from "../state";
import type { AddOutcome, Todo } from "../types";

export class AddNode<E extends Console & TodoStore>
  implements Node<TodoState, E, AddOutcome>
{
  async run(state: TodoState, env: E): Promise<[TodoState, AddOutcome]> {
    let title = state.args.slice(1).join(" ").trim();

    if (!title && env.isInteractive?.()) {
      title = (await env.readLine("Enter todo title: ")).trim();
    }

    if (!title) {
      env.writeLine("Error: Todo title cannot be empty.");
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

    const nextId = todos.length > 0 ? Math.max(...todos.map((t) => t.id)) + 1 : 1;
    const newTodo: Todo = {
      id: nextId,
      title,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    todos.push(newTodo);

    try {
      await env.save(todos);
    } catch (err) {
      env.writeLine(`Error saving todos: ${err instanceof Error ? err.message : String(err)}`);
      state.exitCode = 1;
      return [state, "StoreError"];
    }

    state.todos = todos;
    env.writeLine(`✓ Added todo #${newTodo.id}: "${newTodo.title}"`);
    return [state, "Added"];
  }
}
