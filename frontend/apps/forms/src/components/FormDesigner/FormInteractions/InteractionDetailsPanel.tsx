import { Panel } from "@/components/layout/Panel";
import Typography from "@mui/material/Typography";

export const InteractionDetailsPanel: React.FC = function () {
  return (
    <Panel sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      <Panel.Title title="Interaction Details" />
      <Typography>
        Select an interaction in the canvas to view and edit it's properties.
      </Typography>
    </Panel>
  );
};
