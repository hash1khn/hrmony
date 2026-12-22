import { describe, expect, it } from "vitest";
import { buildProfileUpdate, type ProfileEditForm } from "./profileEditForm";

const initial: ProfileEditForm = {
  first_name: "Sana",
  last_name: "Khan",
  phone: "+923001234567",
  date_of_birth: "1990-05-17",
  image_url: "https://example.com/a.png",
};
const build = (patch: Partial<ProfileEditForm>, from = initial) =>
  buildProfileUpdate(from, { ...from, ...patch }, "2026-12-22");

describe("buildProfileUpdate", () => {
  it("sends the date of birth in the format the API accepts, together with the phone", () => {
    expect(build({ date_of_birth: "1991-01-31", phone: " 0300 " })).toEqual({
      data: { date_of_birth: "1991-01-31T00:00:00.000Z", phone: "0300" },
      errors: {},
    });
  });

  it("clears optional fields with null", () => {
    expect(build({ date_of_birth: "", phone: " ", image_url: "" })).toEqual({
      data: { date_of_birth: null, phone: null, image_url: null },
      errors: {},
    });
  });

  it("sends nothing when nothing changed", () => {
    expect(build({ first_name: " Sana " })).toEqual({ data: {}, errors: {} });
  });

  it("reports invalid fields", () => {
    expect(
      build({ first_name: " ", phone: "1".repeat(21), date_of_birth: "2026-12-23", image_url: "photo.png" }).errors,
    ).toEqual({
      first_name: "Required",
      phone: "At most 20 characters",
      date_of_birth: "Cannot be in the future",
      image_url: "Enter a link that starts with https://",
    });
    expect(build({ date_of_birth: "0190-05-17" }).errors.date_of_birth).toBe("Enter a date from 1900 onwards");
    expect(build({ date_of_birth: "2026-12-22" }).errors).toEqual({});
  });

  it("does not block other changes when a name was never set", () => {
    expect(build({ phone: "1" }, { ...initial, last_name: "" })).toEqual({ data: { phone: "1" }, errors: {} });
  });
});
