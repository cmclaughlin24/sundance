import type { DataSource } from "@/types/dataSource";
import { createContext, useRef } from "react";
import {
  createDataSourceStore,
  type DataSourceStoreApi,
} from "./dataSourceStore";

export type DataSourceProviderProps = React.PropsWithChildren<{
  dataSource: DataSource;
}>;

export const DataSourceContext = createContext<DataSourceStoreApi | null>(null);

export const DataSourceProvider: React.FC<DataSourceProviderProps> = ({
  children,
  dataSource,
}) => {
  const storeRef = useRef<DataSourceStoreApi | null>(null);

  if (!storeRef.current) {
    storeRef.current = createDataSourceStore(dataSource);
  }

  return (
    <DataSourceContext value={storeRef.current}>{children}</DataSourceContext>
  );
};
