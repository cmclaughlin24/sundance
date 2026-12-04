import type { IElement } from "@/types/element";
import { useId, type KeyboardEventHandler } from "react";
import { SectionInstanceWrapper } from "./SectionInstanceWrapper";
import { sectionInstanceStyles as styles } from "./SectionInstance.style";
import Box from "@mui/material/Box";
import ExpandMore from "@mui/icons-material/ExpandMore";
import { AnimatePresence, motion } from "motion/react";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { SectionElements } from "./SectionElements";

export interface RepeatableSectionInstanceProps {
  isCollapsed: boolean;
  onCollapse: () => void;
  canRemove: boolean;
  onRemove: () => void;
  instanceLabel: string;
  elements: IElement[];
}

export const RepeatableSectionInstance: React.FC<RepeatableSectionInstanceProps> =
  function ({
    isCollapsed,
    onCollapse,
    canRemove,
    onRemove,
    instanceLabel,
    elements,
  }) {
    const contentId = useId();

    const handleKeyDown: KeyboardEventHandler<HTMLDivElement> = (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onCollapse();
      }
    };

    return (
      <SectionInstanceWrapper sx={styles["repeatableSection"]}>
        <Box
          onClick={onCollapse}
          onKeyDown={handleKeyDown}
          role="button"
          tabIndex={0}
          aria-expanded={!isCollapsed}
          aria-controls={contentId}
          sx={styles["repeatableSectionActionTitle"]}
        >
          <Box sx={{ display: 'flex' }}>
            <ExpandMore
              fontSize="medium"
              component={motion.svg}
              animate={{ rotate: isCollapsed ? -90 : 0 }}
              transition={{ type: "spring", bounce: 0.6, duration: 0.4 }}
              aria-hidden="true"
            />
            <Typography
              component="h3"
              sx={{ fontSize: "1.25rem", fontWeight: 600 }}
            >
              {instanceLabel}
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="secondary"
            type="button"
            onClick={onRemove}
            disabled={!canRemove}
          >
            Remove
          </Button>
        </Box>
        <AnimatePresence initial={false}>
          {!isCollapsed && (
            <Box
              component={motion.div}
              id={contentId}
              key="content"
              initial={{ height: 0, opacity: 0, marginTop: 0 }}
              exit={{ height: 0, opacity: 0, marginTop: 0 }}
              animate={{ height: "auto", opacity: 1, marginTop: "20px" }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              sx={styles["repeatableSectionContent"]}
            >
              <SectionElements elements={elements} />
            </Box>
          )}
        </AnimatePresence>
      </SectionInstanceWrapper>
    );
  };
