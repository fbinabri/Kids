import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { KidProfilesService } from '../kid-profiles/kid-profiles.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class ParentService {
  private readonly logger = new Logger(ParentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly kidProfilesService: KidProfilesService,
  ) {}

  async verifyPin(userId: string, pin: string) {
    const settings = await this.prisma.parent_settings.findUnique({ where: { userId } });
    if (!settings) throw new NotFoundException('Parent settings not found');
    return { verified: settings.pin === pin };
  }

  async getSettings(userId: string) {
    const settings = await this.prisma.parent_settings.findUnique({ where: { userId } });
    if (!settings) throw new NotFoundException('Parent settings not found');
    return { dailyLimitMinutes: settings.dailyLimitMinutes, pin: settings.pin, timeLimitEnabled: settings.timeLimitEnabled };
  }

  async updateSettings(userId: string, dto: UpdateSettingsDto) {
    const settings = await this.prisma.parent_settings.findUnique({ where: { userId } });
    if (!settings) throw new NotFoundException('Parent settings not found');

    const updated = await this.prisma.parent_settings.update({
      where: { userId },
      data: dto,
    });

    this.logger.log(`Parent settings updated for user ${userId}`);
    return { dailyLimitMinutes: updated.dailyLimitMinutes, pin: updated.pin, timeLimitEnabled: updated.timeLimitEnabled };
  }

  async getRecentTopics(userId: string, kidProfileId: string, limit = 20) {
    await this.kidProfilesService.verifyOwnership(userId, kidProfileId);

    // Get chat topics (from assistant messages with topics)
    const chatTopics = await this.prisma.message.findMany({
      where: {
        topic: { not: null },
        conversation: { kidProfileId },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: { topic: true, createdAt: true },
    });

    // Get story topics
    const storyTopics = await this.prisma.story.findMany({
      where: { kidProfileId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: { topic: true, createdAt: true },
    });

    // Merge and sort by createdAt desc
    const topics = [
      ...chatTopics.map((t) => ({ topic: t.topic as string, type: 'chat' as const, createdAt: t.createdAt.toISOString() })),
      ...storyTopics.map((t) => ({ topic: t.topic, type: 'story' as const, createdAt: t.createdAt.toISOString() })),
    ]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);

    return { topics };
  }
}
