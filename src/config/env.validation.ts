import Joi from 'joi';

export const appValidationSchema = Joi.object({
    // --- App ---
    NODE_ENV: Joi.string().valid('development', 'production').default('development'),
    LOG_LEVEL: Joi.string().valid('debug', 'warn', 'info', 'error').default('debug'),

    DATABASE_URL: Joi.string().required(),

    REDIS_URL: Joi.string().required(),
    REDIS_USER: Joi.string().allow('').default(''),
    REDIS_PASSWORD: Joi.string().allow('').default(''),

    SHUTDOWN_TIMEOUT_MS: Joi.number().min(5_000).required()
})