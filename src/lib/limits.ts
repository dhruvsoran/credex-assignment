/** Limits shared by the form and the server. No imports, so it stays cheap in the browser bundle. */
export const LIMITS = {
  maxLines: 8,
  labelChars: 60,
  maxRequests: 1_000_000_000,
  maxInputTokens: 1_000_000,
  maxOutputTokens: 200_000,
  descriptionChars: 1500,
} as const;
