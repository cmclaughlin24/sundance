import type { ISection, ISectionRepeat } from "@/types/section";
import { sortPositioned } from "@/utils/position";
import { filterVisible } from "@/utils/filter";
import { useEvalContext } from "@/store/submission/evalContext";
import { AnimatePresence } from "motion/react";
import Box from "@mui/material/Box";
import { rendererStyles } from "./renderer.style";
import {
  useSubmissionInstanceActions,
  useSubmissionSectionInstances,
} from "@/store/submission/useSubmissionContext";
import { useEffect, useState } from "react";
import { SectionInstanceProvider } from "@/store/submission/sectionInstanceContext";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import * as ArrayUtils from "@/utils/array";
import {
  DefaultSectionInstance,
  RepeatableSectionInstance,
} from "./SectionInstance";

function requiredInstances(repeat: ISectionRepeat | undefined): number {
  return repeat ? (repeat.minInstances ?? 0) : 1;
}

function isCollapsed(visibleInstance: number, index: number): boolean {
  return visibleInstance !== index;
}

export const SectionRenderer: React.FC<{ section: ISection }> = function ({
  section,
}) {
  const [visibleInstance, setVisibleInstance] = useState(0);
  const { addInstance, ensureMinInstances, removeInstance } =
    useSubmissionInstanceActions();
  const evalCtx = useEvalContext();
  const instances = useSubmissionSectionInstances(section.id);
  const repeat = section.repeat;
  const min = requiredInstances(repeat);
  const needsInstances = instances.length < min;

  useEffect(() => {
    if (!needsInstances) {
      ensureMinInstances(section.id, repeat?.minInstances ?? min);
    }
  }, [ensureMinInstances, section.id, needsInstances, repeat]);

  const handleAdd = () => {
    addInstance(section.id);
    setVisibleInstance(instances.length);
  };

  let elements = sortPositioned(section.elements);
  elements = filterVisible(elements, evalCtx);

  const hasInstances = ArrayUtils.hasLengthGreaterThan(instances, 0);
  const instanceLabel = repeat?.instanceLabel ?? "Item";

  return (
    <>
      {repeat && (
        <Box sx={rendererStyles["repeatableSectionInstanceTitle"]}>
          <Typography component="h2" sx={{ fontSize: "2.5rem" }}>
            {section.name}
          </Typography>
          {repeat.maxInstances && (
            <Typography sx={{ fontWeight: 600 }}>
              {instances.length} of {repeat.maxInstances}
            </Typography>
          )}
        </Box>
      )}
      {repeat && !hasInstances && (
        <Box sx={rendererStyles["repeatableSectionNoInstances"]}>
          <Typography sx={{ textAlign: "center", fontSize: "1rem" }}>
            No {instanceLabel} added.
          </Typography>
        </Box>
      )}
      <AnimatePresence initial={false}>
        {instances.map((i, idx) => (
          <SectionInstanceProvider
            sectionId={section.id}
            instanceId={i.id}
            key={i.id}
          >
            {repeat ? (
              <RepeatableSectionInstance
                instanceLabel={`${instanceLabel} ${idx + 1}`}
                elements={elements}
                isCollapsed={isCollapsed(visibleInstance, idx)}
                onCollapse={() =>
                  setVisibleInstance((prev) => (prev === idx ? -1 : idx))
                }
                canRemove={instances.length > min}
                onRemove={() => removeInstance(section.id, i.id)}
              />
            ) : (
              <DefaultSectionInstance elements={elements} />
            )}
          </SectionInstanceProvider>
        ))}
      </AnimatePresence>
      {repeat && (
        <Button
          type="button"
          variant="outlined"
          onClick={handleAdd}
          disabled={
            repeat.maxInstances != null &&
            instances.length === repeat.maxInstances
          }
        >
          {repeat.addLabel ?? "Add Instance"}
        </Button>
      )}
    </>
  );
};
