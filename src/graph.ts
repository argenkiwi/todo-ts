import { defineGraph, END, type Graph, node } from "anda";
import type { Console, TodoStore } from "./ports";
import type { TodoState } from "./state";
import defer * as add from "./nodes/add";
import defer * as del from "./nodes/delete";
import defer * as dispatch from "./nodes/dispatch";
import defer * as edit from "./nodes/edit";
import defer * as help from "./nodes/help";
import defer * as list from "./nodes/list";

export const todoGraph = <E extends Console & TodoStore>() =>
  defineGraph<TodoState, E>()({
    entry: "dispatch",
    nodes: {
      dispatch: node(() => dispatch.dispatchNode(), {
        Add: "add",
        List: "list",
        Edit: "edit",
        Delete: "delete",
        Help: "help",
        Invalid: "help",
      }),
      add: node(() => add.addNode(), {
        Added: END,
        InvalidInput: END,
        StoreError: END,
      }),
      list: node(() => list.listNode(), {
        Listed: END,
        Empty: END,
        StoreError: END,
      }),
      edit: node(() => edit.editNode(), {
        Updated: END,
        NotFound: END,
        InvalidInput: END,
        StoreError: END,
      }),
      delete: node(() => del.deleteNode(), {
        Deleted: END,
        NotFound: END,
        InvalidInput: END,
        StoreError: END,
      }),
      help: node(() => help.helpNode(), { Done: END }),
    },
  });
