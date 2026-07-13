const ApiError = require('../utils/ApiError');

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const { value, error } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
      convert: true
    });

    if (error) {
      const details = error.details.map((detail) => detail.message);
      return next(new ApiError(400, 'Validation failed', details));
    }

    req[source] = value;
    return next();
  };
}

module.exports = validate;
