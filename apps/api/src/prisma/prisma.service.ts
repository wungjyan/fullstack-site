import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor(private readonly configService: ConfigService) {
    const host = PrismaService.getRequiredConfig(configService, 'DB_HOST');
    const user = PrismaService.getRequiredConfig(configService, 'DB_USERNAME');
    const password = PrismaService.getRequiredConfig(
      configService,
      'DB_PASSWORD',
    );
    const database = PrismaService.getRequiredConfig(
      configService,
      'DB_DATABASE',
    );
    const port = PrismaService.getNumberConfig(configService, 'DB_PORT', 3306);
    const connectionLimit = PrismaService.getNumberConfig(
      configService,
      'DB_CONNECTION_LIMIT',
      5,
    );
    const connectTimeout = PrismaService.getNumberConfig(
      configService,
      'DB_CONNECT_TIMEOUT',
      10000,
    );
    const acquireTimeout = PrismaService.getNumberConfig(
      configService,
      'DB_ACQUIRE_TIMEOUT',
      10000,
    );
    const idleTimeout = PrismaService.getNumberConfig(
      configService,
      'DB_IDLE_TIMEOUT',
      30000,
    );

    const adapter = new PrismaMariaDb({
      host,
      port,
      user,
      password,
      database,
      connectionLimit,
      connectTimeout,
      acquireTimeout,
      idleTimeout,
    });
    super({ adapter });
  }

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log(
        `Prisma connected to ${this.configService.get<string>('DB_HOST')}:${this.configService.get<number>('DB_PORT', 3306)}`,
      );
    } catch (error) {
      this.logger.error(
        'Prisma connection failed',
        error instanceof Error ? error.stack : undefined,
      );
      throw error;
    }
  }

  async onModuleDestroy() {
    this.logger.log('Closing Prisma connection');
    await this.$disconnect();
  }

  private static getRequiredConfig(
    configService: ConfigService,
    key: string,
  ): string {
    const value = configService.get<string>(key);
    if (!value) {
      throw new Error(`Missing required database config: ${key}`);
    }
    return value;
  }

  private static getNumberConfig(
    configService: ConfigService,
    key: string,
    defaultValue: number,
  ): number {
    const value = configService.get<string | number>(key);
    if (value === undefined || value === null || value === '') {
      return defaultValue;
    }

    const parsedValue = Number(value);
    if (!Number.isFinite(parsedValue)) {
      throw new Error(`Invalid numeric database config: ${key}`);
    }

    return parsedValue;
  }
}
