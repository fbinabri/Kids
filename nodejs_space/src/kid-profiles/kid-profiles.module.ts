import { Module } from '@nestjs/common';
import { KidProfilesService } from './kid-profiles.service';
import { KidProfilesController } from './kid-profiles.controller';

@Module({
  providers: [KidProfilesService],
  controllers: [KidProfilesController],
  exports: [KidProfilesService],
})
export class KidProfilesModule {}
