/** Password rule for new passwords (sign-up and reset). Existing passwords still sign in. */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_GUIDANCE = "At least 8 characters, with at least one letter and one number.";

/** Returns what is wrong with a new password, or null when it meets the rule. */
export function passwordProblem(password: string): string | null {
  if (password.length < PASSWORD_MIN_LENGTH) return `Your password needs at least ${PASSWORD_MIN_LENGTH} characters.`;
  if (!/[A-Za-z]/.test(password)) return "Your password needs at least one letter.";
  if (!/\d/.test(password)) return "Your password needs at least one number.";
  return null;
}
