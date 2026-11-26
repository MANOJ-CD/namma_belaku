export interface PasswordValidation {
  isValid: boolean;
  hasMinLength: boolean;
  hasAlphabet: boolean;
  hasNumber: boolean;
  error?: string;
}

export function validatePassword(password: string): PasswordValidation {
  const hasMinLength = password.length >= 8;
  const hasAlphabet = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  let error: string | undefined;
  if (!hasMinLength) {
    error = 'Password must be at least 8 characters long.';
  } else if (!hasAlphabet || !hasNumber) {
    error = 'Password must include both alphabets and numbers (e.g. Belaku2026).';
  }

  return {
    isValid: hasMinLength && hasAlphabet && hasNumber,
    hasMinLength,
    hasAlphabet,
    hasNumber,
    error,
  };
}

