import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

jest.setTimeout(30_000);

describe('Water points + reports (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let communityToken: string;
  let adminToken: string;
  let communityUserId: number;
  let waterPointId: number;

  const stamp = Date.now();
  const communityEmail = `patron-${stamp}@test.com`;
  const adminEmail = `admin-${stamp}@test.com`;
  const password = 'password123';
  const extraWaterPointIds: number[] = [];

  const validWaterPoint = {
    name: `E2E Water Point ${stamp}`,
    type: 'well',
    latitude: -1.2864,
    longitude: 36.8172,
    ward: 'Central',
  };

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
    prisma = moduleFixture.get(PrismaService);

    const communityRegister = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: communityEmail,
        password,
        name: 'E2E Community Patron',
      })
      .expect(201);
    communityToken = communityRegister.body.access_token;

    const communityUser = await prisma.user.findUniqueOrThrow({
      where: { email: communityEmail },
    });
    communityUserId = communityUser.id;

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: adminEmail,
        password,
        name: 'E2E Admin',
      })
      .expect(201);

    await prisma.user.update({
      where: { email: adminEmail },
      data: { role: 'ADMIN' },
    });

    const adminLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: adminEmail, password })
      .expect(200);
    adminToken = adminLogin.body.access_token;

    const createResponse = await request(app.getHttpServer())
      .post('/water-points')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validWaterPoint)
      .expect(201);

    waterPointId = createResponse.body.id;
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.report.deleteMany({ where: { userId: communityUserId } });
      await prisma.waterPoint
        .delete({ where: { id: waterPointId } })
        .catch(() => {});
      await prisma.waterPoint.deleteMany({
        where: { id: { in: extraWaterPointIds } },
      });
      await prisma.user.deleteMany({
        where: { email: { in: [communityEmail, adminEmail] } },
      });
    }
    await app?.close();
  });

  it('rejects water-point creation by a COMMUNITY user', () => {
    return request(app.getHttpServer())
      .post('/water-points')
      .set('Authorization', `Bearer ${communityToken}`)
      .send({
        ...validWaterPoint,
        name: `E2E Forbidden ${stamp}`,
      })
      .expect(403);
  });

  it('allows water-point creation by an ADMIN user', async () => {
    const response = await request(app.getHttpServer())
      .post('/water-points')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        ...validWaterPoint,
        name: `E2E Admin Created ${stamp}`,
      })
      .expect(201);

    extraWaterPointIds.push(response.body.id);
    expect(response.body).toMatchObject({
      name: `E2E Admin Created ${stamp}`,
      type: 'well',
      ward: 'Central',
    });
    expect(typeof response.body.id).toBe('number');
  });

  it('rejects out-of-range latitude with 400', () => {
    return request(app.getHttpServer())
      .post('/water-points')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        ...validWaterPoint,
        name: `E2E Bad Latitude ${stamp}`,
        latitude: 95,
      })
      .expect(400);
  });

  it('rejects unauthenticated water-point creation with 401', () => {
    return request(app.getHttpServer())
      .post('/water-points')
      .send({ ...validWaterPoint, name: `E2E No Token ${stamp}` })
      .expect(401);
  });

  it('lists water points for a COMMUNITY user', async () => {
    const response = await request(app.getHttpServer())
      .get('/water-points')
      .set('Authorization', `Bearer ${communityToken}`)
      .expect(200);

    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: waterPointId,
          name: validWaterPoint.name,
        }),
      ]),
    );
  });

  it('rejects water-point updates by a COMMUNITY user', () => {
    return request(app.getHttpServer())
      .patch(`/water-points/${waterPointId}`)
      .set('Authorization', `Bearer ${communityToken}`)
      .send({ name: `E2E Forbidden Update ${stamp}` })
      .expect(403);
  });

  it('allows water-point updates by an ADMIN user', async () => {
    const name = `E2E Updated Water Point ${stamp}`;
    const response = await request(app.getHttpServer())
      .patch(`/water-points/${waterPointId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name, ward: 'Updated Ward' })
      .expect(200);

    expect(response.body).toMatchObject({
      id: waterPointId,
      name,
      ward: 'Updated Ward',
      type: validWaterPoint.type,
      latitude: validWaterPoint.latitude,
      longitude: validWaterPoint.longitude,
    });
  });

  it('rejects water-point deletion by a COMMUNITY user', () => {
    return request(app.getHttpServer())
      .delete(`/water-points/${waterPointId}`)
      .set('Authorization', `Bearer ${communityToken}`)
      .expect(403);
  });

  it('rejects a report with an invalid status with 400', () => {
    return request(app.getHttpServer())
      .post(`/water-points/${waterPointId}/reports`)
      .set('Authorization', `Bearer ${communityToken}`)
      .send({ status: 'MAYBE' })
      .expect(400);
  });

  it('rejects a report without a status with 400', () => {
    return request(app.getHttpServer())
      .post(`/water-points/${waterPointId}/reports`)
      .set('Authorization', `Bearer ${communityToken}`)
      .send({})
      .expect(400);
  });

  it('allows a COMMUNITY user to submit a WORKING report', async () => {
    const response = await request(app.getHttpServer())
      .post(`/water-points/${waterPointId}/reports`)
      .set('Authorization', `Bearer ${communityToken}`)
      .send({ status: 'WORKING' })
      .expect(201);

    expect(response.body).toMatchObject({
      status: 'WORKING',
      waterPointId,
    });
    expect(typeof response.body.id).toBe('number');
  });

  it('rejects a report for a missing water point with 404', () => {
    return request(app.getHttpServer())
      .post('/water-points/999999999/reports')
      .set('Authorization', `Bearer ${communityToken}`)
      .send({ status: 'WORKING' })
      .expect(404);
  });

  it('rejects an unauthenticated report with 401', () => {
    return request(app.getHttpServer())
      .post(`/water-points/${waterPointId}/reports`)
      .send({ status: 'WORKING' })
      .expect(401);
  });

  it('reflects the newest report status in the water-point list', async () => {
    const response = await request(app.getHttpServer())
      .get('/water-points')
      .set('Authorization', `Bearer ${communityToken}`)
      .expect(200);

    const waterPoint = response.body.find(
      (entry: { id: number }) => entry.id === waterPointId,
    );

    expect(waterPoint).toMatchObject({
      latestStatus: 'WORKING',
      latestReportedAt: expect.any(String),
    });
  });

  it('allows water-point deletion by an ADMIN user', async () => {
    const response = await request(app.getHttpServer())
      .delete(`/water-points/${waterPointId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(204);

    expect(response.text).toBe('');
  });
});
