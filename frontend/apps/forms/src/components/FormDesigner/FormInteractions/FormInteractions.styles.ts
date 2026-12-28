import { Border } from "@/constants/colors";
import type { Styles } from "@/types/styles";

export const formInteractionsStyles: Styles = {
  interactions: {
    display: "grid",
    gridTemplateColumns: "auto minmax(296px, 28rem)",
    border: `1px solid ${Border.Primary}`,
    height: "100%",
  },
  details: {
    borderLeft: `1px solid ${Border.Primary}`,
  },
};
