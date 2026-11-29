import type { Console } from "../ports";
import type { TodoState } from "../state";
import type { DispatchOutcome } from "../types";

type DispatchNode = (
  state: TodoState,
  env: Console,
) => [TodoState, DispatchOutcome];

export const dispatchNode = (): DispatchNode => (state, env) => {
  const verb = state.args[0]?.toLowerCase();
  switch (verb) {
    case "add":
      return [state, "Add"];
    case "list":
    case "ls":
      return [state, "List"];
    case "edit":
      return [state, "Edit"];
    case "delete":
    case "rm":
    case "del":
      return [state, "Delete"];
    case "help":
    case "--help":
    case "-h":
      return [state, "Help"];
    case undefined:
      return [state, "Help"];
    default:
      env.writeLine(`Error: Unknown verb '${state.args[0]}'.`);
      state.exitCode = 1;
      return [state, "Invalid"];
  }
};
