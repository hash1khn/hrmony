export function ticketFormError(form: { title?: string; category?: string }): string | null {
  return !form.title?.trim() || !form.category ? "Please fill in all required fields" : null;
}
