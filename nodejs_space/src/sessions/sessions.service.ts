import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { KidProfilesService } from '../kid-profiles/kid-profiles.service';

@Injectable()
export class SessionsService {
  private readonly logger = new Logger(SessionsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly kidProfilesService: KidProfilesService,
  ) {}

  private getTodayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  async heartbeat(userId: string, kidProfileId: string) {
    const kid = await this.kidProfilesService.verifyOwnership(userId, kidProfileId);
    const date = this.getTodayDate();

    // Upsert session log - increment by 1 minute
    const sessionLog = await this.prisma.session_log.upsert({
      where: { kidProfileId_date: { kidProfileId: kid.id, date } },
      create: { kidProfileId: kid.id, date, totalMinutes: 1 },
      update: { totalMinutes: { increment: 1 } },
    });

    // Get parent's daily limit
    const parentSettings = await this.prisma.parent_settings.findUnique({
      where: { userId },
    });
    const limitMinutes = parentSettings?.dailyLimitMinutes ?? 30;

    this.logger.log(`Heartbeat for kid ${kid.name}: ${sessionLog.totalMinutes}/${limitMinutes} min`);
    return {
      totalMinutesToday: sessionLog.totalMinutes,
      limitMinutes,
      isLimitReached: sessionLog.totalMinutes >= limitMinutes,
    };
  }

  async getUsage(userId: string, kidProfileId: string, date?: string) {
    await this.kidProfilesService.verifyOwnership(userId, kidProfileId);
    const targetDate = date || this.getTodayDate();

    const sessionLog = await this.prisma.session_log.findUnique({
      where: { kidProfileId_date: { kidProfileId, date: targetDate } },
    });

    const parentSettings = await this.prisma.parent_settings.findUnique({
      where: { userId },
    });
    const limitMinutes = parentSettings?.dailyLimitMinutes ?? 30;
    const totalMinutesToday = sessionLog?.totalMinutes ?? 0;

    return {
      totalMinutesToday,
      limitMinutes,
      isLimitReached: totalMinutesToday >= limitMinutes,
    };
  }
}
