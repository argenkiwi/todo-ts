import type { Node } from "anda";
import type { Console } from "../ports";
import type { TodoState } from "../state";
import type { HelpOutcome } from "../types";

export class HelpNode<E extends Console>
  implements Node<TodoState, E, HelpOutcome>
{
  run(state: TodoState, env: E): [TodoState, HelpOutcome] {
    env.writeLine("Usage: todo <verb> [options]");
    env.writeLine("");
    env.writeLine("Verbs:");
    env.writeLine("  add <title>                    Add a new todo item");
    env.writeLine("  list [--all|--done|--pending]  List todo items");
    env.writeLine("  edit <id> [title] [flags]      Edit todo title or toggle status (--done, --pending, --toggle)");
    env.writeLine("  delete <id>                    Delete a todo item by ID");
    env.writeLine("  help                           Show this help message");
    env.writeLine("");
    env.writeLine("Examples:");
    env.writeLine("  bun run todo add \"Buy groceries\"");
    env.writeLine("  bun run todo list");
    env.writeLine("  bun run todo edit 1 \"Buy oat milk\" --done");
    env.writeLine("  bun run todo delete 1");

    return [state, "Done"];
  }
}
