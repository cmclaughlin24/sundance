import { useMemo, useState } from "react";
import type { ElementComponent } from "../../renderer/ElementRenderer";
import type { SearchElementAttributes } from "@/types/elementAttributes";
import { BaseSearchFieldElement } from "./BaseSearchFieldElement";
import { filterLookups } from "@/utils/filter";
import { useDataSource } from "@/hooks/useDataSource";
import { checkElementType } from "@/utils/error";
import { FieldElementContainer } from "../../layout/FieldElementContainer";

const StaticSearchFieldElement: ElementComponent = function ({
  element,
  ruleState,
  onChange,
}) {
  const [filter, setFilter] = useState("");
  const attr = element.attributes as SearchElementAttributes;
  const data = useMemo(() => filterLookups(filter, attr.data), [filter]);

  const handleSearch = (event: string) => setFilter(event);

  return (
    <BaseSearchFieldElement
      id={element.id}
      elementId={element.id}
      multiple={attr.multiple}
      readonly={ruleState.readonly}
      required={ruleState.required}
      minLength={attr.minLength}
      maxLength={attr.maxLength}
      placeholder={attr.placeholder}
      helperText={attr.helpText}
      data={data ?? []}
      defaultValue={attr.defaultValue}
      onSearch={handleSearch}
      onChange={onChange}
    />
  );
};

const DynamicSearchFieldElement: ElementComponent = function ({
  element,
  ruleState,
  onChange,
}) {
  const attr = element.attributes as SearchElementAttributes;
  const [searchTerm, setSearchTerm] = useState("");

  const { data, isLoading, error } = useDataSource(attr.dataSourceRef!, {
    field: { [element.key]: searchTerm },
  });

  const handleSearch = (event: string) => setSearchTerm(event);

  return (
    <BaseSearchFieldElement
      id={element.id}
      elementId={element.id}
      multiple={attr.multiple}
      readonly={ruleState.readonly}
      required={ruleState.required}
      minLength={attr.minLength}
      maxLength={attr.maxLength}
      placeholder={attr.placeholder}
      helperText={attr.helpText}
      data={data ?? []}
      defaultValue={attr.defaultValue}
      loading={isLoading}
      loadError={error ? "Unable to load search results." : ""}
      onSearch={handleSearch}
      onChange={onChange}
    />
  );
};

export const SearchFieldElement: ElementComponent = function ({
  element,
  ruleState,
  onChange,
}) {
  checkElementType(element.type, "search");

  const attr = element.attributes as SearchElementAttributes;
  const Component = attr.dataSourceRef
    ? DynamicSearchFieldElement
    : StaticSearchFieldElement;

  return (
    <FieldElementContainer element={element}>
      <Component element={element} ruleState={ruleState} onChange={onChange} />
    </FieldElementContainer>
  );
};
