import * as readline from "node:readline/promises";
import type { Console, TodoStore } from "../ports";
import type { Todo } from "../types";

export class SystemEnv implements Console, TodoStore {
  private rl?: readline.Interface;
  private filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath ?? process.env.ANDA_TODO_FILE ?? "./todos.json";
  }

  write(text: string): void {
    process.stdout.write(text);
  }

  writeLine(text: string): void {
    process.stdout.write(text + "\n");
  }

  async readLine(prompt: string = ""): Promise<string> {
    if (!this.rl) {
      this.rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });
    }
    try {
      const line = await this.rl.question(prompt);
      return line.trim();
    } catch {
      return "";
    }
  }

  isInteractive(): boolean {
    return Boolean(process.stdin.isTTY);
  }

  async load(): Promise<Todo[]> {
    try {
      const file = Bun.file(this.filePath);
      if (!(await file.exists())) {
        return [];
      }
      const text = await file.text();
      if (!text.trim()) {
        return [];
      }
      return JSON.parse(text) as Todo[];
    } catch (err) {
      throw new Error(`Failed to load todos from ${this.filePath}: ${err}`);
    }
  }

  async save(todos: Todo[]): Promise<void> {
    try {
      await Bun.write(this.filePath, JSON.stringify(todos, null, 2) + "\n");
    } catch (err) {
      throw new Error(`Failed to save todos to ${this.filePath}: ${err}`);
    }
  }

  close(): void {
    this.rl?.close();
  }
}
