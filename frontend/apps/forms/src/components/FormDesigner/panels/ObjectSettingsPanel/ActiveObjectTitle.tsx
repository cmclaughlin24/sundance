import { findFormObjectPaletteItem } from "../ToolboxPanel/palette";
import type { ElementType } from "@/types/element";
import type { FormObjectItemType } from "../ToolboxPanel/constants/formObjectPalette";
import { Panel } from "@/components/layout/Panel";

export const ActiveObjectTitle: React.FC<{
  elementType: ElementType | "section" | "page";
}> = function ({ elementType }) {
  const paletteItem = findFormObjectPaletteItem(
    elementType as FormObjectItemType,
  );

  return (
    <Panel.SectionHeader header={paletteItem!.label} icon={paletteItem!.icon} />
  );
};
