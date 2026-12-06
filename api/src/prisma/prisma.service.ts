import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

interface SslOptions {
  ssl?: { rejectUnauthorized: boolean };
}

export function resolveSslOptions(connectionString: string): SslOptions {
  // Let pg interpret an explicit sslmode parameter (for example, sslmode=no-verify).
  if (connectionString.includes('sslmode=')) return {};

  let hostname: string;
  try {
    hostname = new URL(connectionString).hostname;
  } catch {
    return { ssl: { rejectUnauthorized: false } };
  }

  const isLocal =
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]' ||
    hostname === '::1';
  // Render's internal database hostnames do not contain a dot.
  const isPrivateHost = !hostname.includes('.');

  return isLocal || isPrivateHost
    ? {}
    : { ssl: { rejectUnauthorized: false } };
}

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(config: ConfigService) {
    const connectionString = config.get<string>('DATABASE_URL');
    if (!connectionString) {
      throw new Error('DATABASE_URL is required');
    }

    const adapter = new PrismaPg({
      connectionString,
      ...resolveSslOptions(connectionString),
    });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
