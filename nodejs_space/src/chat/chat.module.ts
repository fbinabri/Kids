import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { KidProfilesModule } from '../kid-profiles/kid-profiles.module';

@Module({
  imports: [KidProfilesModule],
  providers: [ChatService],
  controllers: [ChatController],
})
export class ChatModule {}
