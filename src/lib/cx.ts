/**
 * Concatena clases CSS filtrando valores falsy de forma segura.
 */
export function cx(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}
