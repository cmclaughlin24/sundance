import type { IElement } from "@/types/element";
import type { IInteraction, InteractionTrigger } from "@/types/interaction";
import * as ArrayUtils from "./array";

export function getElementInteractions(
  element: IElement,
  trigger: InteractionTrigger,
): IInteraction[] {
  if (!element || !ArrayUtils.hasLengthGreaterThan(element.interactions, 0)) {
    return [];
  }

  return element.interactions.filter((i) => i.trigger === trigger);
}
