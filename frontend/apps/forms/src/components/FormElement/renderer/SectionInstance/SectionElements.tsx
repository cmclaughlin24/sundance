import type { IElement } from "@/types/element";
import { AnimatePresence } from "motion/react";
import { ElementRenderer } from "../ElementRenderer";

export const SectionElements: React.FC<{ elements: IElement[] }> = function ({
  elements,
}) {
  return (
    <AnimatePresence initial={false}>
      {elements.map((element) => (
        <ElementRenderer element={element} key={element.id} />
      ))}
    </AnimatePresence>
  );
};
