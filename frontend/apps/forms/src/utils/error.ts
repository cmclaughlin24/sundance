import type { DataSourceType } from "@/types/dataSource";
import type { ElementType } from "@/types/element";

export function checkElementType(
  elementType: ElementType,
  expected: ElementType,
) {
  if (elementType !== expected) {
    throw new Error(
      `invalid element type ${elementType}; expected ${expected}`,
    );
  }
}

export function checkDataSourceType(
  dataSourceType: DataSourceType,
  expected: DataSourceType,
) {
  if (dataSourceType !== expected) {
    throw new Error(
      `invalid dataSource type ${dataSourceType}; expected ${expected}`,
    );
  }
}
