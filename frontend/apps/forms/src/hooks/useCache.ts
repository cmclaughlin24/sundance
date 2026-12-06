import type { CacheEntry, CachedOptions } from "@/types/cache";
import { hasHit } from "@/utils/cache";
import { useRef } from "react";

export function useCache<T>(
  options: Omit<CachedOptions<unknown[]>, "key"> = { ttl: undefined },
) {
  const store = useRef(new Map<string, CacheEntry<T>>());

  const get = (key: string): T | null => {
    const hit = store.current.get(key);

    if (hasHit<T>(hit)) {
      return hit!.value;
    }

    return null;
  };

  const set = (key: string, value: T): void => {
    store.current.set(key, {
      value,
      expires: options.ttl ? Date.now() + options.ttl : null,
    });
  };

  return { get, set };
}
