const Joi = require('joi');

const transactionTypes = ['deposit', 'withdraw', 'transfer_in', 'transfer_out'];

const historyQuerySchema = Joi.object({
  type: Joi.string().valid(...transactionTypes).optional(),
  dateFrom: Joi.date().iso().optional(),
  dateTo: Joi.date().iso().min(Joi.ref('dateFrom')).optional(),
  sort: Joi.string().valid('asc', 'desc').default('desc'),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20)
});

const adminTransactionQuerySchema = Joi.object({
  type: Joi.string().valid(...transactionTypes).optional(),
  dateFrom: Joi.date().iso().optional(),
  dateTo: Joi.date().iso().min(Joi.ref('dateFrom')).optional(),
  sort: Joi.string().valid('asc', 'desc').default('desc'),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20)
});

const paginationQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20)
});

module.exports = { historyQuerySchema, adminTransactionQuerySchema, paginationQuerySchema };
