import type { Console, TodoStore } from "../ports";
import type { Todo } from "../types";

export class ScriptedEnv implements Console, TodoStore {
  private inputQueue: string[];
  output: string = "";
  todos: Todo[] = [];
  shouldFailLoad: boolean = false;
  shouldFailSave: boolean = false;
  interactive: boolean;

  constructor(
    inputs: string[] = [],
    initialTodos: Todo[] = [],
    interactive: boolean = true
  ) {
    this.inputQueue = [...inputs];
    this.todos = JSON.parse(JSON.stringify(initialTodos));
    this.interactive = interactive;
  }

  lines(): string[] {
    if (this.output.length === 0) return [];
    const lines = this.output.split("\n");
    if (lines.length > 0 && lines[lines.length - 1] === "") {
      lines.pop();
    }
    return lines;
  }

  write(text: string): void {
    this.output += text;
  }

  writeLine(text: string): void {
    this.output += text + "\n";
  }

  async readLine(prompt: string = ""): Promise<string> {
    if (prompt) {
      this.output += prompt;
    }
    return this.inputQueue.shift() ?? "";
  }

  isInteractive(): boolean {
    return this.interactive;
  }

  async load(): Promise<Todo[]> {
    if (this.shouldFailLoad) {
      throw new Error("Simulated storage load error");
    }
    return JSON.parse(JSON.stringify(this.todos));
  }

  async save(todos: Todo[]): Promise<void> {
    if (this.shouldFailSave) {
      throw new Error("Simulated storage save error");
    }
    this.todos = JSON.parse(JSON.stringify(todos));
  }
}
