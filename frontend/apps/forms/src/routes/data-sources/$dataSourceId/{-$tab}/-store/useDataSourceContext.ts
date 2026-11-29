import { useContext } from "react";
import { DataSourceContext } from "./DataSourceProvider";
import { useStore } from "zustand";

export function useDataSourceStore() {
  const store = useContext(DataSourceContext);

  if (!store) {
    throw new Error("useDataSourceStore be used within FormDefinitionContext");
  }

  return store;
}

export function useDataSource() {
  const store = useDataSourceStore();
  return useStore(store, (s) => s.dataSource);
}
