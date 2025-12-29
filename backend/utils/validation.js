import { body, param, query, validationResult } from 'express-validator';
import logger from './logger.js';

// Middleware to handle validation errors
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn('Validation failed', {
      errors: errors.array(),
      ip: req.ip,
      path: req.path
    });

    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Validation rules for login
export const validateLogin = [
  body('ip')
    .isIP(4)
    .withMessage('IP address must be a valid IPv4 address'),
  body('port')
    .isInt({ min: 1, max: 65535 })
    .withMessage('Port must be a number between 1 and 65535'),
  body('password')
    .isLength({ min: 1, max: 100 })
    .withMessage('Password is required and must be less than 100 characters')
    .trim(),
  handleValidationErrors
];

// Validation rules for test connection
export const validateTestConnection = [
  body('ip')
    .isIP(4)
    .withMessage('IP address must be a valid IPv4 address'),
  body('port')
    .isInt({ min: 1, max: 65535 })
    .withMessage('Port must be a number between 1 and 65535'),
  body('password')
    .isLength({ min: 1, max: 100 })
    .withMessage('Password is required and must be less than 100 characters')
    .trim(),
  handleValidationErrors
];

// Validation rules for session-based endpoints
export const validateSessionId = [
  query('sessionId')
    .isLength({ min: 1, max: 50 })
    .withMessage('Session ID is required and must be valid')
    .isAlphanumeric()
    .withMessage('Session ID must contain only letters and numbers'),
  handleValidationErrors
];

// Validation rules for server data endpoint
export const validateServerData = [
  param('type')
    .isIn(['information', 'modified', 'share', 'settings', 'server', 'downloads', 'uploads'])
    .withMessage('Invalid data type requested'),
  query('sessionId')
    .isLength({ min: 1, max: 50 })
    .withMessage('Session ID is required and must be valid')
    .isAlphanumeric()
    .withMessage('Session ID must contain only letters and numbers'),
  handleValidationErrors
];

// Validation rules for session data endpoint
export const validateSessionData = [
  param('sessionId')
    .isLength({ min: 1, max: 50 })
    .withMessage('Session ID is required and must be valid')
    .isAlphanumeric()
    .withMessage('Session ID must contain only letters and numbers'),
  param('file')
    .isIn(['information.xml', 'modified.xml', 'share.xml', 'session.json'])
    .withMessage('Invalid file requested'),
  handleValidationErrors
];

// Validation rules for save config
export const validateSaveConfig = [
  body('core.ip')
    .optional()
    .isIP(4)
    .withMessage('Core IP must be a valid IPv4 address'),
  body('core.port')
    .optional()
    .isInt({ min: 1, max: 65535 })
    .withMessage('Core port must be a number between 1 and 65535'),
  body('core.password')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Core password must be less than 100 characters')
    .trim(),
  body('language')
    .optional()
    .isIn(['de', 'en', 'fr'])
    .withMessage('Language must be one of: de, en, fr'),
  handleValidationErrors
];
