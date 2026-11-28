import { describe, expect, test } from "bun:test";
import { ScriptedEnv } from "../src/env/scripted";
import { AddNode } from "../src/nodes/add";
import { DeleteNode } from "../src/nodes/delete";
import { DispatchNode } from "../src/nodes/dispatch";
import { EditNode } from "../src/nodes/edit";
import { HelpNode } from "../src/nodes/help";
import { ListNode } from "../src/nodes/list";
import { TodoState } from "../src/state";
import type { Todo } from "../src/types";

describe("DispatchNode", () => {
  test("routes known verbs", () => {
    const env = new ScriptedEnv();
    const node = new DispatchNode();

    expect(node.run(new TodoState(["add", "Task"]), env)[1]).toBe("Add");
    expect(node.run(new TodoState(["list"]), env)[1]).toBe("List");
    expect(node.run(new TodoState(["ls"]), env)[1]).toBe("List");
    expect(node.run(new TodoState(["edit", "1"]), env)[1]).toBe("Edit");
    expect(node.run(new TodoState(["delete", "1"]), env)[1]).toBe("Delete");
    expect(node.run(new TodoState(["rm", "1"]), env)[1]).toBe("Delete");
    expect(node.run(new TodoState(["help"]), env)[1]).toBe("Help");
    expect(node.run(new TodoState([]), env)[1]).toBe("Help");
  });

  test("handles unknown verb with error and Invalid outcome", () => {
    const env = new ScriptedEnv();
    const node = new DispatchNode();
    const [state, outcome] = node.run(new TodoState(["foobar"]), env);

    expect(outcome).toBe("Invalid");
    expect(state.exitCode).toBe(1);
    expect(env.lines()).toEqual(["Error: Unknown verb 'foobar'."]);
  });
});

describe("AddNode", () => {
  test("adds todo from arguments and assigns sequential ID", async () => {
    const env = new ScriptedEnv([], [
      { id: 1, title: "Existing", completed: false, createdAt: "2026-01-01" },
    ]);
    const node = new AddNode();
    const [state, outcome] = await node.run(new TodoState(["add", "Buy", "milk"]), env);

    expect(outcome).toBe("Added");
    expect(state.exitCode).toBe(0);
    expect(env.todos).toHaveLength(2);
    expect(env.todos[1].id).toBe(2);
    expect(env.todos[1].title).toBe("Buy milk");
    expect(env.todos[1].completed).toBe(false);
    expect(env.lines()[0]).toContain('✓ Added todo #2: "Buy milk"');
  });

  test("prompts interactively when title is missing in args", async () => {
    const env = new ScriptedEnv(["Interactive Task"]);
    const node = new AddNode();
    const [state, outcome] = await node.run(new TodoState(["add"]), env);

    expect(outcome).toBe("Added");
    expect(env.todos[0].title).toBe("Interactive Task");
  });

  test("fails on empty title when non-interactive or prompt empty", async () => {
    const env = new ScriptedEnv([], [], false);
    const node = new AddNode();
    const [state, outcome] = await node.run(new TodoState(["add"]), env);

    expect(outcome).toBe("InvalidInput");
    expect(state.exitCode).toBe(1);
    expect(env.lines()).toEqual(["Error: Todo title cannot be empty."]);
  });

  test("handles store load error", async () => {
    const env = new ScriptedEnv();
    env.shouldFailLoad = true;
    const node = new AddNode();
    const [state, outcome] = await node.run(new TodoState(["add", "Task"]), env);

    expect(outcome).toBe("StoreError");
    expect(state.exitCode).toBe(1);
    expect(env.lines()[0]).toContain("Error loading todos");
  });

  test("handles store save error", async () => {
    const env = new ScriptedEnv();
    env.shouldFailSave = true;
    const node = new AddNode();
    const [state, outcome] = await node.run(new TodoState(["add", "Task"]), env);

    expect(outcome).toBe("StoreError");
    expect(state.exitCode).toBe(1);
    expect(env.lines()[0]).toContain("Error saving todos");
  });
});

describe("ListNode", () => {
  test("reports when no todos exist", async () => {
    const env = new ScriptedEnv([], []);
    const node = new ListNode();
    const [state, outcome] = await node.run(new TodoState(["list"]), env);

    expect(outcome).toBe("Empty");
    expect(env.lines()).toEqual(["No todos found."]);
  });

  test("lists todos and respects status filters", async () => {
    const todos: Todo[] = [
      { id: 1, title: "Task 1", completed: false, createdAt: "2026-11-29T10:00:00.000Z" },
      { id: 2, title: "Task 2", completed: true, createdAt: "2026-11-29T10:05:00.000Z" },
    ];
    const env = new ScriptedEnv([], todos);
    const node = new ListNode();

    // All
    const [, outcomeAll] = await node.run(new TodoState(["list"]), env);
    expect(outcomeAll).toBe("Listed");
    expect(env.lines()).toEqual([
      "[ ] #1: Task 1 (created: 2026-11-29T10:00:00.000Z)",
      "[x] #2: Task 2 (created: 2026-11-29T10:05:00.000Z)",
    ]);

    // Pending filter
    env.output = "";
    const [, outcomePending] = await node.run(new TodoState(["list", "--pending"]), env);
    expect(outcomePending).toBe("Listed");
    expect(env.lines()).toEqual([
      "[ ] #1: Task 1 (created: 2026-11-29T10:00:00.000Z)",
    ]);

    // Done filter
    env.output = "";
    const [, outcomeDone] = await node.run(new TodoState(["list", "--done"]), env);
    expect(outcomeDone).toBe("Listed");
    expect(env.lines()).toEqual([
      "[x] #2: Task 2 (created: 2026-11-29T10:05:00.000Z)",
    ]);
  });
});

describe("EditNode", () => {
  test("updates title and completion status", async () => {
    const todos: Todo[] = [
      { id: 1, title: "Old Title", completed: false, createdAt: "2026-11-29T10:00:00.000Z" },
    ];
    const env = new ScriptedEnv([], todos);
    const node = new EditNode();

    const [state, outcome] = await node.run(
      new TodoState(["edit", "1", "New Title", "--done"]),
      env
    );

    expect(outcome).toBe("Updated");
    expect(env.todos[0].title).toBe("New Title");
    expect(env.todos[0].completed).toBe(true);
    expect(env.lines()[0]).toContain('✓ Updated todo #1: [x] "New Title"');
  });

  test("toggles completion status with --toggle", async () => {
    const todos: Todo[] = [
      { id: 1, title: "Task", completed: false, createdAt: "2026-11-29T10:00:00.000Z" },
    ];
    const env = new ScriptedEnv([], todos);
    const node = new EditNode();

    await node.run(new TodoState(["edit", "1", "--toggle"]), env);
    expect(env.todos[0].completed).toBe(true);

    await node.run(new TodoState(["edit", "1", "--toggle"]), env);
    expect(env.todos[0].completed).toBe(false);
  });

  test("returns NotFound when ID does not exist", async () => {
    const env = new ScriptedEnv([], []);
    const node = new EditNode();
    const [state, outcome] = await node.run(new TodoState(["edit", "42", "Title"]), env);

    expect(outcome).toBe("NotFound");
    expect(state.exitCode).toBe(1);
    expect(env.lines()).toEqual(["Error: Todo #42 not found."]);
  });

  test("returns InvalidInput on non-numeric or missing ID", async () => {
    const env = new ScriptedEnv([], []);
    const node = new EditNode();
    const [state, outcome] = await node.run(new TodoState(["edit", "abc"]), env);

    expect(outcome).toBe("InvalidInput");
    expect(state.exitCode).toBe(1);
  });
});

describe("DeleteNode", () => {
  test("deletes target todo by ID", async () => {
    const todos: Todo[] = [
      { id: 1, title: "Task 1", completed: false, createdAt: "2026-11-29T10:00:00.000Z" },
      { id: 2, title: "Task 2", completed: true, createdAt: "2026-11-29T10:05:00.000Z" },
    ];
    const env = new ScriptedEnv([], todos);
    const node = new DeleteNode();

    const [state, outcome] = await node.run(new TodoState(["delete", "1"]), env);

    expect(outcome).toBe("Deleted");
    expect(env.todos).toHaveLength(1);
    expect(env.todos[0].id).toBe(2);
    expect(env.lines()).toEqual(["✓ Deleted todo #1"]);
  });

  test("returns NotFound when ID does not exist", async () => {
    const env = new ScriptedEnv([], []);
    const node = new DeleteNode();
    const [state, outcome] = await node.run(new TodoState(["delete", "99"]), env);

    expect(outcome).toBe("NotFound");
    expect(state.exitCode).toBe(1);
  });
});

describe("HelpNode", () => {
  test("displays help message", () => {
    const env = new ScriptedEnv();
    const node = new HelpNode();
    const [state, outcome] = node.run(new TodoState(["help"]), env);

    expect(outcome).toBe("Done");
    expect(env.lines()[0]).toBe("Usage: todo <verb> [options]");
  });
});
