import { useCallback, useContext } from "react";
import { InteractionContext } from "./InteractionProvider";
import { useSectionInstance } from "@/store/submission/sectionInstanceContext";
import type { ElementEvent } from "../../types/ElementComponent";

export function useInteraction(
  elementKey: string,
): (event: ElementEvent) => void {
  const { sectionId, instanceId } = useSectionInstance();
  const dispatcher = useContext(InteractionContext);

  if (!dispatcher) {
    throw new Error("useInteraction be used within InteractionContext");
  }

  return useCallback(
    (event: ElementEvent) =>
      dispatcher({ sectionId, instanceId, elementKey, event }),
    [dispatcher, sectionId, instanceId, elementKey],
  );
}
