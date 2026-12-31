import { useFormSnapshot } from "@/store/formDesigner";
import { getFlattenedElements } from "@/utils/form";
import Typography from "@mui/material/Typography";
import { useMemo } from "react";
import * as ArrayUtils from "@/utils/array";
import Box from "@mui/material/Box";
import { formInteractionsStyles as styles } from "./FormInteractions.styles";
import { ReactFlow, type Node, type NodeMouseHandler } from "@xyflow/react";
import { toNodes } from "./utils";
import { nodeType } from "./nodes/nodeTypes";
import "@xyflow/react/style.css";
import { NodeDetails } from "./NodeDetails/NodeDetails";
import NodeSelectionProvider, {
  useNodeSelectionContext,
  type SelectedNode,
} from "./providers/NodeSelectionProvider";
import type {
  ActionNodeData,
  InteractionNodeData,
} from "./FormInteractions.type";

const Component: React.FC = function () {
  const { onSelect } = useNodeSelectionContext();
  const { version } = useFormSnapshot();
  const { nodes, edges } = useMemo(() => {
    const elements = getFlattenedElements(version.pages);
    return toNodes(elements);
  }, [version]);

  const handleNodeClick: NodeMouseHandler<Node> = (_, node) => {
    let selected: SelectedNode | null = null;

    if (node.type === "interaction") {
      const data = node.data as InteractionNodeData;
      selected = data.selected;
    } else if (node.type === "action") {
      const data = node.data as ActionNodeData;
      selected = data.selected;
    }

    if (selected) {
      onSelect(selected);
    }
  };

  let content: React.ReactNode = (
    <Typography variant="body2">
      Add elements to the form to configure interactions
    </Typography>
  );

  if (ArrayUtils.hasLengthGreaterThan(nodes, 0)) {
    content = (
      <ReactFlow
        nodeTypes={nodeType}
        nodes={nodes}
        edges={edges}
        nodesDraggable={false}
        onNodeClick={handleNodeClick}
        fitView
      />
    );
  }

  return (
    <Box sx={styles.interactions}>
      <Box sx={styles.content}>{content}</Box>
      <Box sx={styles.details}>
        <NodeDetails />
      </Box>
    </Box>
  );
};

export const FormInteractions: React.FC = function () {
  return (
    <NodeSelectionProvider>
      <Component />
    </NodeSelectionProvider>
  );
};
