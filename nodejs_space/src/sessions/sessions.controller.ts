import { Body, Controller, Get, Param, Post, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SessionsService } from './sessions.service';
import { HeartbeatDto } from './dto/heartbeat.dto';

@ApiTags('Sessions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post('heartbeat')
  @ApiOperation({ summary: 'Send session heartbeat (increments 1 minute)' })
  async heartbeat(@Request() req: any, @Body() dto: HeartbeatDto) {
    return this.sessionsService.heartbeat(req.user.id, dto.kidProfileId);
  }

  @Get('usage/:kidProfileId')
  @ApiOperation({ summary: 'Get session usage for a kid' })
  @ApiQuery({ name: 'date', required: false, description: 'YYYY-MM-DD format, defaults to today' })
  async getUsage(
    @Request() req: any,
    @Param('kidProfileId') kidProfileId: string,
    @Query('date') date?: string,
  ) {
    return this.sessionsService.getUsage(req.user.id, kidProfileId, date);
  }
}
