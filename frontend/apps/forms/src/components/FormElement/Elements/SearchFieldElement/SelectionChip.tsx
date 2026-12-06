import { Border } from "@/constants/colors";
import type { ILookup } from "@/types/data";
import type { Styles } from "@/types/styles";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import CloseIcon from "@mui/icons-material/Close";

const styles: Styles = {
  chip: {
    px: 1,
    py: 0.75,
    borderRadius: "16px",
    border: `1px solid ${Border.Primary}`,
    opacity: 1,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 0.5,
  },
  text: {
    flex: 1,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  removeBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    p: 0,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: 400,
    color: "black",
    lineHeight: 1,
    minWidth: "1rem",
    transition: "opacity 0.2x, ease-in-out",
    "&hover": { opacity: 0.7 },
  },
};

export interface SelectionChipProps {
  option: ILookup;
  readonly?: boolean;
  onRemove: (value: ILookup) => void;
}

export const SelectionChip: React.FC<SelectionChipProps> = function ({
  option,
  readonly,
  onRemove,
}) {
  return (
    <Box sx={styles.chip} data-testid={`selection-option-${option.value}`}>
      <Typography sx={styles.text}>{option.label}</Typography>
      {!readonly && (
        <Box
          component="button"
          type="button"
          onClick={() => onRemove(option)}
          sx={styles.removeBtn}
          aria-label={`Remove ${option.label}`}
          data-testid={`selection-option-${option.value}-remove0-btn`}
        >
          <CloseIcon sx={{ fontSize: 16 }} />
        </Box>
      )}
    </Box>
  );
};
