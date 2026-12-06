import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { PrismaService, resolveSslOptions } from './prisma.service';

describe('PrismaService', () => {
  let service: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrismaService,
        {
          provide: ConfigService,
          useValue: {
            get: jest
              .fn()
              .mockReturnValue(
                'postgresql://postgres:postgres@localhost:5432/wpt-db',
              ),
          },
        },
      ],
    }).compile();

    service = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  afterEach(async () => {
    await service.$disconnect();
  });
});

describe('resolveSslOptions', () => {
  it('leaves an explicit sslmode to pg', () => {
    expect(
      resolveSslOptions(
        'postgresql://user:pass@dpg-example-a.oregon-postgres.render.com/db?sslmode=no-verify',
      ),
    ).toEqual({});
  });

  it('does not force SSL for local or Render-internal hosts', () => {
    expect(
      resolveSslOptions('postgresql://user:pass@localhost:5432/db'),
    ).toEqual({});
    expect(
      resolveSslOptions('postgresql://user:pass@dpg-example-a/db'),
    ).toEqual({});
  });

  it('enables SSL for external hosts without an sslmode', () => {
    expect(
      resolveSslOptions(
        'postgresql://user:pass@dpg-example-a.oregon-postgres.render.com/db',
      ),
    ).toEqual({ ssl: { rejectUnauthorized: false } });
  });
});
