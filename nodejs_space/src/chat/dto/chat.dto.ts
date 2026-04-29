import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class ChatDto {
  @ApiProperty({ description: 'Kid profile ID' })
  @IsUUID()
  kidProfileId: string;

  @ApiProperty({ description: 'User message', example: 'Tell me about dinosaurs!' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiPropertyOptional({ description: 'Existing conversation ID to continue' })
  @IsUUID()
  @IsOptional()
  conversationId?: string;
}
