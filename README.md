# todo-ts

A small command-line todo manager, built as an [Anda](https://github.com/argenkiwi/anda-ts) graph and run on [Bun](https://bun.com).

[Features](#features) · [Getting started](#getting-started) · [Usage](#usage) · [How it works](#how-it-works) · [Development](#development)

## Features

- Add, list, edit and delete todo items from the terminal
- Filter by status and toggle completion
- Interactive prompts when a title is omitted
- Plain JSON storage, with a configurable file location
- Each command is an isolated graph node, so the whole program is easy to test with scripted I/O

## Getting started

**Prerequisites:** [Bun](https://bun.com)

```bash
git clone git@github.com:argenkiwi/todo-ts.git
cd todo-ts
bun install
bun run todo help
```

To use it as a `todo` command anywhere, link it:

```bash
bun link
todo help
```

## Usage

```text
todo <verb> [options]
```

| Command                                | Description                                  |
| -------------------------------------- | -------------------------------------------- |
| `add <title>`                          | Add a new todo                               |
| `list [--all\|--done\|--pending]`      | List todos (alias: `ls`)                     |
| `edit <id> [title] [--done\|--pending\|--toggle]` | Change a todo's title or status   |
| `delete <id>`                          | Delete a todo (aliases: `rm`, `del`)         |
| `help`                                 | Show usage (also `--help`, `-h`)             |

```bash
$ todo add "Buy groceries"
✓ Added todo #1: "Buy groceries"

$ todo edit 1 "Buy oat milk" --done
✓ Updated todo #1: [x] "Buy oat milk"

$ todo list
[x] #1: Buy oat milk (created: 2026-11-29T10:00:00.000Z)

$ todo delete 1
✓ Deleted todo #1
```

> [!TIP]
> Run `add` or `edit <id>` with no arguments in an interactive terminal and you'll be prompted for the title.

Errors (unknown verb, invalid or missing ID, unreadable storage) are printed to the console and set a non-zero exit code.

### Configuration

| Variable         | Default         | Description                    |
| ---------------- | --------------- | ------------------------------ |
| `ANDA_TODO_FILE` | `./todos.json`  | Path of the JSON storage file  |

> [!NOTE]
> Todos are stored relative to the current directory by default, so running the command from different folders gives you separate lists.

## How it works

The program is a graph of small nodes. `dispatch` reads the first argument and routes to the matching verb node; each node returns an outcome (such as `Added`, `NotFound` or `StoreError`) that the graph maps to the next node or to `END`.

```text
dispatch ──► add     ──► END
         ├─► list    ──► END
         ├─► edit    ──► END
         ├─► delete  ──► END
         └─► help    ──► END   (also reached on unknown verbs)
```

Nodes depend only on two ports, `Console` and `TodoStore` (`src/ports.ts`), so the same graph runs against the real system environment or a scripted one in tests.

```text
src/
├── main.ts       # Entry point
├── graph.ts      # Graph definition and outcome routing
├── nodes/        # dispatch, add, list, edit, delete, help
├── ports.ts      # Console and TodoStore interfaces
├── env/          # System (stdin/stdout + JSON file) and scripted environments
├── state.ts      # Shared state
└── types.ts      # Todo and outcome types
specs/todo.md     # Behavioural specification of each node
```

See [`specs/todo.md`](specs/todo.md) for the full specification.

## Development

```bash
bun test
```

Tests live in `test/` and drive the graph through the scripted environment, with no real terminal or disk access.
