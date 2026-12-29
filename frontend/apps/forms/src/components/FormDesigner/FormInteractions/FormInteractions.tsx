import { useFormSnapshot } from "@/store/formDesigner";
import { getFlattenedElements } from "@/utils/form";
import Typography from "@mui/material/Typography";
import { useMemo } from "react";
import * as ArrayUtils from "@/utils/array";
import Box from "@mui/material/Box";
import { formInteractionsStyles as styles } from "./FormInteractions.styles";
import { ReactFlow } from "@xyflow/react";
import { InteractionDetailsPanel } from "./InteractionDetailsPanel";
import { toNodes } from "./utils";
import { nodeType } from "./nodes/nodeTypes";
import "@xyflow/react/style.css";

export const FormInteractions: React.FC = function () {
  const { version } = useFormSnapshot();
  const { nodes, edges } = useMemo(() => {
    const elements = getFlattenedElements(version.pages);
    return toNodes(elements);
  }, [version]);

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
        fitView
      />
    );
  }

  return (
    <Box sx={styles.interactions}>
      <Box sx={styles.content}>{content}</Box>
      <Box sx={styles.details}>
        <InteractionDetailsPanel />
      </Box>
    </Box>
  );
};
