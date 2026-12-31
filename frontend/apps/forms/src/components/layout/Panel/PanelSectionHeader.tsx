import { Border } from "@/constants/colors";
import type { Styles } from "@/types/styles";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

const styles: Styles = {
  panelSectionHeader: {
    display: "flex",
    alignItems: "center",
    gap: 1,
    py: 2.5,
    borderTop: `1px solid ${Border.Primary}`,
    borderBottom: `1px solid ${Border.Primary}`,
  },
  label: {
    fontWeight: 600,
  },
};

export const PanelSectionHeader: React.FC<{
  header: string;
  icon?: React.ReactNode;
}> = function ({ header, icon }) {
  return (
    <Box sx={styles.panelSectionHeader}>
      {icon}
      <Typography component="h4" sx={styles.title}>
        {header}
      </Typography>
    </Box>
  );
};
