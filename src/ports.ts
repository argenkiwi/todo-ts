import type { Todo } from "./types";

export interface Console {
  write(text: string): void;
  writeLine(text: string): void;
  readLine(prompt?: string): Promise<string>;
  isInteractive?(): boolean;
}

export interface TodoStore {
  load(): Promise<Todo[]>;
  save(todos: Todo[]): Promise<void>;
}
