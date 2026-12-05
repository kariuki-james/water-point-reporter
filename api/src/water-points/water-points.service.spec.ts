import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { computeConfidence } from './confidence';
import { WaterPointsService } from './water-points.service';

const NOW = new Date('2026-01-15T12:00:00Z');
const DAY_MS = 86_400_000;

type ReportStatus = 'WORKING' | 'BROKEN';

function daysAgo(days: number) {
  return new Date(NOW.getTime() - days * DAY_MS);
}

function report(status: ReportStatus, createdAt: Date) {
  return { status, createdAt };
}

describe('computeConfidence (pure)', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(NOW);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns UNKNOWN for an empty report list', () => {
    expect(computeConfidence([])).toEqual({ score: null, tier: 'UNKNOWN' });
  });

  it('returns MEDIUM for one WORKING report from today', () => {
    expect(computeConfidence([report('WORKING', daysAgo(0))])).toEqual({
      score: 1,
      tier: 'MEDIUM',
    });
  });

  it('returns HIGH for three WORKING reports from today', () => {
    expect(
      computeConfidence([
        report('WORKING', daysAgo(0)),
        report('WORKING', daysAgo(0)),
        report('WORKING', daysAgo(0)),
      ]),
    ).toEqual({ score: 1, tier: 'HIGH' });
  });

  it('returns 0.6667 and HIGH for two WORKING and one BROKEN report from today', () => {
    expect(
      computeConfidence([
        report('WORKING', daysAgo(0)),
        report('WORKING', daysAgo(0)),
        report('BROKEN', daysAgo(0)),
      ]),
    ).toEqual({ score: 0.6667, tier: 'HIGH' });
  });

  it('returns LOW for one WORKING report from 14 days ago', () => {
    expect(computeConfidence([report('WORKING', daysAgo(14))])).toEqual({
      score: 1,
      tier: 'LOW',
    });
  });

  it('returns LOW for one WORKING report from 28 days ago', () => {
    expect(computeConfidence([report('WORKING', daysAgo(28))])).toEqual({
      score: 1,
      tier: 'LOW',
    });
  });

  it('returns 0 and MEDIUM for two BROKEN reports from today', () => {
    // totalWeight is 2: below the HIGH threshold of 2.5, but still at or
    // above the MEDIUM threshold of 1.
    expect(
      computeConfidence([
        report('BROKEN', daysAgo(0)),
        report('BROKEN', daysAgo(0)),
      ]),
    ).toEqual({ score: 0, tier: 'MEDIUM' });
  });

  it('returns 0 and HIGH for three BROKEN reports from today', () => {
    expect(
      computeConfidence([
        report('BROKEN', daysAgo(0)),
        report('BROKEN', daysAgo(0)),
        report('BROKEN', daysAgo(0)),
      ]),
    ).toEqual({ score: 0, tier: 'HIGH' });
  });

  it('returns 0.8 and HIGH when totalWeight is exactly 2.5 with a recent report', () => {
    expect(
      computeConfidence([
        report('WORKING', daysAgo(0)),
        report('WORKING', daysAgo(0)),
        report('BROKEN', daysAgo(14)),
      ]),
    ).toEqual({ score: 0.8, tier: 'HIGH' });
  });
});

describe('WaterPointsService.computeConfidenceForWaterPoint', () => {
  let service: WaterPointsService;
  let mockPrisma: {
    report: {
      findMany: jest.Mock;
    };
  };

  beforeEach(async () => {
    jest.useFakeTimers().setSystemTime(NOW);

    mockPrisma = {
      report: {
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WaterPointsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<WaterPointsService>(WaterPointsService);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns UNKNOWN when there are no reports', async () => {
    mockPrisma.report.findMany.mockResolvedValue([]);

    await expect(service.computeConfidenceForWaterPoint(42)).resolves.toEqual({
      score: null,
      tier: 'UNKNOWN',
    });
  });

  it('returns MEDIUM for one WORKING report from today', async () => {
    mockPrisma.report.findMany.mockResolvedValue([
      report('WORKING', daysAgo(0)),
    ]);

    await expect(service.computeConfidenceForWaterPoint(7)).resolves.toEqual({
      score: 1,
      tier: 'MEDIUM',
    });
  });

  it('queries reports for the requested water point newest first', async () => {
    mockPrisma.report.findMany.mockResolvedValue([]);

    await service.computeConfidenceForWaterPoint(123);

    expect(mockPrisma.report.findMany).toHaveBeenCalledWith({
      where: { waterPointId: 123 },
      orderBy: { createdAt: 'desc' },
    });
  });
});
