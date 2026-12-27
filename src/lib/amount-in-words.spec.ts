import { expect, it } from "vitest";
import { rupeesInWords } from "./amount-in-words";

it.each([
  [0, "Rupees Zero Only"],
  [15, "Rupees Fifteen Only"],
  [99100, "Rupees Ninety Nine Thousand One Hundred Only"],
  [346100.5, "Rupees Three Hundred Forty Six Thousand One Hundred and Fifty Paisa Only"],
  [1000001, "Rupees One Million One Only"],
  [0.999, "Rupees One Only"],
  [-250, "Minus Rupees Two Hundred Fifty Only"],
])("writes %s as %s", (amount, expected) => {
  expect(rupeesInWords(amount)).toBe(expected);
});
