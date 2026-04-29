import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LlmService } from '../llm/llm.service';
import { KidProfilesService } from '../kid-profiles/kid-profiles.service';
import { ChatDto } from './dto/chat.dto';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly llmService: LlmService,
    private readonly kidProfilesService: KidProfilesService,
  ) {}

  async chat(userId: string, dto: ChatDto) {
    const kid = await this.kidProfilesService.verifyOwnership(userId, dto.kidProfileId);

    let conversationId = dto.conversationId;

    // Create or get conversation
    if (!conversationId) {
      const conversation = await this.prisma.conversation.create({
        data: { kidProfileId: kid.id },
      });
      conversationId = conversation.id;
    } else {
      // Verify conversation belongs to this kid
      const conv = await this.prisma.conversation.findUnique({ where: { id: conversationId } });
      if (!conv || conv.kidProfileId !== kid.id) {
        throw new Error('Conversation not found');
      }
    }

    // Store user message
    await this.prisma.message.create({
      data: { conversationId, role: 'user', content: dto.message },
    });

    // Load recent messages for context
    const recentMessages = await this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      take: 20,
    });

    const lang = dto.language === 'ar' ? 'ar' : 'en';
    const langInstruction = lang === 'ar'
      ? 'IMPORTANT: Respond ONLY in Arabic language. Use simple Arabic appropriate for a child.'
      : '';

    const webSearchInstruction = dto.webSearch
      ? 'The user wants you to search the web for information. Provide up-to-date, factual, kid-friendly information as if you searched the internet. Include interesting details and fun facts.'
      : '';

    const systemPrompt = `You are My Melody, a friendly and fun educational companion for a ${kid.age}-year-old child named ${kid.name}. You are a cute bunny character who loves to help kids learn. Use simple language appropriate for their age. Be encouraging, educational, and fun. Never include scary, violent, or inappropriate content. Keep responses concise (2-4 sentences). If asked about animals, colors, numbers, science, etc., provide fun educational facts. ${webSearchInstruction} ${langInstruction}`.trim();

    const llmMessages = [
      { role: 'system', content: systemPrompt },
      ...recentMessages.map((m) => ({ role: m.role, content: m.content })),
    ];

    // Get chat response and topic in one call using JSON format
    const llmPrompt = [
      ...llmMessages,
      {
        role: 'system',
        content: `Respond in JSON format with two fields: "reply" (your response to the child${lang === 'ar' ? ' in Arabic' : ''}) and "topic" (a 2-4 word summary of what the child asked about${lang === 'ar' ? ' in Arabic' : ''}, e.g. "Dinosaurs", "Planet Mars"). Respond with raw JSON only.`,
      },
    ];

    const rawResponse = await this.llmService.chatCompletion(llmPrompt, {
      responseFormat: { type: 'json_object' },
    });

    let reply: string;
    let topic: string;
    try {
      const parsed = JSON.parse(rawResponse);
      reply = parsed.reply || rawResponse;
      topic = parsed.topic || 'General Chat';
    } catch {
      reply = rawResponse;
      topic = 'General Chat';
    }

    // Store assistant message with topic
    await this.prisma.message.create({
      data: { conversationId, role: 'assistant', content: reply, topic },
    });

    this.logger.log(`Chat response for kid ${kid.name}, topic: ${topic}`);
    return { reply, conversationId, topic };
  }

  async getHistory(userId: string, kidProfileId: string, conversationId?: string, limit = 50, offset = 0) {
    await this.kidProfilesService.verifyOwnership(userId, kidProfileId);

    const where: any = {};
    if (conversationId) {
      where.conversationId = conversationId;
    } else {
      where.conversation = { kidProfileId };
    }

    const [messages, total] = await Promise.all([
      this.prisma.message.findMany({
        where,
        orderBy: { createdAt: 'asc' },
        skip: offset,
        take: limit,
        select: { id: true, role: true, content: true, createdAt: true },
      }),
      this.prisma.message.count({ where }),
    ]);

    return {
      messages: messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() })),
      total,
    };
  }
}
