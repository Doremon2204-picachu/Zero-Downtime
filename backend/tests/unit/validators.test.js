const { validatePassword } = require('../../utils/validators');

describe('Unit Test: validatePassword()', () => {
  test('Happy Path: returns valid=true for a strong password', () => {
    const result = validatePassword('SecurePass123');

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  test('Sad Path: returns valid=false with errors for a weak password', () => {
    const result = validatePassword('weak');

    expect(result.valid).toBe(false);
    expect(result.errors).toEqual(
      expect.arrayContaining([
        'Password must be at least 8 characters long',
        'Password must contain at least one uppercase letter',
        'Password must contain at least one number',
      ])
    );
  });
});
