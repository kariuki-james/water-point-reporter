import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

jest.setTimeout(30_000);

describe('Auth + Roles (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let communityToken: string;
  let adminToken: string;
  const email = `patron-${Date.now()}@test.com`;
  const password = 'password123';

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
    prisma = app.get(PrismaService);

    const registerRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password, name: 'Test Patron' })
      .expect(201);

    communityToken = registerRes.body.access_token;
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.user.deleteMany({ where: { email } });
    }
    await app?.close();
  });

  it('returns a token on register', () => {
    expect(communityToken).toBeDefined();
  });

  it('rejects a duplicate registration with 409', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password, name: 'Test Patron' })
      .expect(409);
  });

  it('logs in with valid credentials', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(200)
      .expect(({ body }) => {
        expect(body.access_token).toBeDefined();
      });
  });

  it('rejects an invalid password with 401', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'wrong-password' })
      .expect(401);
  });

  it('rejects validation errors with 400', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'not-an-email', password: 'short', name: '' })
      .expect(400);
  });

  it('rejects a COMMUNITY user from creating water points with 403', () => {
    return request(app.getHttpServer())
      .post('/water-points')
      .set('Authorization', `Bearer ${communityToken}`)
      .expect(403);
  });

  it('rejects unauthenticated water-point creation with 401', () => {
    return request(app.getHttpServer()).post('/water-points').expect(401);
  });

  it('allows an ADMIN user through the role guard', async () => {
    await prisma.user.update({
      where: { email },
      data: { role: 'ADMIN' },
    });

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);

    adminToken = loginRes.body.access_token;

    const createRes = await request(app.getHttpServer())
      .post('/water-points')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test Borehole',
        type: 'borehole',
        latitude: -1.286389,
        longitude: 36.817223,
        ward: 'Central',
      })
      .expect(201);

    expect(createRes.body).toMatchObject({
      name: 'Test Borehole',
      latestStatus: null,
      latestReportedAt: null,
      confidence: { score: null, tier: 'UNKNOWN' },
    });

    await prisma.waterPoint.delete({ where: { id: createRes.body.id } });
  });
});
