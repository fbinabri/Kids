import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LlmService } from '../llm/llm.service';
import { KidProfilesService } from '../kid-profiles/kid-profiles.service';
import { GenerateStoryDto } from './dto/generate-story.dto';

@Injectable()
export class StoriesService {
  private readonly logger = new Logger(StoriesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly llmService: LlmService,
    private readonly kidProfilesService: KidProfilesService,
  ) {}

  async generate(userId: string, dto: GenerateStoryDto) {
    const kid = await this.kidProfilesService.verifyOwnership(userId, dto.kidProfileId);

    const lang = dto.language === 'ar' ? 'ar' : 'en';
    const langInstruction = lang === 'ar'
      ? 'IMPORTANT: Write the ENTIRE story in Arabic language, including the title. Use simple Arabic appropriate for a child.'
      : '';

    const systemPrompt = `You are My Melody, a storyteller for a ${kid.age}-year-old child named ${kid.name}. Create a short, fun, educational story (150-250 words) about ${dto.topic}. Use simple vocabulary appropriate for their age. The story should be positive, imaginative, and have a gentle moral lesson. Never include scary or violent content. Include a clear beginning, middle, and end. Start with a fun title on the first line. ${langInstruction}`.trim();

    const rawResponse = await this.llmService.chatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: lang === 'ar' ? `من فضلك اكتب لي قصة ممتعة عن ${dto.topic}!` : `Please create a fun story about ${dto.topic} for me!` },
    ]);

    // Parse title from first line
    const lines = rawResponse.trim().split('\n');
    let title = lines[0].replace(/^#+\s*/, '').replace(/^\*+/, '').replace(/\*+$/, '').trim();
    if (!title) title = `A ${dto.topic} Story`;
    const content = lines.slice(1).join('\n').trim();

    const story = await this.prisma.story.create({
      data: {
        kidProfileId: kid.id,
        title,
        content,
        topic: dto.topic,
      },
    });

    this.logger.log(`Story generated for kid ${kid.name}: ${title}`);
    return {
      id: story.id,
      title: story.title,
      content: story.content,
      topic: story.topic,
      createdAt: story.createdAt.toISOString(),
    };
  }

  async findByKid(userId: string, kidProfileId: string, limit = 20, offset = 0) {
    await this.kidProfilesService.verifyOwnership(userId, kidProfileId);

    const [stories, total] = await Promise.all([
      this.prisma.story.findMany({
        where: { kidProfileId },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
        select: { id: true, title: true, topic: true, createdAt: true },
      }),
      this.prisma.story.count({ where: { kidProfileId } }),
    ]);

    return {
      stories: stories.map((s) => ({ ...s, createdAt: s.createdAt.toISOString() })),
      total,
    };
  }
}
