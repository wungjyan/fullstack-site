import { defineConfig } from 'prisma/config';

function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function getDatabaseUrl(): string {
  const host = getRequiredEnv('DB_HOST');
  const port = process.env.DB_PORT || '3306';
  const username = encodeURIComponent(getRequiredEnv('DB_USERNAME'));
  const password = encodeURIComponent(getRequiredEnv('DB_PASSWORD'));
  const database = encodeURIComponent(getRequiredEnv('DB_DATABASE'));

  return `mysql://${username}:${password}@${host}:${port}/${database}`;
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: getDatabaseUrl(),
  },
});
