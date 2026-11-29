import { defineGraph, END, node, type Graph } from "anda";
import type { Console, TodoStore } from "./ports";
import type { TodoState } from "./state";
import defer * as add from "./nodes/add";
import defer * as del from "./nodes/delete";
import defer * as dispatch from "./nodes/dispatch";
import defer * as edit from "./nodes/edit";
import defer * as help from "./nodes/help";
import defer * as list from "./nodes/list";

export function todoGraph<E extends Console & TodoStore>(): Graph<TodoState, E> {
  return defineGraph<TodoState, E>()({
    entry: "dispatch",
    nodes: {
      dispatch: node(() => new dispatch.DispatchNode<E>(), {
        Add: "add",
        List: "list",
        Edit: "edit",
        Delete: "delete",
        Help: "help",
        Invalid: "help",
      }),
      add: node(() => new add.AddNode<E>(), {
        Added: END,
        InvalidInput: END,
        StoreError: END,
      }),
      list: node(() => new list.ListNode<E>(), {
        Listed: END,
        Empty: END,
        StoreError: END,
      }),
      edit: node(() => new edit.EditNode<E>(), {
        Updated: END,
        NotFound: END,
        InvalidInput: END,
        StoreError: END,
      }),
      delete: node(() => new del.DeleteNode<E>(), {
        Deleted: END,
        NotFound: END,
        InvalidInput: END,
        StoreError: END,
      }),
      help: node(() => new help.HelpNode<E>(), { Done: END }),
    },
  });
}
