import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class GenerateStoryDto {
  @ApiProperty({ description: 'Kid profile ID' })
  @IsUUID()
  kidProfileId: string;

  @ApiProperty({ description: 'Story topic', enum: ['animals', 'space', 'adventure', 'fairy-tales'] })
  @IsString()
  @IsNotEmpty()
  @IsIn(['animals', 'space', 'adventure', 'fairy-tales'])
  topic: string;

  @ApiPropertyOptional({ description: 'Language for the story (en or ar)', default: 'en' })
  @IsString()
  @IsOptional()
  language?: string;
}
