const Joi = require('joi');

const amountRule = Joi.number().positive().precision(2).max(1000000000).required();
const referenceRule = Joi.string().trim().min(6).max(100).required();

const depositSchema = Joi.object({
  amount: amountRule,
  reference: referenceRule
});

const withdrawSchema = Joi.object({
  amount: amountRule,
  reference: referenceRule
});

const transferSchema = Joi.object({
  recipientUserId: Joi.number().integer().positive().required(),
  amount: amountRule,
  reference: referenceRule
});

module.exports = { depositSchema, withdrawSchema, transferSchema };
