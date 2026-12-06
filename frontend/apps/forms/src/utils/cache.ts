import type { CacheEntry } from "@/types/cache";

export function hasHit<T>(hit: CacheEntry<T> | undefined): boolean {
  if (!hit) {
    return false;
  }

  return hit.expires === null || hit.expires > Date.now();
}
