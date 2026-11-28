export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

export type DispatchOutcome =
  | "Add"
  | "List"
  | "Edit"
  | "Delete"
  | "Help"
  | "Invalid";

export type AddOutcome = "Added" | "InvalidInput" | "StoreError";

export type ListOutcome = "Listed" | "Empty" | "StoreError";

export type EditOutcome =
  | "Updated"
  | "NotFound"
  | "InvalidInput"
  | "StoreError";

export type DeleteOutcome =
  | "Deleted"
  | "NotFound"
  | "InvalidInput"
  | "StoreError";

export type HelpOutcome = "Done";
