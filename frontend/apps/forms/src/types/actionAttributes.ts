import type { ValueSource } from "./valueSource";

export interface SetValueActionAttributes {
  targetElementKey: string;
  Source: ValueSource;
}

export interface ClearActionAttributes {
  targetElementKey: string;
}

export type ActionAttributes = SetValueActionAttributes | ClearActionAttributes;
