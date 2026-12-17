import type {
  ClearActionAttributes,
  SetValueActionAttributes,
} from "./actionAttributes";
import type { HasPosition } from "./hasPosition";

interface BaseAction extends HasPosition {
  id: string;
}

export interface SetValueAction extends BaseAction {
  type: "set_value";
  attributes: SetValueActionAttributes;
}

export interface ClearValueAction extends BaseAction {
  type: "clear_value";
  attributes: ClearActionAttributes;
}

export type Action = SetValueAction | ClearValueAction;
