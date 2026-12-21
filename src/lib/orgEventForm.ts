import type {
  CreateOrgEventDto,
  OrgCalendarEvent,
  UpdateOrgEventDto,
} from "@/types/organization.types";

/** The add/edit org event form. Dates are YYYY-MM-DD; a blank end date is "". */
export interface OrgEventForm {
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  all_day: boolean;
}

export const EMPTY_ORG_EVENT_FORM: OrgEventForm = {
  title: "",
  description: "",
  start_date: "",
  end_date: "",
  all_day: true,
};

export function orgEventFormFrom(event: OrgCalendarEvent): OrgEventForm {
  return {
    title: event.title,
    description: event.description || "",
    start_date: event.start_date.split("T")[0],
    end_date: event.end_date ? event.end_date.split("T")[0] : "",
    all_day: event.all_day,
  };
}

/** Inline error for the end date field, or null when the dates are fine. */
export function orgEventEndDateError(form: OrgEventForm): string | null {
  if (form.start_date && form.end_date && form.end_date < form.start_date) {
    return "End date must be on or after the start date";
  }
  return null;
}

/** A blank end date is left out, so the event is a single day. */
export function toCreateOrgEventDto(form: OrgEventForm): CreateOrgEventDto {
  const { end_date, ...rest } = form;
  return end_date ? { ...rest, end_date } : rest;
}

/**
 * Sends end_date: null only when the user cleared an end date the event had,
 * and leaves it out when there was none, so an unchanged blank sends nothing.
 */
export function toUpdateOrgEventDto(
  form: OrgEventForm,
  event: OrgCalendarEvent,
): UpdateOrgEventDto {
  const { end_date, ...rest } = form;
  if (end_date) return { ...rest, end_date };
  return event.end_date ? { ...rest, end_date: null } : rest;
}
