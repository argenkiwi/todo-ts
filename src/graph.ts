import { defineGraph, END, node, type Graph } from "anda";
import type { Console, TodoStore } from "./ports";
import type { TodoState } from "./state";
import { AddNode } from "./nodes/add";
import { DeleteNode } from "./nodes/delete";
import { DispatchNode } from "./nodes/dispatch";
import { EditNode } from "./nodes/edit";
import { HelpNode } from "./nodes/help";
import { ListNode } from "./nodes/list";

export function todoGraph<E extends Console & TodoStore>(): Graph<TodoState, E> {
  return defineGraph<TodoState, E>()({
    entry: "dispatch",
    nodes: {
      dispatch: node(() => new DispatchNode<E>(), {
        Add: "add",
        List: "list",
        Edit: "edit",
        Delete: "delete",
        Help: "help",
        Invalid: "help",
      }),
      add: node(() => new AddNode<E>(), {
        Added: END,
        InvalidInput: END,
        StoreError: END,
      }),
      list: node(() => new ListNode<E>(), {
        Listed: END,
        Empty: END,
        StoreError: END,
      }),
      edit: node(() => new EditNode<E>(), {
        Updated: END,
        NotFound: END,
        InvalidInput: END,
        StoreError: END,
      }),
      delete: node(() => new DeleteNode<E>(), {
        Deleted: END,
        NotFound: END,
        InvalidInput: END,
        StoreError: END,
      }),
      help: node(() => new HelpNode<E>(), { Done: END }),
    },
  });
}
