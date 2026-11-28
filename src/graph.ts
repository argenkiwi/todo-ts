import { GraphBuilder, type Graph } from "anda";
import type { Console, TodoStore } from "./ports";
import { TodoState } from "./state";
import { AddNode } from "./nodes/add";
import { DeleteNode } from "./nodes/delete";
import { DispatchNode } from "./nodes/dispatch";
import { EditNode } from "./nodes/edit";
import { HelpNode } from "./nodes/help";
import { ListNode } from "./nodes/list";

export function todoGraph<E extends Console & TodoStore>(): Graph<TodoState, E> {
  const g = new GraphBuilder<TodoState, E>();

  const dispatch = g.add("dispatch", new DispatchNode<E>());
  const add = g.add("add", new AddNode<E>());
  const list = g.add("list", new ListNode<E>());
  const edit = g.add("edit", new EditNode<E>());
  const del = g.add("delete", new DeleteNode<E>());
  const help = g.add("help", new HelpNode<E>());

  g.on(dispatch, "Add", add)
    .on(dispatch, "List", list)
    .on(dispatch, "Edit", edit)
    .on(dispatch, "Delete", del)
    .on(dispatch, "Help", help)
    .on(dispatch, "Invalid", help)
    .entry(dispatch);

  return g.build();
}
