const Joi = require('joi');

const emailRule = Joi.string().trim().email({ tlds: { allow: false } }).max(150);

const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: emailRule.required(),
  password: Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/)
    .required()
    .messages({
      'string.pattern.base':
        'Password must include uppercase, lowercase, number and special character'
    }),
  currency: Joi.string().trim().uppercase().length(3).optional()
});

const loginSchema = Joi.object({
  email: emailRule.required(),
  password: Joi.string().required()
});

module.exports = { registerSchema, loginSchema };
