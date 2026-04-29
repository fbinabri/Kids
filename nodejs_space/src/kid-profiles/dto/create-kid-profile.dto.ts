import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';

export class CreateKidProfileDto {
  @ApiProperty({ example: 'Emma' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 7, minimum: 3, maximum: 12 })
  @IsInt()
  @Min(3)
  @Max(12)
  age: number;

  @ApiProperty({ example: 'bear', enum: ['bear', 'cat', 'bunny', 'dog', 'owl', 'fox'] })
  @IsString()
  @IsNotEmpty()
  avatar: string;
}
