import { describe, expect, test } from "bun:test";
import { ScriptedEnv } from "../src/env/scripted";
import { todoGraph } from "../src/graph";
import { TodoState } from "../src/state";
import type { Todo } from "../src/types";

describe("todoGraph integration", () => {
  test("executes end-to-end lifecycle: add -> list -> edit -> delete", async () => {
    const sharedTodos: Todo[] = [];
    const env = new ScriptedEnv([], sharedTodos);

    // 1. Add first item
    const add1Exit = await todoGraph<ScriptedEnv>().run(
      new TodoState(["add", "Buy groceries"]),
      env
    );
    expect(add1Exit.lastNode).toBe("add");
    expect(add1Exit.outcome).toBe("Added");
    expect(add1Exit.state.exitCode).toBe(0);
    expect(add1Exit.steps).toBe(2); // dispatch -> add

    // 2. Add second item
    const add2Exit = await todoGraph<ScriptedEnv>().run(
      new TodoState(["add", "Write unit tests"]),
      env
    );
    expect(add2Exit.lastNode).toBe("add");
    expect(add2Exit.outcome).toBe("Added");
    expect(env.todos).toHaveLength(2);

    // 3. List items
    env.output = "";
    const listExit = await todoGraph<ScriptedEnv>().run(
      new TodoState(["list"]),
      env
    );
    expect(listExit.lastNode).toBe("list");
    expect(listExit.outcome).toBe("Listed");
    expect(env.lines()).toHaveLength(2);
    expect(env.lines()[0]).toContain("[ ] #1: Buy groceries");
    expect(env.lines()[1]).toContain("[ ] #2: Write unit tests");

    // 4. Edit item (mark completed and update title)
    env.output = "";
    const editExit = await todoGraph<ScriptedEnv>().run(
      new TodoState(["edit", "1", "Buy fresh groceries", "--done"]),
      env
    );
    expect(editExit.lastNode).toBe("edit");
    expect(editExit.outcome).toBe("Updated");
    expect(env.todos[0].completed).toBe(true);
    expect(env.todos[0].title).toBe("Buy fresh groceries");

    // 5. Delete second item
    env.output = "";
    const deleteExit = await todoGraph<ScriptedEnv>().run(
      new TodoState(["delete", "2"]),
      env
    );
    expect(deleteExit.lastNode).toBe("delete");
    expect(deleteExit.outcome).toBe("Deleted");
    expect(env.todos).toHaveLength(1);
    expect(env.todos[0].id).toBe(1);

    // 6. Verify final list
    env.output = "";
    await todoGraph<ScriptedEnv>().run(new TodoState(["list"]), env);
    expect(env.lines()).toHaveLength(1);
    expect(env.lines()[0]).toContain("[x] #1: Buy fresh groceries");
  });

  test("routes invalid verb to help and exits with error code", async () => {
    const env = new ScriptedEnv();
    const exit = await todoGraph<ScriptedEnv>().run(
      new TodoState(["unknown_command"]),
      env
    );

    expect(exit.lastNode).toBe("help");
    expect(exit.outcome).toBe("Done");
    expect(exit.state.exitCode).toBe(1);
    expect(exit.steps).toBe(2); // dispatch -> help
    expect(env.lines()[0]).toBe("Error: Unknown verb 'unknown_command'.");
    expect(env.lines()[1]).toBe("Usage: todo <verb> [options]");
  });

  test("routes help verb with success exit code", async () => {
    const env = new ScriptedEnv();
    const exit = await todoGraph<ScriptedEnv>().run(
      new TodoState(["help"]),
      env
    );

    expect(exit.lastNode).toBe("help");
    expect(exit.outcome).toBe("Done");
    expect(exit.state.exitCode).toBe(0);
    expect(exit.steps).toBe(2); // dispatch -> help
  });
});
