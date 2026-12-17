import type { IPage } from "@/types/page";
import {
  ExpressionJoinOp,
  ExpressionOp,
  type IExpression,
} from "@/types/expression";
import Box from "@mui/material/Box";
import Select, { type SelectChangeEvent } from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Delete from "@mui/icons-material/Delete";
import FormControl from "@mui/material/FormControl";
import { ruleConditionRowStyles } from "./RuleConditionRow.style";
import React from "react";

export interface RuleConditionRowProps {
  expression: IExpression;
  index: number;
  pages: IPage[];
  onChange: (updated: IExpression) => void;
  onDelete: () => void;
}

const operatorLabels: Record<ExpressionOp, string> = {
  [ExpressionOp.Equal]: "equals (=)",
  [ExpressionOp.NEqual]: "does not equal (≠)",
  [ExpressionOp.GreaterThan]: "greater than (>)",
  [ExpressionOp.GreaterThanEqualTo]: "greater than or equal (≥)",
  [ExpressionOp.LessThan]: "less than (<)",
  [ExpressionOp.LessThanEqualTo]: "less than or equal (≤)",
};

export const RuleConditionRow: React.FC<RuleConditionRowProps> = function ({
  expression,
  index,
  pages,
  onChange,
  onDelete,
}) {
  const elements = pages.flatMap((p) =>
    (p.sections ?? []).flatMap((s) => s.elements ?? []),
  );

  const handleJoinOpChange = (
    event: SelectChangeEvent<ExpressionJoinOp>,
  ) => {
    onChange({
      ...expression,
      joinWithPrevious: event.target.value as ExpressionJoinOp,
    });
  };

  const handleFieldChange = (event: SelectChangeEvent<string>) => {
    onChange({
      ...expression,
      source: { type: "field", key: event.target.value },
    });
  };

  const handleOperatorChange = (event: SelectChangeEvent<ExpressionOp>) => {
    onChange({
      ...expression,
      operator: event.target.value as ExpressionOp,
    });
  };

  const handleValueChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange({
      ...expression,
      value: event.target.value,
    });
  };

  return (
    <Box sx={ruleConditionRowStyles.conditionRow}>
      {index > 0 ? (
        <FormControl size="small" sx={ruleConditionRowStyles.joinOpSelect}>
          <Select
            value={expression.joinWithPrevious || ExpressionJoinOp.And}
            onChange={handleJoinOpChange}
          >
            <MenuItem value={ExpressionJoinOp.And}>AND</MenuItem>
            <MenuItem value={ExpressionJoinOp.Or}>OR</MenuItem>
          </Select>
        </FormControl>
      ) : null}

      <FormControl size="small" sx={ruleConditionRowStyles.fieldSelect}>
        <Select
          value={expression.source.key || ""}
          onChange={handleFieldChange}
          displayEmpty
        >
          <MenuItem value="" disabled>
            <em>Select Field...</em>
          </MenuItem>
          {elements.map((el) => (
            <MenuItem key={el.id} value={el.key}>
              {el.name || el.key} ({el.key})
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl size="small" sx={ruleConditionRowStyles.operatorSelect}>
        <Select
          value={expression.operator || ExpressionOp.Equal}
          onChange={handleOperatorChange}
        >
          {Object.entries(operatorLabels).map(([op, label]) => (
            <MenuItem key={op} value={op}>
              {label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <TextField
        size="small"
        placeholder="Value"
        value={expression.value ?? ""}
        onChange={handleValueChange}
        sx={ruleConditionRowStyles.valueInput}
      />

      <Tooltip title="Delete Condition">
        <IconButton
          size="small"
          onClick={onDelete}
          sx={ruleConditionRowStyles.deleteButton}
          aria-label="Delete condition"
        >
          <Delete fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  );
};
