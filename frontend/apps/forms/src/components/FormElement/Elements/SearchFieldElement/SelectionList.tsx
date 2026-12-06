import type { Styles } from "@/types/styles";
import * as ArrayUtils from "@/utils/array";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

const styles: Styles = {
  countText: {
    fontWeight: 600,
  },
  list: {
    display: "flex",
    flexWrap: "wrap",
    gap: 1,
  },
  clearBtn: {
    display: "inline-block",
    background: "none",
    border: "none",
    cursor: "pointer",
    px: 0.5,
    py: 1,
    ml: 1,
    color: "#6048AD",
    fontWeight: 600,
    textDecoration: "underline",
    transition: "color 0.2s ease-in-out",
    "&:hover": {
      color: "#4A3889",
    },
  },
};

export interface SelectionListProps<T> {
  items: T[];
  readonly?: boolean;
  children: (item: T) => React.ReactNode;
  onClear: () => void;
}

export function SelectionList<T>({
  items,
  readonly,
  children,
  onClear,
}: SelectionListProps<T>) {
  if (!ArrayUtils.hasLengthGreaterThan(items, 0)) {
    return undefined;
  }

  return (
    <>
      <Box>
        <Typography variant="body2" sx={styles.countText}>
          {items.length} item(s) selected
        </Typography>
        {!readonly && (
          <Box
            component="button"
            onClick={onClear}
            sx={styles.clearBtn}
            type="button"
            data-testid="selection-list-clear-btn"
          >
            Remove all
          </Box>
        )}
        <Box sx={styles.list}>{items.map((i) => children(i))}</Box>
      </Box>
    </>
  );
}
