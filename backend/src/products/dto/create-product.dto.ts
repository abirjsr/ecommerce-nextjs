import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Profitable business makes your profit' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: 'profitable-business', description: 'Auto-generated from title when omitted' })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiProperty({ example: 'Business Solution' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty({ example: '36.00' })
  @IsString()
  @IsNotEmpty()
  price: string;

  @ApiPropertyOptional({ example: '15.jpg' })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiPropertyOptional({ example: '15.jpg' })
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

  @ApiPropertyOptional({ example: 'A detailed product description.' })
  @IsString()
  @IsOptional()
  descripTion?: string;
}
