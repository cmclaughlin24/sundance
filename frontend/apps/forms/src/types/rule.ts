import type { ICondition } from "./condition";

export type RuleType = "visible" | "required" | "readonly";

export interface IRule extends ICondition {
  id: string;
  type: RuleType;
}

export interface HasRules {
  rules: IRule[];
}

export interface IRuleState {
  required: boolean;
  readonly: boolean;
  visible: boolean;
}

export type RuleParentType = "element" | "section" | "page";

export interface IFlatRule extends IRule {
  parentId?: string;
  parentType?: RuleParentType;
}
