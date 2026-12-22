import { type ElementType, type IElement } from "@/types/element";
import { TextFieldElement } from "../Elements/TextFieldElement";
import { useElementRuleState } from "@/store/submission/useSubmissionContext";
import { NumberFieldElement } from "../Elements/NumberFieldElement";
import { SelectFieldElement } from "../Elements/SelectFieldElement";
import { CheckboxFieldElement } from "../Elements/CheckboxFieldElement";
import { DateFieldElement } from "../Elements/DateFieldElement";
import { motion } from "motion/react";
import { elementVariants } from "./renderer.animations";
import Box from "@mui/material/Box";
import { RadioFieldElement } from "../Elements/RadioFieldElement";
import { SegmentedFieldElement } from "../Elements/SegmentedFieldElement";
import { ToggleFieldElement } from "../Elements/ToggleFieldElement";
import { UserFieldElement } from "../Elements/UserFieldElement/UserFieldElement";
import { SearchFieldElement } from "../Elements/SearchFieldElement/SearchFieldElement";
import type { ElementComponent } from "../types/ElementComponent";
import { useInteraction } from "../providers/interaction/useInteraction";

const registry = new Map<ElementType, ElementComponent>([
  ["checkbox", CheckboxFieldElement],
  ["date", DateFieldElement],
  ["number", NumberFieldElement],
  ["radio", RadioFieldElement],
  ["search", SearchFieldElement],
  ["segmented", SegmentedFieldElement],
  ["select", SelectFieldElement],
  ["text", TextFieldElement],
  ["toggle", ToggleFieldElement],
  ["user", UserFieldElement],
]);

export const ElementRenderer: React.FC<{ element: IElement }> = function ({
  element,
}) {
  const dispatch = useInteraction(element.key);
  const ruleState = useElementRuleState(element);

  const Component = registry.get(element.type);

  if (!Component) {
    return <>Element not defined!</>;
  }

  return (
    <Box
      component={motion.div}
      sx={{ width: "100%" }}
      variants={elementVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <Component element={element} ruleState={ruleState} onEvent={dispatch} />
    </Box>
  );
};
