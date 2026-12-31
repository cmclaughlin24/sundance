import type {
  SelectedAction,
  SelectedInteraction,
} from "./providers/NodeSelectionProvider";

export type ElementNodeData = {
  label: string;
};

export type InteractionNodeData = {
  label: string;
  selected: SelectedInteraction;
};

export type ActionNodeData = {
  label: string;
  selected: SelectedAction;
};
