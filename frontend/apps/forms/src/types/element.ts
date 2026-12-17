import type { ElementAttributes } from "./elementAttributes";
import type { IFormObject } from "./formObject";
import type { IInteraction } from "./interaction";
import type { HasRules } from "./rule";

export type ElementType =
  | "checkbox"
  | "date"
  | "number"
  | "radio"
  | "select"
  | "segmented"
  | "text"
  | "toggle"
  | "search"
  | "user";

export interface IElement extends IFormObject, HasRules {
  description: string;
  type: ElementType;
  tags: IElementTagMapping[];
  attributes: ElementAttributes;
  interactions: IInteraction[];
}

export interface IElementTagMapping {
  tagVersionId: string;
  priority: number;
  hasStaticValue: boolean;
  staticValue: any;
}
