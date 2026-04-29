import { Module } from '@nestjs/common';
import { ParentService } from './parent.service';
import { ParentController } from './parent.controller';
import { KidProfilesModule } from '../kid-profiles/kid-profiles.module';

@Module({
  imports: [KidProfilesModule],
  providers: [ParentService],
  controllers: [ParentController],
})
export class ParentModule {}
