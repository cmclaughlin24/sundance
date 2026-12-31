import { Position, type Node, type NodeProps } from "@xyflow/react";
import RemoveIcon from "@mui/icons-material/Remove";
import type { ActionNodeData } from "../FormInteractions.type";
import { ButtonHandle } from "./ButtonHandle";

type ActionNodeType = Node<ActionNodeData, "action">;

export const ActionNode: React.FC<NodeProps<ActionNodeType>> = function ({
  id,
  data,
}) {
  const handleRemove = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    // TODO: Dispatch RemoveInteraction event.
    console.log(id);
  };

  return (
    <>
      <ButtonHandle
        type="target"
        role="button"
        position={Position.Left}
        isConnectable={false}
        onClick={handleRemove}
        tabIndex={0}
        aria-label={`Remove interaction to ${data.label}`}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") {
            return;
          }
          e.preventDefault();
          handleRemove(e)
        }}
      >
        <RemoveIcon sx={{ fontSize: 14, pointerEvents: "none" }} />
      </ButtonHandle>
      {data.label}
    </>
  );
};
