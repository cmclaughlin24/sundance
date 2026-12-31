import type {
  ActionNodeData,
  ElementNodeData,
  InteractionNodeData,
} from "./FormInteractions.type";
import type { IInteraction } from "@/types/interaction";
import type { Action } from "@/types/action";
import type { IElement } from "@/types/element";
import { Position, type Edge, type Node, type XYPosition } from "@xyflow/react";
import * as ArrayUtils from "@/utils/array";

const X: Readonly<{ ELEMENT: number; INTERACTION: number; ACTION: number }> = {
  ELEMENT: 0,
  INTERACTION: 280,
  ACTION: 560,
};

const ROW_HEIGHT = 80;

const interactionHeight = calculateHeight((interaction: IInteraction) => {
  return interaction.actions.length;
});

const elementHeight = calculateHeight((el: IElement) => {
  if (!ArrayUtils.hasLengthGreaterThan(el.interactions, 0)) {
    return 0;
  }

  return el.interactions.reduce(
    (sum, i) => sum + interactionHeight(i) / ROW_HEIGHT,
    0,
  );
});

export function toNodes(elements: IElement[]): {
  nodes: Node[];
  edges: Edge[];
} {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  let y = 0;

  if (!ArrayUtils.hasLengthGreaterThan(elements, 0)) {
    return { nodes, edges };
  }

  for (const el of elements) {
    let startY = y;
    const height = elementHeight(el);

    nodes.push(
      toElementNode(el, {
        x: X.ELEMENT,
        y: startY + (height - ROW_HEIGHT) / 2,
      }),
    );

    let interactionY = startY;

    for (const interaction of el.interactions) {
      nodes.push(
        toInteractionNode(interaction, el.id, {
          x: X.INTERACTION,
          y: interactionY,
        }),
      );
      edges.push({
        id: `${el.id}->${interaction.id}`,
        source: el.id,
        target: interaction.id,
      });

      let actionY = interactionY;
      for (const action of interaction.actions) {
        nodes.push(
          toActionNode(action, el.id, interaction.id, {
            x: X.ACTION,
            y: actionY,
          }),
        );
        edges.push({
          id: `${interaction.id}->${action.id}`,
          source: interaction.id,
          target: action.id,
          label: action.type,
          animated: true,
        });

        actionY += ROW_HEIGHT;
      }

      interactionY += interactionHeight(interaction);
    }

    y += height;
  }

  return { nodes, edges };
}

function toElementNode(
  element: IElement,
  position: XYPosition,
): Node<ElementNodeData> {
  return {
    id: element.id,
    type: "element",
    className: "react-flow__node-input",
    selectable: false,
    sourcePosition: Position.Right,
    position,
    data: { label: element.name || element.key },
  };
}

function toInteractionNode(
  interaction: IInteraction,
  elementId: string,
  position: XYPosition,
): Node<InteractionNodeData> {
  return {
    id: interaction.id,
    type: "interaction",
    className: "react-flow__node-input",
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    position,
    data: {
      label: interaction.trigger,
      selected: {
        type: "interaction",
        elementId,
        interactionId: interaction.id,
      },
    },
  };
}

function toActionNode(
  action: Action,
  elementId: string,
  interactionId: string,
  position: XYPosition,
): Node<ActionNodeData> {
  return {
    id: action.id,
    type: "action",
    className: "react-flow__node-input",
    targetPosition: Position.Left,
    position,
    data: {
      label: action.attributes.targetElementKey,
      selected: {
        type: "action",
        elementId,
        interactionId,
        actionId: action.id,
      },
    },
  };
}

function calculateHeight<T extends unknown>(
  fn: (item: T) => number,
): (item: T) => number {
  return (item) => {
    const rows = fn(item);
    return Math.max(1, rows) * ROW_HEIGHT;
  };
}
