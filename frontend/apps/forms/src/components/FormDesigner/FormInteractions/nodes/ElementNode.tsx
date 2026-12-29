import { Position, type Node, type NodeProps } from "@xyflow/react";
import type { ElementNodeData } from "../FormInteractions.type";
import AddIcon from "@mui/icons-material/Add";
import { useFormDesignerDispatch } from "@/store/formDesigner";
import { ButtonHandle } from "./ButtonHandle";

type ElementNodeType = Node<ElementNodeData, "element">;

export const ElementNode: React.FC<NodeProps<ElementNodeType>> = function ({
  id,
  data,
}) {
  const { dispatch } = useFormDesignerDispatch();

  const handleAddInteraction = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    // TODO: Dispatch AddInteraction event.
    console.log(id);
  };

  return (
    <>
      {data.label}
      <ButtonHandle
        type="source"
        role="button"
        position={Position.Right}
        isConnectable={false}
        onClick={handleAddInteraction}
        tabIndex={0}
        aria-label={`Add interaction to ${data.label}`}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") {
            return;
          }
          e.preventDefault();
          handleAddInteraction(e);
        }}
      >
        <AddIcon sx={{ fontSize: 14, pointerEvents: "none" }} />
      </ButtonHandle>
    </>
  );
};
