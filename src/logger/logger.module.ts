import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerModule as PinoLoggerModule } from 'nestjs-pino';
import type { TypedConfigService } from '../config/app.configuration.js';
import { randomUUID } from 'node:crypto';

@Module({
    imports: [
        PinoLoggerModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: TypedConfigService) => {
                const isProduction = config.get("app.nodeEnv", { infer: true }) === 'production';

                return {
                    pinoHttp: {
                        level: config.get('app.logLevel', { infer: true }),
                        genReqId: (req, res) => {
                            const requestId = (req.headers['x-request-id'] as string | undefined) ?? randomUUID();
                            res.setHeader('X-Request-Id', requestId);
                            return requestId;
                        },
                        transport: isProduction
                            ? undefined
                            : { target: 'pino-pretty', options: { singleLine: true, translateTime: 'SYS:HH:MM:ss.l' } },
                    },
                }
            },
        }),
    ],
})
export class LoggerModule {}
