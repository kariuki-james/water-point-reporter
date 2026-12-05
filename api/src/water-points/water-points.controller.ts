import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Role } from '../generated/prisma/client';
import { CreateReportDto } from './dto/create-report.dto';
import { CreateWaterPointDto } from './dto/create-water-point.dto';
import { UpdateWaterPointDto } from './dto/update-water-point.dto';
import { WaterPointsService } from './water-points.service';

@Controller('water-points')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class WaterPointsController {
  constructor(private readonly waterPointsService: WaterPointsService) {}

  @Get()
  findAll() {
    return this.waterPointsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.waterPointsService.findOne(id);
  }

  @Get(':id/reports')
  findReports(@Param('id', ParseIntPipe) id: number) {
    return this.waterPointsService.findReports(id);
  }

  @Post(':id/reports')
  createReport(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateReportDto,
  ) {
    return this.waterPointsService.createReport(id, user.userId, dto);
  }

  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateWaterPointDto) {
    return this.waterPointsService.create(dto);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateWaterPointDto,
  ) {
    return this.waterPointsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.waterPointsService.remove(id);
  }
}
