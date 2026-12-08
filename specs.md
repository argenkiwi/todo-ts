# Program Specifications

This program is a command-line interface (CLI) for managing todo items with `add`, `list`, `edit`, and `delete` verbs, modeled as an Anda graph.

## Nodes

### Dispatch
- Initial node of the application.
- Inspects CLI arguments to determine the desired verb.
- If the verb is `add`, transitions to `ADD`.
- If the verb is `list`, transitions to `LIST`.
- If the verb is `edit`, transitions to `EDIT`.
- If the verb is `delete` or `rm`, transitions to `DELETE`.
- If the verb is `help`, `--help`, or `-h`, transitions to `HELP`.
- If the verb is unknown or omitted, displays an error message and transitions to `HELP`.

### Add
- Extracts the todo title from arguments, or prompts interactively via `Console.readLine` if arguments are empty and stdin is interactive.
- If the title is empty or whitespace-only, displays an error message and terminates with `InvalidInput`.
- Loads existing todos from `TodoStore`.
- Assigns the next sequential integer ID (`max(existing IDs) + 1`, or `1` if empty).
- Appends the new todo with `completed: false` and current ISO 8601 timestamp.
- Persists the updated list via `TodoStore.save`.
- Displays a success confirmation message (`✓ Added todo #<id>: "<title>"`) and terminates with `Added`.
- If storage operations fail, displays an error message and terminates with `StoreError`.

### List
- Loads todos from `TodoStore`.
- If there are no todos, displays "No todos found." and terminates with `Empty`.
- Evaluates optional filter flags (`--all`, `--done`, `--pending`).
- Formats and displays each matching todo:
  - `[ ] #1: Buy milk (created: 2026-11-29T10:00:00.000Z)`
  - `[x] #2: Read documentation (created: 2026-11-29T10:05:00.000Z)`
- If a filter matches no items, displays "No matching todos found."
- Terminates with `Listed`.
- If storage operations fail, displays an error message and terminates with `StoreError`.

### Edit
- Reads the target todo ID and modification parameters from arguments.
- If the ID is missing or not a valid positive integer, displays an error message and terminates with `InvalidInput`.
- Looks up the todo by ID in `TodoStore`. If not found, displays `Todo #<id> not found.` and terminates with `NotFound`.
- Updates the title if a new title string is provided.
- Updates completion status if `--done`, `--pending`, or `--toggle` flags are provided.
- Persists the updated list via `TodoStore.save`.
- Displays a confirmation message (`✓ Updated todo #<id>`) and terminates with `Updated`.
- If storage operations fail, displays an error message and terminates with `StoreError`.

### Delete
- Reads the target todo ID from arguments.
- If the ID is missing or not a valid positive integer, displays an error message and terminates with `InvalidInput`.
- Looks up the todo by ID in `TodoStore`. If not found, displays `Todo #<id> not found.` and terminates with `NotFound`.
- Removes the todo from the list.
- Persists the updated list via `TodoStore.save`.
- Displays a confirmation message (`✓ Deleted todo #<id>`) and terminates with `Deleted`.
- If storage operations fail, displays an error message and terminates with `StoreError`.

### Help
- Displays command usage, available verbs, and option flags.
- Terminates with `Done`.

## Shared State

The shared state consists of:
- `args`: Array of string CLI arguments passed to the program (`process.argv.slice(2)`).
- `todos`: Cached array of todo items loaded from the store.
- `message`: Optional status or error message output by nodes.
- `exitCode`: Process exit code (0 for success, non-zero for error).
