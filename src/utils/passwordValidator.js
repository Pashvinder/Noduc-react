/*
 * Pure password strength and rule validation utilities for auth forms.
 * Course concept: Pure functions, regular expressions, array .every(), scoring.
 */
const SPECIAL_CHARS = '!@#$%^&*()_+-=[]{};:,.?';

const COMMON_PASSWORDS = [
  'password',
  '12345678',
  'qwerty123',
  'admin123',
  'letmein',
  'welcome1',
  'iloveyou',
  'nodus123',
  'chitkara',
  'abc12345',
  'password1',
  '11111111',
  'password123',
  'admin@123',
  'welcome123',
  '123456789',
  '00000000',
  'changeme',
];

function containsPersonalPart(password, email, fullName) {
  const lowerPwd = password.toLowerCase();
  const tokens = [];

  const emailLocal = String(email || '').split('@')[0].trim().toLowerCase();
  if (emailLocal.length >= 3) {
    tokens.push(emailLocal);
    const emailParts = emailLocal.split(/[^a-z0-9]+/);
    for (let i = 0; i < emailParts.length; i += 1) {
      if (emailParts[i].length >= 3) {
        tokens.push(emailParts[i]);
      }
    }
  }

  const nameParts = String(fullName || '').toLowerCase().split(/[^a-z0-9]+/);
  for (let i = 0; i < nameParts.length; i += 1) {
    if (nameParts[i].length >= 3) {
      tokens.push(nameParts[i]);
    }
  }

  for (let i = 0; i < tokens.length; i += 1) {
    if (lowerPwd.includes(tokens[i])) {
      return true;
    }
  }
  return false;
}

function hasSpecialChar(password) {
  for (let i = 0; i < password.length; i += 1) {
    if (SPECIAL_CHARS.includes(password[i])) {
      return true;
    }
  }
  return false;
}

function computeStrength(password, rules) {
  if (!password) {
    return { strength: 'Weak', score: 0 };
  }

  let passedCount = 0;
  for (let i = 0; i < rules.length; i += 1) {
    if (rules[i].passed) {
      passedCount += 1;
    }
  }

  let score = Math.round((passedCount / rules.length) * 70);
  if (password.length >= 12) {
    score += 15;
  }
  if (password.length >= 16) {
    score += 5;
  }
  const uniqueCount = new Set(password).size;
  if (uniqueCount >= 10) {
    score += 10;
  } else if (uniqueCount >= 6) {
    score += 5;
  }

  score = Math.max(0, Math.min(100, score));

  let strength = 'Weak';
  if (score >= 85) {
    strength = 'Strong';
  } else if (score >= 65) {
    strength = 'Good';
  } else if (score >= 40) {
    strength = 'Fair';
  }

  return { strength, score };
}

export function checkPassword(password = '', { email = '', fullName = '' } = {}) {
  const value = String(password || '');
  const lower = value.toLowerCase();

  const rules = [
    {
      id: 'length',
      label: '8 to 64 characters',
      passed: value.length >= 8 && value.length <= 64,
    },
    {
      id: 'lowercase',
      label: 'One lowercase letter',
      passed: /[a-z]/.test(value),
    },
    {
      id: 'uppercase',
      label: 'One uppercase letter',
      passed: /[A-Z]/.test(value),
    },
    {
      id: 'number',
      label: 'One number',
      passed: /[0-9]/.test(value),
    },
    {
      id: 'special',
      label: 'One special character',
      passed: hasSpecialChar(value),
    },
    {
      id: 'no-spaces',
      label: 'No spaces',
      passed: !/\s/.test(value),
    },
    {
      id: 'no-personal',
      label: 'No email or name part',
      passed: value.length > 0 && !containsPersonalPart(value, email, fullName),
    },
    {
      id: 'not-common',
      label: 'Not a common password',
      passed: value.length > 0 && !COMMON_PASSWORDS.includes(lower),
    },
    {
      id: 'no-repeat',
      label: 'No 4+ repeated characters',
      passed: value.length > 0 && !/(.)\1{3,}/.test(value),
    },
  ];

  const allPassed = rules.every((rule) => rule.passed);
  const { strength, score } = computeStrength(value, rules);

  return { rules, allPassed, strength, score };
}
