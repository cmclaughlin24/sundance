import type { Action } from "./action";
import type { ICondition } from "./condition";
import type { HasPosition } from "./hasPosition";

export type InteractionTrigger = "change" | "select" | "clear";

export interface IInteraction extends HasPosition {
  id: string;
  trigger: InteractionTrigger;
  condition?: ICondition;
  actions: Action[]
}
