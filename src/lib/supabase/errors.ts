export function describeAuthError(error: unknown): string {
  if (error && typeof error === "object" && "message" in error) {
    const message = String((error as { message: unknown }).message);
    const code =
      "code" in error && typeof (error as { code: unknown }).code === "string"
        ? (error as { code: string }).code
        : "";

    if (code === "invalid_credentials" || /invalid login credentials/i.test(message)) {
      return "That email or password doesn't match. Please try again.";
    }
    if (code === "user_already_exists" || /already registered|already exists/i.test(message)) {
      return "An account with this email already exists. Try logging in instead.";
    }
    if (code === "weak_password" || /password/i.test(message) && /weak|least|characters/i.test(message)) {
      return "Please choose a stronger password (at least 6 characters).";
    }
    if (code === "email_not_confirmed" || /email not confirmed/i.test(message)) {
      return "Please confirm your email before logging in. Check your inbox for a link from Ira.";
    }
    if (code === "over_email_send_rate_limit" || /rate limit/i.test(message)) {
      return "Too many attempts. Please wait a moment and try again.";
    }
    if (code === "validation_failed" || /invalid.*email/i.test(message)) {
      return "Please enter a valid email address.";
    }
    if (message.trim()) return message;
  }

  if (error instanceof TypeError || (error instanceof Error && /fetch|network/i.test(error.message))) {
    return "We couldn't reach Ira's servers. Check your connection and try again.";
  }

  return "Something went wrong. Please try again.";
}

export function describeDataError(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "message" in error) {
    const message = String((error as { message: unknown }).message).trim();
    if (message) return message;
  }
  if (error instanceof Error && error.message.trim()) return error.message;
  return fallback;
}
