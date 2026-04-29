import { Module } from '@nestjs/common';
import { SessionsService } from './sessions.service';
import { SessionsController } from './sessions.controller';
import { KidProfilesModule } from '../kid-profiles/kid-profiles.module';

@Module({
  imports: [KidProfilesModule],
  providers: [SessionsService],
  controllers: [SessionsController],
})
export class SessionsModule {}
