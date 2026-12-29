import { Position, type Node, type NodeProps } from "@xyflow/react";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import type { InteractionNodeData } from "../FormInteractions.type";
import { useFormDesignerDispatch } from "@/store/formDesigner";
import { ButtonHandle } from "./ButtonHandle";

type InteractionNodeType = Node<InteractionNodeData, "interaction">;

export const InteractionNode: React.FC<NodeProps<InteractionNodeType>> =
  function ({ id, data }) {
    const { dispatch } = useFormDesignerDispatch();

    const handleAddAction = (e: React.SyntheticEvent) => {
      e.stopPropagation();
      // TODO: Dispatch AddAction event.
      console.log(id);
    };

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
          onClick={handleAddAction}
          tabIndex={0}
          aria-label={`Remove interaction to ${data.label}`}
          onKeyDown={(e) => {
            if (e.key !== "Enter" && e.key !== " ") {
              return;
            }
            e.preventDefault();
            handleAddAction(e);
          }}
        >
          <RemoveIcon sx={{ fontSize: 14, pointerEvents: "none" }} />
        </ButtonHandle>
        {data.label}
        <ButtonHandle
          type="source"
          role="button"
          position={Position.Right}
          isConnectable={false}
          onClick={handleAddAction}
          tabIndex={0}
          aria-label={`Add action to ${data.label}`}
          onKeyDown={(e) => {
            if (e.key !== "Enter" && e.key !== " ") {
              return;
            }
            e.preventDefault();
            handleAddAction(e);
          }}
        >
          <AddIcon sx={{ fontSize: 14, pointerEvents: "none" }} />
        </ButtonHandle>
      </>
    );
  };
