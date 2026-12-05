import {
  Controller,
  NotImplementedException,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Role } from './generated/prisma/client';
import { RolesGuard } from './auth/roles.guard';
import { Roles } from './auth/roles.decorator';

@Controller('water-points')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class WaterPointsController {
  @Post()
  @Roles(Role.ADMIN)
  create() {
    throw new NotImplementedException(
      'Water point creation is not implemented yet',
    );
  }
}
