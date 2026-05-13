export interface PasswordPolicyResult {
  valid: boolean;
  errors: string[];
  score: number;
}

export function validatePasswordStrength(password: string): PasswordPolicyResult {
  const errors: string[] = [];
  let score = 0;

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  } else {
    score += 20;
  }

  if (password.length >= 12) {
    score += 10;
  }

  if (password.length >= 16) {
    score += 10;
  }

  if (/[a-z]/.test(password)) {
    score += 20;
  } else {
    errors.push('Password must contain a lowercase letter');
  }

  if (/[A-Z]/.test(password)) {
    score += 20;
  } else {
    errors.push('Password must contain an uppercase letter');
  }

  if (/\d/.test(password)) {
    score += 20;
  } else {
    errors.push('Password must contain a number');
  }

  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    score += 20;
  } else {
    errors.push('Password must contain a special character');
  }

  if (/(.)\1{2,}/.test(password)) {
    errors.push('Password must not contain repeated characters (3+)');
    score -= 10;
  }

  const commonPatterns = [
    'password', '123456', 'qwerty', 'abc123', 'letmein',
    'admin', 'welcome', 'monkey', 'dragon', 'master',
  ];
  if (commonPatterns.some(pattern => password.toLowerCase().includes(pattern))) {
    errors.push('Password contains a common pattern');
    score -= 20;
  }

  if (/^[A-Za-z0-9]+$/.test(password)) {
    score -= 5;
  }

  return {
    valid: errors.length === 0,
    errors,
    score: Math.max(0, Math.min(100, score)),
  };
}

export function calculatePasswordEntropy(password: string): number {
  let poolSize = 0;

  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/\d/.test(password)) poolSize += 10;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) poolSize += 32;

  if (poolSize === 0) return 0;

  return Math.log2(poolSize) * password.length;
}
