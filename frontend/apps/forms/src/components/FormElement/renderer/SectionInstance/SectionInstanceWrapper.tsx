import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";
import { motion } from "motion/react";
import { sectionVariants } from "../renderer.animations";
import { mergeSx } from "merge-sx";
import { rendererStyles } from "../renderer.style";

export const SectionInstanceWrapper: React.FC<
  React.PropsWithChildren<{ sx?: SxProps<Theme> }>
> = function ({ children, sx }) {
  return (
    <Box
      component={motion.section}
      variants={sectionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      sx={mergeSx(rendererStyles["section"], sx)}
    >
      {children}
    </Box>
  );
};
