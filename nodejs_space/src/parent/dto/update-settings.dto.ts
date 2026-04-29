import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Length } from 'class-validator';

export class UpdateSettingsDto {
  @ApiPropertyOptional({ example: 30, enum: [15, 30, 45, 60] })
  @IsInt()
  @IsIn([15, 30, 45, 60])
  @IsOptional()
  dailyLimitMinutes?: number;

  @ApiPropertyOptional({ example: '5678', description: '4-digit PIN' })
  @IsString()
  @Length(4, 4)
  @IsOptional()
  pin?: string;

  @ApiPropertyOptional({ example: true, description: 'Enable or disable daily time limit' })
  @IsBoolean()
  @IsOptional()
  timeLimitEnabled?: boolean;
}
