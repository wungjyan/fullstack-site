import { ConfigService } from '@nestjs/config';
import {
  WinstonModuleOptions,
  utilities as nestWinstonModuleUtilities,
} from 'nest-winston';
import winston from 'winston';
import 'winston-daily-rotate-file';

const isProduction = process.env.NODE_ENV === 'production';

const createJsonFormat = () =>
  winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json(),
  );

const createConsoleFormat = (appName?: string) => {
  if (isProduction) {
    return createJsonFormat();
  }

  return winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    nestWinstonModuleUtilities.format.nestLike(appName, {
      colors: true,
      prettyPrint: true,
    }),
  );
};

const createTransports = (configService: ConfigService) => {
  const appName = configService.get<string>('APP_NAME');
  const logDir = configService.get<string>('LOG_DIR', 'logs');
  const maxLogSize = configService.get<string>('LOG_MAX_SIZE', '20m');
  const maxLogFiles = configService.get<string>('LOG_MAX_FILES', '14d');
  const fileFormat = createJsonFormat();
  const transports: winston.transport[] = [
    new winston.transports.Console({
      format: createConsoleFormat(appName),
    }),
  ];

  if (isProduction) {
    transports.push(
      new winston.transports.DailyRotateFile({
        dirname: logDir,
        filename: 'application-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: maxLogSize,
        maxFiles: maxLogFiles,
        format: fileFormat,
      }),
      new winston.transports.DailyRotateFile({
        dirname: logDir,
        filename: 'error-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: maxLogSize,
        maxFiles: maxLogFiles,
        level: 'error',
        format: fileFormat,
      }),
    );
  }

  return transports;
};

export const createWinstonOptions = (
  configService: ConfigService,
): WinstonModuleOptions => {
  const logLevel = configService.get<string>(
    'LOG_LEVEL',
    isProduction ? 'info' : 'debug',
  );

  return {
    level: logLevel,
    transports: createTransports(configService),
  };
};
