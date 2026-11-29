import type { DataSource } from "@/types/dataSource";
import { createStore } from "zustand";

export interface IDataSourceStore {
  dataSource: DataSource;
}

export type DataSourceStoreApi = ReturnType<typeof createDataSourceStore>;

export function createDataSourceStore(dataSource: DataSource) {
  return createStore<IDataSourceStore>((_set) => ({
    dataSource,
  }));
}
