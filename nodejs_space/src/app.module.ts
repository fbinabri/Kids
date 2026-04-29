import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { KidProfilesModule } from './kid-profiles/kid-profiles.module';
import { LlmModule } from './llm/llm.module';
import { ChatModule } from './chat/chat.module';
import { StoriesModule } from './stories/stories.module';
import { SessionsModule } from './sessions/sessions.module';
import { ParentModule } from './parent/parent.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    LlmModule,
    AuthModule,
    KidProfilesModule,
    ChatModule,
    StoriesModule,
    SessionsModule,
    ParentModule,
  ],
})
export class AppModule {}
