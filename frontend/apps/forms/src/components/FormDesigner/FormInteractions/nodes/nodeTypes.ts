import type { NodeTypes } from "@xyflow/react";
import { ElementNode } from "./ElementNode";
import { InteractionNode } from "./InteractionNode";
import { ActionNode } from "./ActionNode";

export const nodeType: NodeTypes = {
  element: ElementNode,
  interaction: InteractionNode,
  action: ActionNode,
};
