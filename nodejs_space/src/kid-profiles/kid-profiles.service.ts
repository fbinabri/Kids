import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateKidProfileDto } from './dto/create-kid-profile.dto';
import { UpdateKidProfileDto } from './dto/update-kid-profile.dto';

@Injectable()
export class KidProfilesService {
  private readonly logger = new Logger(KidProfilesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateKidProfileDto) {
    const profile = await this.prisma.kid_profile.create({
      data: { userId, name: dto.name, age: dto.age, avatar: dto.avatar },
    });
    this.logger.log(`Kid profile created: ${profile.id} for user ${userId}`);
    return { id: profile.id, name: profile.name, age: profile.age, avatar: profile.avatar, createdAt: profile.createdAt.toISOString() };
  }

  async findAll(userId: string) {
    const profiles = await this.prisma.kid_profile.findMany({
      where: { userId },
      select: { id: true, name: true, age: true, avatar: true },
    });
    return { profiles };
  }

  async update(userId: string, id: string, dto: UpdateKidProfileDto) {
    const profile = await this.prisma.kid_profile.findUnique({ where: { id } });
    if (!profile) throw new NotFoundException('Kid profile not found');
    if (profile.userId !== userId) throw new ForbiddenException('Not your kid profile');

    const updated = await this.prisma.kid_profile.update({
      where: { id },
      data: dto,
    });
    return { id: updated.id, name: updated.name, age: updated.age, avatar: updated.avatar };
  }

  async verifyOwnership(userId: string, kidProfileId: string) {
    const profile = await this.prisma.kid_profile.findUnique({ where: { id: kidProfileId } });
    if (!profile) throw new NotFoundException('Kid profile not found');
    if (profile.userId !== userId) throw new ForbiddenException('Not your kid profile');
    return profile;
  }
}
