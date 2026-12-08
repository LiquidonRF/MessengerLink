import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { Logger } from 'nestjs-pino';
import { ConfigService } from '@nestjs/config';
import { AppConfiguration } from './config/app.configuration.js';
import { applyMigrations } from './prisma/migrate.js';
import { ShutdownManager } from './common/shutdown/shutdown.manager.js';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  const logger = app.get(Logger);
  app.useLogger(logger);

  logger.log("Apply migrations");
  try {
    await applyMigrations();
    logger.log("Migrations applied successfuly");
  } catch (error) {
    logger.error(
      "Migrations not applied",
      error instanceof Error ? error.message : String(error)
    );
  }

  const config = app.get(ConfigService);
  const configuration = config.getOrThrow<AppConfiguration>('app');

  if (configuration.nodeEnv === 'development') {
    // Development run logic
  }

  await app.init();

  const shutdownManager = new ShutdownManager(
    configuration.shutdown.timeoutMs,
    logger
  );
  shutdownManager.register("main context", () => app.close());

  const onSignal = (signal: NodeJS.Signals): void => {
    logger.log(`Got signal: ${signal}: begin stop`);
    void shutdownManager.shutdown().then(
      () => process.exit(0),
      (error: unknown) => {
        logger.error(
          `Stop ended with error: ${error instanceof Error ? error.message : String(error)}`,
          error instanceof Error ? error.stack : undefined
        )
        process.exit(1);
      }
    )
  };

  process.once('SIGTERM', onSignal);
  process.once('SIGINT', onSignal);
}

void bootstrap();
