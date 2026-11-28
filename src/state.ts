import type { Todo } from "./types";

export class TodoState {
  args: string[];
  todos: Todo[] = [];
  message?: string;
  exitCode: number = 0;

  constructor(args: string[] = []) {
    this.args = args;
  }
}
