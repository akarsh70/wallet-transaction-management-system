const { hashPassword, verifyPassword } = require('../utils/password');
const { signToken, verifyToken } = require('../utils/jwt');
const { registerSchema } = require('../validators/auth.validator');
const { transferSchema } = require('../validators/wallet.validator');

describe('password hashing', () => {
  test('hashes and verifies a correct password', async () => {
    const hash = await hashPassword('Str0ng@Pass');
    expect(hash).not.toBe('Str0ng@Pass');
    await expect(verifyPassword('Str0ng@Pass', hash)).resolves.toBe(true);
  });

  test('rejects an incorrect password', async () => {
    const hash = await hashPassword('Str0ng@Pass');
    await expect(verifyPassword('wrong', hash)).resolves.toBe(false);
  });
});

describe('jwt', () => {
  test('signs and verifies a token', () => {
    const token = signToken({ sub: 1, role: 'user' });
    const payload = verifyToken(token);
    expect(payload.sub).toBe(1);
    expect(payload.role).toBe('user');
  });
});

describe('validation', () => {
  test('rejects a weak password on register', () => {
    const { error } = registerSchema.validate({
      name: 'Test User',
      email: 'test@example.com',
      password: 'weak'
    });
    expect(error).toBeDefined();
  });

  test('rejects a non-positive transfer amount', () => {
    const { error } = transferSchema.validate({
      recipientUserId: 2,
      amount: -5,
      reference: 'ref-000001'
    });
    expect(error).toBeDefined();
  });
});
