import type { HasPosition } from "./hasPosition";

export enum ExpressionOp {
  Equal = "equal",
  NEqual = "nequal",
  LessThan = "lt",
  GreaterThan = "gt",
  LessThanEqualTo = "lte",
  GreaterThanEqualTo = "gte",
}

export enum ExpressionJoinOp {
  And = "and",
  Or = "or",
}

export type ExprSourceType = "field" | "user_claim";

export interface ExprSource {
  type: ExprSourceType;
  key: string;
}

export interface IExpression extends HasPosition {
  source: ExprSource;
  operator: ExpressionOp;
  value: any;
  joinWithPrevious: ExpressionJoinOp;
}
