import { Body, Controller, Get, Param, Patch, Post, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ParentService } from './parent.service';
import { VerifyPinDto } from './dto/verify-pin.dto';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@ApiTags('Parental Controls')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/parent')
export class ParentController {
  constructor(private readonly parentService: ParentService) {}

  @Post('verify-pin')
  @ApiOperation({ summary: 'Verify parental control PIN' })
  async verifyPin(@Request() req: any, @Body() dto: VerifyPinDto) {
    return this.parentService.verifyPin(req.user.id, dto.pin);
  }

  @Get('settings')
  @ApiOperation({ summary: 'Get parental settings' })
  async getSettings(@Request() req: any) {
    return this.parentService.getSettings(req.user.id);
  }

  @Patch('settings')
  @ApiOperation({ summary: 'Update parental settings' })
  async updateSettings(@Request() req: any, @Body() dto: UpdateSettingsDto) {
    return this.parentService.updateSettings(req.user.id, dto);
  }

  @Get('recent-topics/:kidProfileId')
  @ApiOperation({ summary: 'Get recent chat and story topics for a kid' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getRecentTopics(
    @Request() req: any,
    @Param('kidProfileId') kidProfileId: string,
    @Query('limit') limit?: string,
  ) {
    return this.parentService.getRecentTopics(
      req.user.id,
      kidProfileId,
      limit ? parseInt(limit, 10) : 20,
    );
  }
}
