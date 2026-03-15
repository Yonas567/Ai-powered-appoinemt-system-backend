export function reverseObject<T extends Record<PropertyKey, PropertyKey>>(
  obj: T,
): { [K in keyof T as T[K]]: K } {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [v, k])) as any;
}
