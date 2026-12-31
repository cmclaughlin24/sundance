import { createContext, useContext, useMemo, useState } from "react";

export type SelectedInteraction = {
  type: "interaction";
  elementId: string;
  interactionId: string;
};

export type SelectedAction = {
  type: "action";
  elementId: string;
  interactionId: string;
  actionId: string;
};

export type SelectedNode = SelectedAction | SelectedInteraction;

const NodeSelectionContext = createContext<{
  selected: SelectedNode | null;
  onSelect: (selected: SelectedNode | null) => void;
} | null>(null);

const NodeSelectionProvider: React.FC<React.PropsWithChildren> = function ({
  children,
}) {
  const [selected, setSelected] = useState<SelectedNode | null>(null);
  const value = useMemo(
    () => ({ selected: selected, onSelect: setSelected }),
    [selected],
  );

  return <NodeSelectionContext value={value}>{children}</NodeSelectionContext>;
};

export function useNodeSelectionContext() {
  const ctx = useContext(NodeSelectionContext);

  if (!ctx) {
    throw new Error(
      "useNodeSelectionContext must be used within NodeSelectionProvider",
    );
  }

  return ctx;
}

export default NodeSelectionProvider;
