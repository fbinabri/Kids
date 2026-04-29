import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class UpdateKidProfileDto {
  @ApiPropertyOptional({ example: 'Emma' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: 8, minimum: 3, maximum: 12 })
  @IsInt()
  @Min(3)
  @Max(12)
  @IsOptional()
  age?: number;

  @ApiPropertyOptional({ example: 'cat', enum: ['bear', 'cat', 'bunny', 'dog', 'owl', 'fox'] })
  @IsString()
  @IsOptional()
  avatar?: string;
}
