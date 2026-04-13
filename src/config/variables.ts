/** Global variable substitution for layout configs. */

const VAR_PATTERN = /\{(\w+)\}/g;

export function substituteVariables(
  obj: unknown,
  variables: Record<string, string>,
): unknown {
  if (typeof obj === "string") {
    return obj.replace(VAR_PATTERN, (match, key) => {
      return variables[key] ?? match;
    });
  }
  if (Array.isArray(obj)) {
    return obj.map((item) => substituteVariables(item, variables));
  }
  if (obj !== null && typeof obj === "object") {
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      result[k] = substituteVariables(v, variables);
    }
    return result;
  }
  return obj;
}
