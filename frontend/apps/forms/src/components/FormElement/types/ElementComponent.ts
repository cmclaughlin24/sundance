import type { IElement } from "@/types/element";
import type { IRuleState } from "@/types/rule";
import type { InteractionTrigger } from "@/types/interaction";

export interface SelectEvent {
  type: Extract<InteractionTrigger, "select">;
  value: any;
  selected: Record<string, any>;
}

export interface ChangeEvent {
  type: Extract<InteractionTrigger, "change">;
  value: any;
}

export interface ClearEvent {
  type: Extract<InteractionTrigger, "clear">;
}

export type ElementEvent = SelectEvent | ChangeEvent | ClearEvent;

export type ElementComponent = React.FC<{
  element: IElement;
  ruleState: IRuleState;
  onEvent: (event: ElementEvent) => void;
}>;
