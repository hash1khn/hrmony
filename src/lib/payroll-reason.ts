const variationSelectors = new RegExp(`[${String.fromCharCode(0xfe0e, 0xfe0f)}]`, 'g');
const reasonLength = (value: string) => [...value.trim().replace(variationSelectors, '')].length;

export const isValidReason = (value: string) => {
  const length = reasonLength(value);
  return length >= 3 && length <= 500 && (value.match(/[\p{L}\p{N}]/gu) ?? []).length >= 3;
};
