import type { HasRules } from "@/types/rule";
import { evaluateRules, type EvalContext } from "./evaluate";
import type { ILookup } from "@/types/data";
import * as ArrayUtils from "./array";

export function filterVisible<T extends HasRules>(
  hasRule: T[],
  evalCtx: EvalContext,
): T[] {
  return hasRule.filter((hr) => {
    const { visible } = evaluateRules(hr.rules, evalCtx);
    return visible;
  });
}

export function filterLookups(
  searchTerm: string,
  lookups: ILookup[] | undefined,
): ILookup[] {
  if (!ArrayUtils.hasLengthGreaterThan(lookups, 0)) {
    return [];
  }

  return lookups!.filter((l) =>
    l.label.toLowerCase().includes(searchTerm.toLowerCase()),
  );
}
