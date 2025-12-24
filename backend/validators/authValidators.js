// validators/authValidators.js
import Joi from "joi";

// Email must start with lowercase letter
const emailRule = Joi.string()
  .trim()
  .lowercase()
  .pattern(/^[a-z][\w.\-+@]{1,}@[\w\-]+(\.[\w\-]+)+$/)
  .required()
  .messages({
    "string.pattern.base": "Email must start with a lowercase letter and be valid"
  });

// Password must start with uppercase, min 8, include digit and special char
const passwordRule = Joi.string()
  .min(8)
  .max(128)
  .pattern(/^[A-Z]/) // start with capital
  .pattern(/^(?=.*[0-9])(?=.*[!@#$%^&*])/)
  .required()
  .messages({
    "string.pattern.base":
      "Password must start with a capital letter and contain a number and special character"
  });

export const registerValidator = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: emailRule,
  password: passwordRule,
  role: Joi.string().valid("user", "admin").required() // allow client to choose role
}).options({ stripUnknown: true });

export const loginValidator = Joi.object({
  email: emailRule,
  password: Joi.string().required()
}).options({ stripUnknown: true });
