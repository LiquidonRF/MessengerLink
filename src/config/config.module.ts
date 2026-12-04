import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { appValidationSchema } from './env.validation.js';
import { appConfiguration } from './app.configuration.js';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            cache: true,
            validationSchema: appValidationSchema,
            load: [appConfiguration]
        })
    ]
})
export class AppConfigModule {}
