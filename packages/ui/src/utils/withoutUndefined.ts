/**
 * A copy of `values` without the keys whose value is `undefined`, so spreading it does
 * not erase a default: `{ ...defaults, ...withoutUndefined(props) }`.
 */
export function withoutUndefined<T extends object>(values: T): Partial<T> {
  return Object.fromEntries(Object.entries(values).filter(([, value]) => value !== undefined)) as Partial<T>;
}
