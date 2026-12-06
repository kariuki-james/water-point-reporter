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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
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

@ApiTags('water-points')
@ApiBearerAuth()
@Controller('water-points')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class WaterPointsController {
  constructor(private readonly waterPointsService: WaterPointsService) {}

  @Get()
  @ApiOperation({
    summary: 'List water points with latest status and confidence',
  })
  @ApiResponse({ status: 200, description: 'Water points returned' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  findAll() {
    return this.waterPointsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a water point by ID' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Water point returned' })
  @ApiResponse({ status: 400, description: 'Invalid water point ID' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @ApiResponse({ status: 404, description: 'Water point not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.waterPointsService.findOne(id);
  }

  @Get(':id/reports')
  @ApiOperation({ summary: 'Get the latest reports for a water point' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Reports returned' })
  @ApiResponse({ status: 400, description: 'Invalid water point ID' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  findReports(@Param('id', ParseIntPipe) id: number) {
    return this.waterPointsService.findReports(id);
  }

  @Post(':id/reports')
  @ApiOperation({ summary: 'Submit a status report for a water point' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 201, description: 'Report created' })
  @ApiResponse({ status: 400, description: 'Invalid report payload' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @ApiResponse({ status: 404, description: 'Water point not found' })
  createReport(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateReportDto,
  ) {
    return this.waterPointsService.createReport(id, user.userId, dto);
  }

  @Post()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Create a water point' })
  @ApiResponse({ status: 201, description: 'Water point created' })
  @ApiResponse({ status: 400, description: 'Invalid water point payload' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @ApiResponse({ status: 403, description: 'Admin role required' })
  create(@Body() dto: CreateWaterPointDto) {
    return this.waterPointsService.create(dto);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Update a water point' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Water point updated' })
  @ApiResponse({ status: 400, description: 'Invalid water point payload' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @ApiResponse({ status: 403, description: 'Admin role required' })
  @ApiResponse({ status: 404, description: 'Water point not found' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateWaterPointDto,
  ) {
    return this.waterPointsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a water point' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 204, description: 'Water point deleted' })
  @ApiResponse({ status: 400, description: 'Invalid water point ID' })
  @ApiResponse({ status: 401, description: 'Authentication required' })
  @ApiResponse({ status: 403, description: 'Admin role required' })
  @ApiResponse({ status: 404, description: 'Water point not found' })
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.waterPointsService.remove(id);
  }
}
