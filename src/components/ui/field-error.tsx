/** Links a form control to its error, so screen readers announce it with the field. Spread onto the control. */
export const errorProps = (id: string, message?: string | null) =>
  message ? { "aria-invalid": true as const, "aria-describedby": id } : {};

export function FieldError({ id, message }: { id: string; message?: string | null }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}
