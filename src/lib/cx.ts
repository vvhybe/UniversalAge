/** Joins class names, skipping the falsy ones: cx("row", open && "bg-fg"). */
export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
