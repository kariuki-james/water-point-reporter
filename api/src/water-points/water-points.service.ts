import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  Report,
  WaterPoint,
  WaterStatus,
} from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { computeConfidence, type ConfidenceResult } from './confidence';
import { CreateReportDto } from './dto/create-report.dto';
import { CreateWaterPointDto } from './dto/create-water-point.dto';
import { UpdateWaterPointDto } from './dto/update-water-point.dto';

export type ConfidenceTier = ConfidenceResult['tier'];

export interface WaterPointResponse {
  id: number;
  name: string;
  type: string;
  ward: string;
  latitude: number;
  longitude: number;
  latestStatus: WaterStatus | null;
  latestReportedAt: string | null;
  confidence: ConfidenceResult;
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
    });

    const reportsByWaterPoint = new Map<number, Report[]>();

    for (const report of reports) {
      const pointReports = reportsByWaterPoint.get(report.waterPointId);
      if (pointReports) {
        pointReports.push(report);
      } else {
        reportsByWaterPoint.set(report.waterPointId, [report]);
      }
    }

    const now = new Date();

    return waterPoints.map((waterPoint) => {
      const pointReports = reportsByWaterPoint.get(waterPoint.id) ?? [];

      return this.toResponse(
        waterPoint,
        this.latestReport(pointReports),
        computeConfidence(pointReports, now),
      );
    });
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

    const confidence = await this.computeConfidenceForWaterPoint(id);

    return this.toResponse(
      waterPoint,
      waterPoint.reports[0] ?? null,
      confidence,
    );
  }

  public async computeConfidenceForWaterPoint(
    waterPointId: number,
  ): Promise<ConfidenceResult> {
    const reports = await this.prisma.report.findMany({
      where: { waterPointId },
      orderBy: { createdAt: 'desc' },
    });

    return computeConfidence(reports, new Date());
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
    return this.toResponse(waterPoint, null, computeConfidence([]));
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

  private latestReport(reports: Report[]): Report | null {
    let latest: Report | null = null;

    for (const report of reports) {
      if (
        !latest ||
        report.createdAt.getTime() > latest.createdAt.getTime() ||
        (report.createdAt.getTime() === latest.createdAt.getTime() &&
          report.id > latest.id)
      ) {
        latest = report;
      }
    }

    return latest;
  }

  private toResponse(
    waterPoint: WaterPoint,
    latestReport: Report | null,
    confidence: ConfidenceResult,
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
      confidence,
    };
  }
}
