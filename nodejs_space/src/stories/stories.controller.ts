import { Body, Controller, Get, Param, Post, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { StoriesService } from './stories.service';
import { GenerateStoryDto } from './dto/generate-story.dto';

@ApiTags('Stories')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/stories')
export class StoriesController {
  constructor(private readonly storiesService: StoriesService) {}

  @Post('generate')
  @ApiOperation({ summary: 'Generate a story for a kid' })
  async generate(@Request() req: any, @Body() dto: GenerateStoryDto) {
    return this.storiesService.generate(req.user.id, dto);
  }

  @Get(':kidProfileId')
  @ApiOperation({ summary: 'Get stories for a kid' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'offset', required: false, type: Number })
  async findByKid(
    @Request() req: any,
    @Param('kidProfileId') kidProfileId: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.storiesService.findByKid(
      req.user.id,
      kidProfileId,
      limit ? parseInt(limit, 10) : 20,
      offset ? parseInt(offset, 10) : 0,
    );
  }
}
