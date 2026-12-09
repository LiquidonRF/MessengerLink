import Joi from 'joi';

export const appValidationSchema = Joi.object({
    // --- App ---
    NODE_ENV: Joi.string().valid('development', 'production').default('development'),
    LOG_LEVEL: Joi.string().valid('debug', 'warn', 'info', 'error').default('debug'),

    // --- Database (Postgres) ---
    DATABASE_URL: Joi.string().required(),

    // --- Redis ---
    REDIS_URL: Joi.string().required(),
    REDIS_USER: Joi.string().allow('').default(''),
    REDIS_PASSWORD: Joi.string().allow('').default(''),

    // --- Telegram ---
    TELEGRAM_BOT_TOKEN: Joi.string().required(),
    TELEGRAM_BOT_DISABLED: Joi.boolean().default(false).required(),

    TELEGRAM_BOT_POLLING_UPDATE_LIMIT: Joi.number().min(1).max(100).default(100),
    TELEGRAM_BOT_POLLING_TIMEOUT: Joi.number().min(1).default(30),
    TELEGRAM_BOT_POLLING_DROP_PENDING: Joi.boolean().default(false),

    TELEGRAM_BOT_STATE_TTL: Joi.string().pattern(/^(\d+)\s*(ms|[smhd])?$/).default('1h'),

    // --- Max ---
    MAX_BOT_TOKEN: Joi.string().required(),
    MAX_BOT_DISABLED: Joi.boolean().default(false).required(),

    MAX_BOT_POLLING_RETRY: Joi.boolean().default('true'),

    MAX_BOT_STATE_TTL: Joi.string().pattern(/^(\d+)\s*(ms|[smhd])?$/).default('1h'),

    // --- Shutdown ---
    SHUTDOWN_TIMEOUT_MS: Joi.number().min(5_000).required()
})