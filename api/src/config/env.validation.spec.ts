import { validateEnvironment } from './env.validation';

describe('validateEnvironment', () => {
  const validConfig = {
    DATABASE_URL: 'postgresql://localhost:5432/wpt-db',
    JWT_SECRET: 'a-secret-that-is-at-least-32-characters-long',
  };

  it('accepts valid configuration', () => {
    expect(validateEnvironment(validConfig)).toBe(validConfig);
  });

  it('rejects missing required variables', () => {
    expect(() => validateEnvironment({})).toThrow(
      'Missing required environment variables: DATABASE_URL, JWT_SECRET',
    );
  });

  it('rejects a short JWT secret', () => {
    expect(() =>
      validateEnvironment({ ...validConfig, JWT_SECRET: 'too-short' }),
    ).toThrow('JWT_SECRET must be at least 32 characters long');
  });

  it('rejects an invalid port', () => {
    expect(() =>
      validateEnvironment({ ...validConfig, PORT: 'not-a-port' }),
    ).toThrow('PORT must be an integer between 1 and 65535');
  });
});
