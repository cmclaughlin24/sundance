import type { Node, NodeProps } from "@xyflow/react";
import type { ActionNodeData } from "../FormInteractions.type";

type ActionNodeType = Node<ActionNodeData, "action">;

export const ActionNode: React.FC<NodeProps<ActionNodeType>> = function ({
  id,
  data,
}) {};
