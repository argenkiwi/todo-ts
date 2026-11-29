import { describe, expect, test } from "bun:test";
import { ScriptedEnv } from "../src/env/scripted";
import { addNode } from "../src/nodes/add";
import { deleteNode } from "../src/nodes/delete";
import { dispatchNode } from "../src/nodes/dispatch";
import { editNode } from "../src/nodes/edit";
import { helpNode } from "../src/nodes/help";
import { listNode } from "../src/nodes/list";
import { TodoState } from "../src/state";
import type { Todo } from "../src/types";

describe("DispatchNode", () => {
  test("routes known verbs", () => {
    const env = new ScriptedEnv();
    const node = dispatchNode();

    expect(node(new TodoState(["add", "Task"]), env)[1]).toBe("Add");
    expect(node(new TodoState(["list"]), env)[1]).toBe("List");
    expect(node(new TodoState(["ls"]), env)[1]).toBe("List");
    expect(node(new TodoState(["edit", "1"]), env)[1]).toBe("Edit");
    expect(node(new TodoState(["delete", "1"]), env)[1]).toBe("Delete");
    expect(node(new TodoState(["rm", "1"]), env)[1]).toBe("Delete");
    expect(node(new TodoState(["help"]), env)[1]).toBe("Help");
    expect(node(new TodoState([]), env)[1]).toBe("Help");
  });

  test("handles unknown verb with error and Invalid outcome", () => {
    const env = new ScriptedEnv();
    const node = dispatchNode();
    const [state, outcome] = node(new TodoState(["foobar"]), env);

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
    const node = addNode();
    const [state, outcome] = await node(new TodoState(["add", "Buy", "milk"]), env);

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
    const node = addNode();
    const [state, outcome] = await node(new TodoState(["add"]), env);

    expect(outcome).toBe("Added");
    expect(env.todos[0].title).toBe("Interactive Task");
  });

  test("fails on empty title when non-interactive or prompt empty", async () => {
    const env = new ScriptedEnv([], [], false);
    const node = addNode();
    const [state, outcome] = await node(new TodoState(["add"]), env);

    expect(outcome).toBe("InvalidInput");
    expect(state.exitCode).toBe(1);
    expect(env.lines()).toEqual(["Error: Todo title cannot be empty."]);
  });

  test("handles store load error", async () => {
    const env = new ScriptedEnv();
    env.shouldFailLoad = true;
    const node = addNode();
    const [state, outcome] = await node(new TodoState(["add", "Task"]), env);

    expect(outcome).toBe("StoreError");
    expect(state.exitCode).toBe(1);
    expect(env.lines()[0]).toContain("Error loading todos");
  });

  test("handles store save error", async () => {
    const env = new ScriptedEnv();
    env.shouldFailSave = true;
    const node = addNode();
    const [state, outcome] = await node(new TodoState(["add", "Task"]), env);

    expect(outcome).toBe("StoreError");
    expect(state.exitCode).toBe(1);
    expect(env.lines()[0]).toContain("Error saving todos");
  });
});

describe("ListNode", () => {
  test("reports when no todos exist", async () => {
    const env = new ScriptedEnv([], []);
    const node = listNode();
    const [state, outcome] = await node(new TodoState(["list"]), env);

    expect(outcome).toBe("Empty");
    expect(env.lines()).toEqual(["No todos found."]);
  });

  test("lists todos and respects status filters", async () => {
    const todos: Todo[] = [
      { id: 1, title: "Task 1", completed: false, createdAt: "2026-11-29T10:00:00.000Z" },
      { id: 2, title: "Task 2", completed: true, createdAt: "2026-11-29T10:05:00.000Z" },
    ];
    const env = new ScriptedEnv([], todos);
    const node = listNode();

    // All
    const [, outcomeAll] = await node(new TodoState(["list"]), env);
    expect(outcomeAll).toBe("Listed");
    expect(env.lines()).toEqual([
      "[ ] #1: Task 1 (created: 2026-11-29T10:00:00.000Z)",
      "[x] #2: Task 2 (created: 2026-11-29T10:05:00.000Z)",
    ]);

    // Pending filter
    env.output = "";
    const [, outcomePending] = await node(new TodoState(["list", "--pending"]), env);
    expect(outcomePending).toBe("Listed");
    expect(env.lines()).toEqual([
      "[ ] #1: Task 1 (created: 2026-11-29T10:00:00.000Z)",
    ]);

    // Done filter
    env.output = "";
    const [, outcomeDone] = await node(new TodoState(["list", "--done"]), env);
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
    const node = editNode();

    const [state, outcome] = await node(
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
    const node = editNode();

    await node(new TodoState(["edit", "1", "--toggle"]), env);
    expect(env.todos[0].completed).toBe(true);

    await node(new TodoState(["edit", "1", "--toggle"]), env);
    expect(env.todos[0].completed).toBe(false);
  });

  test("returns NotFound when ID does not exist", async () => {
    const env = new ScriptedEnv([], []);
    const node = editNode();
    const [state, outcome] = await node(new TodoState(["edit", "42", "Title"]), env);

    expect(outcome).toBe("NotFound");
    expect(state.exitCode).toBe(1);
    expect(env.lines()).toEqual(["Error: Todo #42 not found."]);
  });

  test("returns InvalidInput on non-numeric or missing ID", async () => {
    const env = new ScriptedEnv([], []);
    const node = editNode();
    const [state, outcome] = await node(new TodoState(["edit", "abc"]), env);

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
    const node = deleteNode();

    const [state, outcome] = await node(new TodoState(["delete", "1"]), env);

    expect(outcome).toBe("Deleted");
    expect(env.todos).toHaveLength(1);
    expect(env.todos[0].id).toBe(2);
    expect(env.lines()).toEqual(["✓ Deleted todo #1"]);
  });

  test("returns NotFound when ID does not exist", async () => {
    const env = new ScriptedEnv([], []);
    const node = deleteNode();
    const [state, outcome] = await node(new TodoState(["delete", "99"]), env);

    expect(outcome).toBe("NotFound");
    expect(state.exitCode).toBe(1);
  });
});

describe("HelpNode", () => {
  test("displays help message", () => {
    const env = new ScriptedEnv();
    const node = helpNode();
    const [state, outcome] = node(new TodoState(["help"]), env);

    expect(outcome).toBe("Done");
    expect(env.lines()[0]).toBe("Usage: todo <verb> [options]");
  });
});
