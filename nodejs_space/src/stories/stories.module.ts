import { Module } from '@nestjs/common';
import { StoriesService } from './stories.service';
import { StoriesController } from './stories.controller';
import { KidProfilesModule } from '../kid-profiles/kid-profiles.module';

@Module({
  imports: [KidProfilesModule],
  providers: [StoriesService],
  controllers: [StoriesController],
})
export class StoriesModule {}
