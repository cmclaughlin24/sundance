import MouseIcon from "@mui/icons-material/Mouse";
import BoltIcon from "@mui/icons-material/Bolt";
import { Panel } from "@/components/layout/Panel";
import Typography from "@mui/material/Typography";
import { nodeDetails as styles } from "./NodeDetails.styles";
import { useNodeSelectionContext } from "../providers/NodeSelectionProvider";

export const NodeDetails: React.FC = function () {
  const { selected } = useNodeSelectionContext();
  let content: React.ReactNode = (
    <Typography>
      Select an interaction or action in the canvas to view and edit it's
      properties.
    </Typography>
  );

  if (selected) {
    content = (
      <>
        {selected.type === "interaction" && (
          <>
            <Panel.SectionHeader header="Interaction" icon={<MouseIcon />} />
            an interaction was selected
          </>
        )}
        {selected.type === "action" && (
          <>
            <Panel.SectionHeader header="Action" icon={<BoltIcon />} />
            an action was selected
          </>
        )}
      </>
    );
  }

  return (
    <Panel sx={styles.panel}>
      <Panel.Title title="Node Details" />
      {content}
    </Panel>
  );
};
