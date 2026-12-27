import { localToday } from '@/components/employees/employeeEditForm';

/** What an employee can change on their own profile, as form strings. */
export interface ProfileEditForm {
  first_name: string;
  last_name: string;
  phone: string;
  date_of_birth: string;
  image_url: string;
}

export type ProfileEditErrors = Partial<Record<keyof ProfileEditForm, string>>;

/** null clears a field; an omitted field is left as it is. */
export interface UpdateProfileBody {
  first_name?: string;
  last_name?: string;
  phone?: string | null;
  date_of_birth?: string | null;
  image_url?: string | null;
}

const NAME_MAX = 100;
const PHONE_MAX = 20;
const URL_MAX = 255;

/** Validates the form and builds the update body from the fields that changed. */
export function buildProfileUpdate(
  initial: ProfileEditForm,
  form: ProfileEditForm,
  today: string = localToday(),
): { data: UpdateProfileBody; errors: ProfileEditErrors } {
  const data: UpdateProfileBody = {};
  const errors: ProfileEditErrors = {};
  const changed = (key: keyof ProfileEditForm) => form[key].trim() !== initial[key].trim();

  for (const key of ['first_name', 'last_name'] as const) {
    if (!changed(key)) continue;
    const value = form[key].trim();
    if (!value) errors[key] = 'Required';
    else if (value.length > NAME_MAX) errors[key] = `At most ${NAME_MAX} characters`;
    else data[key] = value;
  }

  if (changed('phone')) {
    const phone = form.phone.trim();
    if (phone.length > PHONE_MAX) errors.phone = `At most ${PHONE_MAX} characters`;
    else data.phone = phone || null;
  }

  if (changed('date_of_birth')) {
    const dob = form.date_of_birth;
    if (!dob) data.date_of_birth = null;
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || dob < '1900-01-01') errors.date_of_birth = 'Enter a date from 1900 onwards';
    else if (dob > today) errors.date_of_birth = 'Cannot be in the future';
    // This endpoint rejects a bare YYYY-MM-DD. UTC midnight keeps the calendar day.
    else data.date_of_birth = `${dob}T00:00:00.000Z`;
  }

  if (changed('image_url')) {
    const url = form.image_url.trim();
    if (url && !/^https?:\/\/\S+$/i.test(url)) errors.image_url = 'Enter a link that starts with https://';
    else if (url.length > URL_MAX) errors.image_url = `At most ${URL_MAX} characters`;
    else data.image_url = url || null;
  }

  return { data, errors };
}
