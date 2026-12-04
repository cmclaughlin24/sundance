import { Border } from "@/constants/colors";
import { baseRendererStyles } from "../renderer.style";
import type { Styles } from "@/types/styles";

export const sectionInstanceStyles: Styles = {
  repeatableSection: {
    gap: "unset",
  },
  repeatableSectionContent: {
    ...baseRendererStyles,
    borderLeft: `3px solid ${Border.Primary}`,
    pl: 2.5,
    ml: 1.4,
    width: "unset",
    alignSelf: "stretch",
    gap: 2.5,
  },
  repeatableSectionActionTitle: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },
};
