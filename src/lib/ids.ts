/**
 * Normalize an id that may arrive as a bare string, a populated object
 * ({ _id, ... }), or a nested member shape ({ userId: { _id } }).
 * Returns undefined when there is no usable id — never "[object Object]".
 */
export function normalizeId(value: any): string | undefined {
  if (!value) return undefined;
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    if (value._id) return String(value._id);
    if (value.id) return String(value.id);
    if (value.userId) return normalizeId(value.userId);
  }

  return undefined;
}
