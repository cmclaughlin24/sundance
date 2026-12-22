import { type IRule, type IRuleState } from "@/types/rule";
import { sortPositioned } from "./position";
import type { IPage } from "@/types/page";
import type { SectionInstanceState } from "@/store/submission/SectionInstanceState";
import * as ArrayUtils from "@/utils/array";
import {
  ExpressionJoinOp,
  ExpressionOp,
  type ExprSourceType,
  type IExpression,
} from "@/types/expression";
import type { ICondition } from "@/types/condition";

type EvaluatorFn = (fieldValue: any, target: any) => boolean;

const evaluatorRegistry = new Map<ExpressionOp, EvaluatorFn>([
  [ExpressionOp.Equal, (a, b) => a === b],
  [ExpressionOp.NEqual, (a, b) => a !== b],
  [ExpressionOp.LessThan, (a, b) => a < b],
  [ExpressionOp.GreaterThan, (a, b) => a > b],
  [ExpressionOp.LessThanEqualTo, (a, b) => a <= b],
  [ExpressionOp.GreaterThanEqualTo, (a, b) => a >= b],
]);

export type EvalNamespace = Record<string, any>;

export type EvalContext = Partial<Record<ExprSourceType, EvalNamespace>>;

export function buildFieldEvalNamespace(
  pages: IPage[] | null,
  formValues: Record<string, SectionInstanceState[]>,
): EvalNamespace {
  const namespace: EvalNamespace = {};

  if (!pages || pages.length === 0) {
    return namespace;
  }

  pageLoop: for (const page of pages) {
    if (!page.sections) {
      continue pageLoop;
    }

    sectionLoop: for (const section of page.sections) {
      if (!section.elements) {
        continue sectionLoop;
      }

      const instances = formValues[section.id];

      if (!ArrayUtils.hasLengthGreaterThan(instances, 0)) {
        continue sectionLoop;
      }

      for (const element of section.elements) {
        if (ArrayUtils.hasExactLength(instances, 1)) {
          namespace[element.key] = instances[0].getValue(element.id);
        } else {
          namespace[element.key] = instances.map((i) => i.getValue(element.id));
        }
      }
    }
  }

  return namespace;
}

export function applyOverrides(
  ctx: EvalContext,
  overrides?: EvalContext,
): EvalContext {
  if (!overrides) {
    return ctx;
  }

  const merged: EvalContext = { ...ctx };
  const entries = Object.entries(overrides) as [
    keyof EvalContext,
    Record<string, any>,
  ][];

  for (const [source, values] of entries) {
    merged[source] = { ...ctx[source], ...values };
  }

  return merged;
}

export function evaluateRules(
  rules: IRule[],
  evalCtx: EvalContext,
  defaultState?: Partial<IRuleState>,
): Readonly<IRuleState> {
  let state: IRuleState = {
    readonly: false,
    required: false,
    visible: true,
  };

  if (defaultState) {
    state = { ...state, ...defaultState };
  }

  if (!ArrayUtils.hasLengthGreaterThan(rules, 0)) {
    return state;
  }

  for (const rule of rules) {
    const result = evaluateCondition(rule, evalCtx);

    switch (rule.type) {
      case "visible":
        state.visible = result;
        break;
      case "required":
        state.required = result;
        break;
      case "readonly":
        state.readonly = result;
        break;
    }
  }

  return state;
}

export function evaluateCondition(
  condition: ICondition,
  evalCtx: EvalContext,
): boolean {
  const expressions = sortPositioned(condition.expressions);
  let result = false;
  let ctx = evalCtx ?? {};

  for (let i = 0; i < expressions.length; i++) {
    const exp = expressions[i];
    const exprResult = evaluateExpression(exp, ctx);

    if (i === 0) {
      result = exprResult;
      continue;
    }

    result = applyJoinOp(result, exprResult, exp);
  }

  return result;
}

function evaluateExpression(exp: IExpression, evalCtx: EvalContext): boolean {
  const evaluator = evaluatorRegistry.get(exp.operator);

  if (!evaluator) {
    throw new Error(`invalid expression operator: ${exp.operator}`);
  }

  const namespace: EvalNamespace = evalCtx[exp.source.type] ?? {};
  const value = namespace[exp.source.key];

  return evaluator(value, exp.value);
}

function applyJoinOp(left: boolean, right: boolean, exp: IExpression): boolean {
  switch (exp.joinWithPrevious) {
    case ExpressionJoinOp.And:
      return left && right;
    case ExpressionJoinOp.Or:
      return left || right;
    default:
      throw new Error(`invalid join operator: ${exp.joinWithPrevious}`);
  }
}
