import type { SxProps, Theme } from "@mui/material/styles";
import type { Styles } from "@/types/styles";

export const baseRendererStyles: SxProps<Theme> = {
  display: "flex",
  flexDirection: "column",
  alignItems: "start",
  gap: 5,
};

export const rendererStyles: Styles = {
  form: {
    ...baseRendererStyles,
    maxWidth: "868px",
    position: "relative",
    flex: 1,
    padding: 6.5,
    paddingBottom: 0,
    minHeight: 0,
    mx: "auto",
  },
  page: { ...baseRendererStyles, width: "100%" },
  section: { ...baseRendererStyles, width: "100%" },
  repeatableSectionInstanceTitle: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
};
