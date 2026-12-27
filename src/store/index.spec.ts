import { expect, it } from "vitest";
import { resetSession, rootReducer } from "./index";
import { fetchMyEmployee } from "./slices/employeesSlice";

it("drops the previous user's data when the session ends", () => {
  const signedOut = rootReducer(undefined, { type: "init" });
  const signedIn = rootReducer(signedOut, fetchMyEmployee.fulfilled({ user_id: 7 }, "r1", undefined));
  expect(signedIn.employees.myEmployee).toEqual({ user_id: 7 });
  expect(rootReducer(signedIn, resetSession())).toEqual(signedOut);
});
