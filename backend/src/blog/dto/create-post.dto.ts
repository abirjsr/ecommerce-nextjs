import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreatePostDto {
  @ApiProperty({ example: 'Profitable business makes your profit' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ description: 'Auto-generated from title when omitted' })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiProperty({ example: 'Business Solution' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiPropertyOptional({ example: '05.jpg' })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiPropertyOptional({ example: '05.jpg' })
  @IsString()
  @IsOptional()
  bannerImg?: string;

  @ApiPropertyOptional({ example: 'David Smith' })
  @IsString()
  @IsOptional()
  author?: string;

  @ApiPropertyOptional({ example: '15 Jan, 2023' })
  @IsString()
  @IsOptional()
  publishedDate?: string;

  @ApiPropertyOptional({ example: 'Post body content.' })
  @IsString()
  @IsOptional()
  descripTion?: string;
}
