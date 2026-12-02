/**
 * Client-side form validation.
 *
 * NOTE: Frontend validation is a UX affordance only — the backend must
 * always re-validate (Phase 2). These functions return a map of
 * field name → error message; an empty object means the form is valid.
 */

export type FieldErrors = Record<string, string>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateRequired(value: string, label: string): string | null {
  return value.trim() ? null : `${label} is required.`;
}

export function validateEmail(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "Email address is required.";
  if (!EMAIL_RE.test(trimmed)) return "Enter a valid email address (e.g., name@example.com).";
  return null;
}

/**
 * Password policy: at least 8 characters, containing at least one
 * letter and one number.
 */
export function validatePassword(value: string): string | null {
  if (!value) return "Password is required.";
  if (value.length < 8) return "Password must be at least 8 characters long.";
  if (!/[A-Za-z]/.test(value)) return "Password must contain at least one letter.";
  if (!/\d/.test(value)) return "Password must contain at least one number.";
  return null;
}

function push(errors: FieldErrors, field: string, message: string | null): void {
  if (message) errors[field] = message;
}

export interface RegisterInput {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
  agreeTerms: boolean;
}

export function validateRegister(input: RegisterInput): FieldErrors {
  const errors: FieldErrors = {};
  push(errors, "displayName", validateRequired(input.displayName, "Display name"));
  if (input.displayName.trim().length > 60) {
    errors.displayName = "Display name must be 60 characters or fewer.";
  }
  push(errors, "email", validateEmail(input.email));
  push(errors, "password", validatePassword(input.password));
  if (!input.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }
  if (!input.agreeTerms) {
    errors.agreeTerms = "You must agree to the terms to create an account.";
  }
  return errors;
}

export interface LoginInput {
  email: string;
  password: string;
}

export function validateLogin(input: LoginInput): FieldErrors {
  const errors: FieldErrors = {};
  push(errors, "email", validateEmail(input.email));
  if (!input.password) {
    errors.password = "Password is required.";
  }
  return errors;
}

export interface ContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function validateContact(input: ContactInput): FieldErrors {
  const errors: FieldErrors = {};
  push(errors, "name", validateRequired(input.name, "Name"));
  push(errors, "email", validateEmail(input.email));
  push(errors, "subject", validateRequired(input.subject, "Subject"));
  push(errors, "message", validateRequired(input.message, "Message"));
  if (input.message.trim() && input.message.trim().length < 20) {
    errors.message = "Message must be at least 20 characters long.";
  }
  if (input.message.length > 2000) {
    errors.message = "Message must be 2000 characters or fewer.";
  }
  return errors;
}

export interface ProfileInput {
  displayName: string;
}

export function validateProfile(input: ProfileInput): FieldErrors {
  const errors: FieldErrors = {};
  push(errors, "displayName", validateRequired(input.displayName, "Display name"));
  if (input.displayName.trim().length > 60) {
    errors.displayName = "Display name must be 60 characters or fewer.";
  }
  return errors;
}

export interface ReminderInput {
  title: string;
  description: string;
  scheduledAt: string;
}

export function validateReminder(input: ReminderInput): FieldErrors {
  const errors: FieldErrors = {};
  push(errors, "title", validateRequired(input.title, "Title"));
  if (input.title.trim().length > 120) {
    errors.title = "Title must be 120 characters or fewer.";
  }
  if (input.description.length > 1000) {
    errors.description = "Description must be 1000 characters or fewer.";
  }
  if (!input.scheduledAt) {
    errors.scheduledAt = "Please choose a date and time.";
  } else if (Number.isNaN(new Date(input.scheduledAt).getTime())) {
    errors.scheduledAt = "That date and time is not valid.";
  }
  return errors;
}

export interface BoardInput {
  title: string;
}

export function validateBoard(input: BoardInput): FieldErrors {
  const errors: FieldErrors = {};
  push(errors, "title", validateRequired(input.title, "Board title"));
  if (input.title.trim().length > 80) {
    errors.title = "Board title must be 80 characters or fewer.";
  }
  return errors;
}

export interface BoardItemInput {
  label: string;
  spokenText: string;
}

export function validateBoardItem(input: BoardItemInput): FieldErrors {
  const errors: FieldErrors = {};
  push(errors, "label", validateRequired(input.label, "Label"));
  if (input.label.trim().length > 40) {
    errors.label = "Label must be 40 characters or fewer.";
  }
  push(errors, "spokenText", validateRequired(input.spokenText, "Spoken text"));
  if (input.spokenText.trim().length > 200) {
    errors.spokenText = "Spoken text must be 200 characters or fewer.";
  }
  return errors;
}

export interface PhraseInput {
  phrase: string;
  category: string;
}

export function validatePhrase(input: PhraseInput): FieldErrors {
  const errors: FieldErrors = {};
  push(errors, "phrase", validateRequired(input.phrase, "Phrase"));
  if (input.phrase.trim().length > 200) {
    errors.phrase = "Phrase must be 200 characters or fewer.";
  }
  push(errors, "category", validateRequired(input.category, "Category"));
  return errors;
}

/** Validate free text submitted to a learning/AI task. */
export function validateAiText(text: string, label = "Text"): FieldErrors {
  const errors: FieldErrors = {};
  if (!text.trim()) {
    errors.text = `${label} is required.`;
  } else if (text.trim().length < 30) {
    errors.text = `${label} must be at least 30 characters long so there is enough to work with.`;
  } else if (text.length > 20000) {
    errors.text = `${label} must be 20,000 characters or fewer.`;
  }
  return errors;
}

/** Convenience: true when the error map has at least one entry. */
export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
