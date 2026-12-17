export interface StaticValueSource {
  type: "static";
  value: any;
}

export interface ElementValueSource {
  type: "element";
  property: string;
}

export interface PropertyValueSource {
  type: "property";
  property: string;
}

export type ValueSource =
  StaticValueSource | ElementValueSource | PropertyValueSource;
