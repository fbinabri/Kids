import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class HeartbeatDto {
  @ApiProperty({ description: 'Kid profile ID' })
  @IsUUID()
  kidProfileId: string;
}
