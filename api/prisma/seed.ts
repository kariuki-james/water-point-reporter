import 'dotenv/config';
import * as bcrypt from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000);

async function main() {
  // --- Clean slate (development only) ---
  await prisma.report.deleteMany();
  await prisma.waterPoint.deleteMany();
  // Keep users; only clear seed data

  // --- Seed a community user to own reports ---
  const communityEmail = 'seed-patron@example.com';
  const passwordHash = await bcrypt.hash('password123', 10);
  const patron = await prisma.user.upsert({
    where: { email: communityEmail },
    update: {},
    create: {
      email: communityEmail,
      passwordHash,
      name: 'Seed Patron',
      role: 'COMMUNITY',
    },
  });

  // --- Seed an admin user ---
  await prisma.user.upsert({
    where: { email: 'seed-admin@example.com' },
    update: { role: 'ADMIN' },
    create: {
      email: 'seed-admin@example.com',
      passwordHash,
      name: 'Seed Admin',
      role: 'ADMIN',
    },
  });

  // --- Water points with different confidence profiles ---
  const points = [
    {
      name: 'Kibera Borehole A',
      type: 'borehole',
      ward: 'Kibra',
      latitude: -1.3133,
      longitude: 36.7891,
      reports: [
        { status: 'WORKING' as const, days: 0 },
        { status: 'WORKING' as const, days: 2 },
        { status: 'WORKING' as const, days: 5 },
      ],
    },
    {
      name: 'Mathare Well 2',
      type: 'well',
      ward: 'Mathare',
      latitude: -1.2596,
      longitude: 36.8579,
      reports: [{ status: 'WORKING' as const, days: 1 }],
    },
    {
      name: 'Kawangware Spring',
      type: 'spring',
      ward: 'Dagoretti',
      latitude: -1.2823,
      longitude: 36.7473,
      reports: [{ status: 'WORKING' as const, days: 28 }],
    },
    {
      name: 'Eastlands Borehole',
      type: 'borehole',
      ward: 'Embakasi',
      latitude: -1.3224,
      longitude: 36.9145,
      reports: [
        { status: 'BROKEN' as const, days: 1 },
        { status: 'BROKEN' as const, days: 3 },
        { status: 'WORKING' as const, days: 6 },
      ],
    },
    {
      name: 'Westlands Well',
      type: 'well',
      ward: 'Westlands',
      latitude: -1.2674,
      longitude: 36.8067,
      reports: [
        { status: 'WORKING' as const, days: 0 },
        { status: 'WORKING' as const, days: 0 },
        { status: 'BROKEN' as const, days: 14 },
      ],
    },
    {
      name: 'Ngong Road Spring',
      type: 'spring',
      ward: 'Karen',
      latitude: -1.2986,
      longitude: 36.7803,
      reports: [],
    },
    {
      name: 'Dandora Borehole',
      type: 'borehole',
      ward: 'Dandora',
      latitude: -1.2484,
      longitude: 36.8953,
      reports: [
        { status: 'BROKEN' as const, days: 30 },
        { status: 'BROKEN' as const, days: 35 },
        { status: 'BROKEN' as const, days: 40 },
      ],
    },
    {
      name: 'Kasarani Well',
      type: 'well',
      ward: 'Kasarani',
      latitude: -1.2217,
      longitude: 36.8969,
      reports: [
        { status: 'WORKING' as const, days: 2 },
        { status: 'BROKEN' as const, days: 4 },
      ],
    },
  ];

  for (const point of points) {
    const created = await prisma.waterPoint.create({
      data: {
        name: point.name,
        type: point.type,
        ward: point.ward,
        latitude: point.latitude,
        longitude: point.longitude,
      },
    });

    if (point.reports.length > 0) {
      await prisma.report.createMany({
        data: point.reports.map((r) => ({
          waterPointId: created.id,
          userId: patron.id,
          status: r.status,
          createdAt: daysAgo(r.days),
          note: r.status === 'BROKEN' ? 'Reported by seed data' : null,
        })),
      });
    }
  }

  console.log(
    `Seeded ${points.length} water points and ${points.reduce((n, p) => n + p.reports.length, 0)} reports`,
  );
  console.log(`Community login: ${communityEmail} / password123`);
  console.log(`Admin login:     seed-admin@example.com / password123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
