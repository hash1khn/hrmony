const variationSelectors = new RegExp(`[${String.fromCharCode(0xfe0e, 0xfe0f)}]`, 'g');
const reasonLength = (value: string) => [...value.trim().replace(variationSelectors, '')].length;

export const isValidReason = (value: string) => {
  const length = reasonLength(value);
  return length >= 3 && length <= 500 && (value.match(/[\p{L}\p{N}]/gu) ?? []).length >= 3;
};

export const REASON_MAX = 500;
export const REASON_HINT = 'At least 3 letters or digits';
export const REJECT_RUN_BLURB =
  'The run goes back to draft. The person who submitted it is notified if they are on record. Say why you are rejecting it.';
