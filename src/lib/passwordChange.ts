/** Same minimum as the API (ChangePasswordDto). */
export const PASSWORD_MIN_LENGTH = 6;

export function passwordChangeError(form: { current: string; next: string; confirm: string }): string | null {
  if (!form.current) return "Enter your current password.";
  if (form.next.length < PASSWORD_MIN_LENGTH) {
    return `The new password must be at least ${PASSWORD_MIN_LENGTH} characters long.`;
  }
  if (form.next === form.current) return "The new password must be different from the current one.";
  if (form.next !== form.confirm) return "The new passwords do not match.";
  return null;
}
