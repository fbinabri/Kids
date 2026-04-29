import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class VerifyPinDto {
  @ApiProperty({ example: '1234', description: '4-digit PIN' })
  @IsString()
  @Length(4, 4)
  pin: string;
}
