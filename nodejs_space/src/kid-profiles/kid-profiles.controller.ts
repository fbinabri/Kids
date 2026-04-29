import { Body, Controller, Get, Param, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { KidProfilesService } from './kid-profiles.service';
import { CreateKidProfileDto } from './dto/create-kid-profile.dto';
import { UpdateKidProfileDto } from './dto/update-kid-profile.dto';

@ApiTags('Kid Profiles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/kid-profiles')
export class KidProfilesController {
  constructor(private readonly kidProfilesService: KidProfilesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a kid profile' })
  async create(@Request() req: any, @Body() dto: CreateKidProfileDto) {
    return this.kidProfilesService.create(req.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List kid profiles for current user' })
  async findAll(@Request() req: any) {
    return this.kidProfilesService.findAll(req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a kid profile' })
  async update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateKidProfileDto) {
    return this.kidProfilesService.update(req.user.id, id, dto);
  }
}
