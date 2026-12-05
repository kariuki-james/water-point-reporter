import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let prisma: { user: { findUnique: jest.Mock } };

  beforeEach(() => {
    prisma = { user: { findUnique: jest.fn() } };
    const config = {
      getOrThrow: jest.fn().mockReturnValue('test-secret-with-enough-length'),
    };

    strategy = new JwtStrategy(
      config as unknown as ConfigService,
      prisma as unknown as PrismaService,
    );
  });

  it('returns the current database user', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'user@example.com',
      role: 'COMMUNITY',
    });

    await expect(
      strategy.validate({
        sub: 1,
        email: 'stale@example.com',
        role: 'ADMIN',
      }),
    ).resolves.toEqual({
      userId: 1,
      email: 'user@example.com',
      role: 'COMMUNITY',
    });
  });

  it('rejects a token for a deleted user', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      strategy.validate({ sub: 1, email: 'user@example.com', role: 'ADMIN' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
