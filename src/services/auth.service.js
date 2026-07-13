const { withTransaction } = require('../config/db');
const userRepository = require('../repositories/user.repository');
const walletRepository = require('../repositories/wallet.repository');
const { hashPassword, verifyPassword } = require('../utils/password');
const { signToken } = require('../utils/jwt');
const { toUserResponse } = require('../models/user.model');
const ApiError = require('../utils/ApiError');

async function register({ name, email, password, currency }) {
  const existing = await userRepository.findByEmail(email);
  if (existing) {
    throw new ApiError(409, 'Email is already registered');
  }

  const passwordHash = await hashPassword(password);

  const userId = await withTransaction(async (connection) => {
    const id = await userRepository.createUser(
      { name, email, passwordHash, role: 'user' },
      connection
    );
    await walletRepository.createWallet({ userId: id, currency: currency || 'INR' }, connection);
    return id;
  });

  const user = await userRepository.findById(userId);
  return toUserResponse(user);
}

async function login({ email, password }) {
  const user = await userRepository.findByEmail(email);
  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const passwordMatches = await verifyPassword(password, user.password_hash);
  if (!passwordMatches) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const token = signToken({ sub: user.id, role: user.role });
  return { token, user: toUserResponse(user) };
}

module.exports = { register, login };
