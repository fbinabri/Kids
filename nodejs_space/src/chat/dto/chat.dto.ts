import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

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

  @ApiPropertyOptional({ description: 'Enable web search for this query', default: false })
  @IsBoolean()
  @IsOptional()
  webSearch?: boolean;

  @ApiPropertyOptional({ description: 'Language for the response (en or ar)', default: 'en' })
  @IsString()
  @IsOptional()
  language?: string;
}
