export async function withStorageLock<T>(
  key: string,
  operation: () => T,
): Promise<T> {
  return navigator.locks
    ? navigator.locks.request(key, operation)
    : operation();
}
