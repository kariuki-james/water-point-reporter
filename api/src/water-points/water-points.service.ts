import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  Report,
  WaterPoint,
  WaterStatus,
} from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';
import { CreateWaterPointDto } from './dto/create-water-point.dto';
import { UpdateWaterPointDto } from './dto/update-water-point.dto';

export type ConfidenceTier = 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN';

export interface WaterPointResponse {
  id: number;
  name: string;
  type: string;
  ward: string;
  latitude: number;
  longitude: number;
  latestStatus: WaterStatus | null;
  latestReportedAt: string | null;
  confidence: {
    score: number | null;
    tier: ConfidenceTier;
  };
}

@Injectable()
export class WaterPointsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<WaterPointResponse[]> {
    const waterPoints = await this.prisma.waterPoint.findMany({
      orderBy: { id: 'asc' },
    });

    if (waterPoints.length === 0) return [];

    const reports = await this.prisma.report.findMany({
      where: {
        waterPointId: { in: waterPoints.map((waterPoint) => waterPoint.id) },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });

    const latestReportByWaterPoint = new Map<number, Report>();
    for (const report of reports) {
      if (!latestReportByWaterPoint.has(report.waterPointId)) {
        latestReportByWaterPoint.set(report.waterPointId, report);
      }
    }

    return waterPoints.map((waterPoint) =>
      this.toResponse(
        waterPoint,
        latestReportByWaterPoint.get(waterPoint.id) ?? null,
      ),
    );
  }

  async findOne(id: number): Promise<WaterPointResponse> {
    const waterPoint = await this.prisma.waterPoint.findUnique({
      where: { id },
      include: {
        reports: {
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
          take: 1,
        },
      },
    });

    if (!waterPoint) {
      throw new NotFoundException(`Water point ${id} not found`);
    }

    return this.toResponse(waterPoint, waterPoint.reports[0] ?? null);
  }

  async findReports(waterPointId: number): Promise<Report[]> {
    return this.prisma.report.findMany({
      where: { waterPointId },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 20,
    });
  }

  async createReport(
    waterPointId: number,
    userId: number,
    dto: CreateReportDto,
  ): Promise<Report> {
    const waterPoint = await this.prisma.waterPoint.findUnique({
      where: { id: waterPointId },
      select: { id: true },
    });

    if (!waterPoint) {
      throw new NotFoundException(`Water point ${waterPointId} not found`);
    }

    return this.prisma.report.create({
      data: {
        waterPointId,
        userId,
        status: dto.status,
        note: dto.note ?? null,
      },
    });
  }

  async create(dto: CreateWaterPointDto): Promise<WaterPointResponse> {
    const waterPoint = await this.prisma.waterPoint.create({ data: dto });
    return this.toResponse(waterPoint, null);
  }

  async update(
    id: number,
    dto: UpdateWaterPointDto,
  ): Promise<WaterPointResponse> {
    const result = await this.prisma.waterPoint.updateMany({
      where: { id },
      data: dto,
    });

    if (result.count === 0) {
      throw new NotFoundException(`Water point ${id} not found`);
    }

    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const waterPoint = await this.prisma.waterPoint.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!waterPoint) {
      throw new NotFoundException(`Water point ${id} not found`);
    }

    await this.prisma.$transaction([
      this.prisma.report.deleteMany({ where: { waterPointId: id } }),
      this.prisma.waterPoint.delete({ where: { id } }),
    ]);
  }

  private toResponse(
    waterPoint: WaterPoint,
    latestReport: Report | null,
  ): WaterPointResponse {
    return {
      id: waterPoint.id,
      name: waterPoint.name,
      type: waterPoint.type,
      ward: waterPoint.ward,
      latitude: waterPoint.latitude,
      longitude: waterPoint.longitude,
      latestStatus: latestReport?.status ?? null,
      latestReportedAt: latestReport?.createdAt.toISOString() ?? null,
      confidence: { score: null, tier: 'UNKNOWN' },
    };
  }
}
