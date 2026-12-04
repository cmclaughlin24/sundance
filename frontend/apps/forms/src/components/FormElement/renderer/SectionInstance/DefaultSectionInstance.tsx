import type { IElement } from "@/types/element";
import { SectionInstanceWrapper } from "./SectionInstanceWrapper";
import { SectionElements } from "./SectionElements";

export interface DefaultSectionInstanceProps {
  elements: IElement[];
}

export const DefaultSectionInstance: React.FC<DefaultSectionInstanceProps> =
  function ({ elements }) {
    return (
      <SectionInstanceWrapper>
        <SectionElements elements={elements} />
      </SectionInstanceWrapper>
    );
  };
