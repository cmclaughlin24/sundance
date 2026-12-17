import type { ValueSource } from "./valueSource";

export interface SetValueActionAttributes {
  TargetElementKey: string;
  Source: ValueSource;
}

export interface ClearActionAttributes {
  TargetElementKey: string;
}

export type ActionAttributes = SetValueActionAttributes | ClearActionAttributes;
