// middleware/validate.js
export const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({
      success: false,
      errors: error.details.map(d => d.message)
    });
  }
  // replace body with validated/normalized value (e.g., email lowercased)
  req.body = value;
  next();
};
