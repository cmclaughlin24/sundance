import { useCache } from "@/hooks/useCache";
import { useDebounce } from "@/hooks/useDebounce";
import {
  useElementDispatch,
  useElementErrors,
  useElementValue,
} from "@/store/submission/useSubmissionContext";
import type { ILookup, LookupValue } from "@/types/data";
import type { AutocompleteInputChangeReason } from "@mui/material/useAutocomplete";
import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Autocomplete, {
  type AutocompleteRenderInputParams,
} from "@mui/material/Autocomplete";
import FormHelperText from "@mui/material/FormHelperText";
import { SelectionList } from "./SelectionList";
import { SelectionChip } from "./SelectionChip";
import z from "zod";
import { ErrorMessages } from "@/constants/errorMessages";
import TextField from "@mui/material/TextField";
import type { ElementEvent } from "../../types/ElementComponent";

export interface BaseSearchFieldElementProps {
  id: string;
  elementId: string;
  multiple: boolean;
  data: ILookup[];
  required?: boolean;
  readonly?: boolean;
  minLength?: number;
  placeholder?: string;
  helperText?: string;
  defaultValue?: LookupValue | LookupValue[];
  loading?: boolean;
  loadError?: string;
  onSearch: (event: string) => void;
  onChange: (event: ElementEvent) => void;
}

export const BaseSearchFieldElement: React.FC<BaseSearchFieldElementProps> =
  function ({
    id,
    elementId,
    multiple,
    data,
    required,
    readonly,
    minLength,
    placeholder,
    helperText,
    defaultValue,
    loading,
    loadError,
    onSearch,
    onChange,
  }) {
    const { setError } = useElementDispatch();
    const value = useElementValue<LookupValue | LookupValue[]>(
      elementId,
      defaultValue ?? (!multiple ? "" : []),
    );
    const errors = useElementErrors(elementId);
    const labelCache = useCache<string>();
    const {
      value: searchTerm,
      debounceValue: debounceSearchTerm,
      setValue: setSearchTerm,
    } = useDebounce("", []);
    const [isTyping, setIsTyping] = useState(false);

    const validationSchema = buildSearchValidationSchema({
      required: required ?? false,
      multiple,
    });

    const isTermTooShort =
      !!minLength &&
      debounceSearchTerm.length > 0 &&
      debounceSearchTerm.length < minLength;

    useEffect(() => {
      if (!isTermTooShort) {
        onSearch(debounceSearchTerm);
      }
    }, [debounceSearchTerm, isTermTooShort, onSearch]);

    const handleBlur = () => {
      if (!multiple) {
        setIsTyping(false);
        setSearchTerm("");
      }

      const result = validationSchema.safeParse(value);
      setError(
        elementId,
        result.success ? [] : result.error.issues.map((e) => e.message),
      );
    };

    const handleClear = () => onChange({ type: "clear" });

    const preventFormSubmit = (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key === "Enter") {
        event.preventDefault();
      }
    };

    const handleRemove = (option: ILookup) => {
      if (!Array.isArray(value)) {
        return;
      }

      onChange({
        type: "change",
        value: value.filter((v: LookupValue) => v !== option.value),
      });
    };

    const handleInputChange = (
      _event: React.SyntheticEvent,
      value: string,
      reason: AutocompleteInputChangeReason,
    ) => {
      if (reason === "input") {
        setIsTyping(true);
      }

      if (reason !== "reset") {
        setSearchTerm(value);
      }
    };

    const handleValueChange = (
      _event: React.SyntheticEvent,
      value: ILookup[],
    ) => {
      setIsTyping(false);
      setSearchTerm("");

      let selected: LookupValue | LookupValue[];

      if (multiple) {
        selected = value.map((opt) => opt.value);
      } else {
        selected = value[0]?.value;
      }

      onChange({ type: "select", value: selected, selected: {} });
    };

    const handleRenderInput = (props: AutocompleteRenderInputParams) => {
      return (
        <TextField {...props} required={required} placeholder={placeholder} />
      );
    };

    data.forEach((item) => labelCache.set(item.value as string, item.label));
    const selectedOptions = Array.isArray(value)
      ? value.map((v) => toSelectedOption(v, labelCache.get))
      : [];
    const selectedOption =
      !Array.isArray(value) && value
        ? toSelectedOption(value, labelCache.get)
        : null;
    const errorText = errors?.[0] || loadError;

    return (
      <Box>
        <Box onKeyDown={preventFormSubmit}>
          {multiple ? (
            <Autocomplete<ILookup, true>
              id={id}
              multiple={true}
              loading={loading}
              options={isTermTooShort ? [] : data}
              noOptionsText={
                isTermTooShort
                  ? `Type at least ${minLength} characters`
                  : undefined
              }
              value={selectedOptions}
              isOptionEqualToValue={(o, v) => o.value === v.value}
              renderInput={handleRenderInput}
              inputValue={searchTerm}
              onInputChange={handleInputChange}
              onChange={handleValueChange}
              onBlur={handleBlur}
              data-testid={`search-${elementId}`}
            />
          ) : (
            <Autocomplete<ILookup, false>
              id={id}
              multiple={false}
              loading={loading}
              options={isTermTooShort ? [] : data}
              noOptionsText={
                isTermTooShort
                  ? `Type at least ${minLength} characters`
                  : undefined
              }
              value={selectedOption}
              isOptionEqualToValue={(o, v) => o.value === v.value}
              renderInput={handleRenderInput}
              inputValue={isTyping ? searchTerm : (selectedOption?.label ?? "")}
              onInputChange={handleInputChange}
              onChange={(event, value) =>
                handleValueChange(event, value ? [value] : [])
              }
              onBlur={handleBlur}
              data-testid={`search-${elementId}`}
            />
          )}
        </Box>
        {errorText ||
          (helperText && (
            <FormHelperText error={!!errorText}>
              {errorText || helperText}
            </FormHelperText>
          ))}
        {multiple && (
          <SelectionList
            items={selectedOptions}
            readonly={readonly}
            onClear={handleClear}
          >
            {(item) => (
              <SelectionChip
                key={item.value}
                option={item}
                readonly={readonly}
                onRemove={handleRemove}
              />
            )}
          </SelectionList>
        )}
      </Box>
    );
  };

export function toSelectedOption(
  value: LookupValue,
  getLabel: (key: string) => string | null,
): ILookup {
  const v = value as any;
  return { value, label: getLabel(v) ?? v };
}

function buildSearchValidationSchema(options: {
  required: boolean;
  multiple: boolean;
}): z.ZodType {
  const item = z.union([z.string(), z.number()]);

  if (!options.multiple) {
    if (!options.required) {
      return item.optional();
    }

    return item.refine((v) => v !== "" && v !== null, ErrorMessages.required);
  }

  let schema = z.array(item);

  if (options.required) {
    schema = schema.min(1, ErrorMessages.required);
  }

  return schema;
}
