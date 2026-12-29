import { useFormVersion } from "@/store/formDefinition";
import { useEvalContext } from "@/store/submission/evalContext";
import { useSubmissionContext } from "@/store/submission/useSubmissionContext";
import { createContext, useCallback, useMemo } from "react";
import type { ElementEvent } from "../../types/ElementComponent";
import * as InteractionUtils from "@/utils/interactions";
import * as ArrayUtils from "@/utils/array";
import { findSectionInstance } from "@/store/submission/utils";
import { sortPositioned } from "@/utils/position";
import {
  applyOverrides,
  evaluateCondition,
  type EvalContext,
} from "@/utils/evaluate";
import type { IInteraction } from "@/types/interaction";
import type { IElement } from "@/types/element";
import type { ISection } from "@/types/section";
import type { SectionInstanceState } from "@/store/submission/SectionInstanceState";
import type { ValueSource } from "@/types/valueSource";

interface InteractionEvent {
  sectionId: string;
  instanceId: string;
  elementKey: string;
  event: ElementEvent;
}

interface IndexedElement {
  element: IElement;
  parent: ISection;
}

export type InteractionDispatcher = (event: InteractionEvent) => void;

export const InteractionContext = createContext<InteractionDispatcher | null>(
  null,
);

export const InteractionProvider: React.FC<React.PropsWithChildren> =
  function ({ children }) {
    const store = useSubmissionContext();
    const version = useFormVersion();
    const evalCtx = useEvalContext();

    const elementsByKey = useMemo(() => {
      const map = new Map<string, IndexedElement>();

      for (const page of version!.pages) {
        for (const section of page.sections) {
          for (const element of section.elements) {
            map.set(element.key, { element, parent: section });
          }
        }
      }

      return map;
    }, [version]);

    const dispatch = useCallback<InteractionDispatcher>(
      ({ sectionId, instanceId, elementKey, event }: InteractionEvent) => {
        const { setValue, sections } = store.getState();
        const source = elementsByKey.get(elementKey);

        if (!source) {
          console.warn(
            `[${InteractionProvider.name}] No source found for key=${elementKey}; dropping event ${event.type}`,
          );
          return;
        }

        const { element: sourceEl, parent: sourceParent } = source;
        const value = event.type === "clear" ? undefined : event.value;
        setValue(sectionId, instanceId, sourceEl.id, value);
        const interactions = InteractionUtils.getElementInteractions(
          sourceEl,
          event.type,
        );

        if (!ArrayUtils.hasLengthGreaterThan(interactions, 0)) {
          return;
        }

        const instance = findSectionInstance(sections, sectionId, instanceId);
        let instanceCtx = seedInstanceContext(
          evalCtx,
          source,
          instance,
          elementsByKey,
        );

        for (const interaction of sortPositioned(interactions)) {
          if (!shouldTrigger(interaction, instanceCtx)) {
            continue;
          }

          for (const action of sortPositioned(interaction.actions)) {
            const targetKey = action.attributes.targetElementKey;
            const target = elementsByKey.get(targetKey);

            if (!target) {
              console.warn(
                `[${InteractionProvider.name}] No target found for key=${targetKey}; dropping action ${action.id}`,
              );
              continue;
            }

            const targetInstanceId = sourceParent.repeat
              ? instanceId
              : sections[target.parent.id]?.[0]?.id;

            if (!targetInstanceId) {
              console.warn(
                `[${InteractionProvider.name}] No target instance for key=${targetKey}; dropping action`,
              );
              continue;
            }

            const resolved =
              action.type === "clear_value"
                ? undefined
                : resolveValueSource(action.attributes.Source, event);

            setValue(
              target.parent.id,
              targetInstanceId,
              target.element.id,
              resolved,
            );
            instanceCtx = applyOverrides(instanceCtx, {
              field: { [targetKey]: resolved },
            });
          }
        }
      },
      [elementsByKey, store, evalCtx],
    );

    return <InteractionContext value={dispatch}>{children}</InteractionContext>;
  };

function seedInstanceContext(
  ctx: EvalContext,
  source: IndexedElement,
  instance: SectionInstanceState | undefined,
  elementsByKey: Map<string, IndexedElement>,
): EvalContext {
  if (!instance) {
    return ctx;
  }

  const overrides: EvalContext = { field: {} };

  for (const indexed of elementsByKey.values()) {
    if (indexed.parent.id !== source.parent.id) {
      continue;
    }

    overrides.field![indexed.element.key] = instance.getValue(
      indexed.element.id,
    );
  }

  return applyOverrides(ctx, overrides);
}

function shouldTrigger(interaction: IInteraction, ctx: EvalContext): boolean {
  if (!interaction.condition) {
    return true;
  }

  return evaluateCondition(interaction.condition, ctx);
}

function resolveValueSource(source: ValueSource, event: ElementEvent): any {
  switch (source.type) {
    case "static":
      return source.value;
    case "element":
      return event.type === "clear" ? undefined : event.value;
    case "property":
      return event.type === "select"
        ? event.selected?.[source.property]
        : undefined;
  }
}
