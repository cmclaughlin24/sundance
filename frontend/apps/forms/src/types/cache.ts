export interface CacheEntry<T> {
  value: T;
  expires: number | null;
}

export interface CachedOptions<Args> {
  /**
   * The time-to-livve (TTL) for the cached value in milliseconds. After this duration, the cached value
   * will be considered expired and will be removed from the cache.
   */
  ttl?: number;

  /**
   * A function to generate a unqiue cache key based on teh function arguments.
   * @param args - The arguments passed to the cached function.
   * @returns A string representing the cache key.
   */
  key?: (args: Args) => string;
}
