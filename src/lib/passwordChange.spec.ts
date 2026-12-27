import { expect, it } from "vitest";
import { passwordChangeError } from "./passwordChange";

it.each([
  [{ current: "", next: "newpass1", confirm: "newpass1" }, "Enter your current password."],
  [{ current: "oldpass1", next: "short", confirm: "short" }, "The new password must be at least 6 characters long."],
  [{ current: "oldpass1", next: "oldpass1", confirm: "oldpass1" }, "The new password must be different from the current one."],
  [{ current: "oldpass1", next: "newpass1", confirm: "newpass2" }, "The new passwords do not match."],
  [{ current: "oldpass1", next: "newpass1", confirm: "newpass1" }, null],
])("checks %o", (form, expected) => {
  expect(passwordChangeError(form)).toBe(expected);
});
