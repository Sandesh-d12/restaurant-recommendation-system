import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';

@InputType()
export class CreateRestaurantInput {
  @Field()
  @IsString()
  name: string;

  @Field()
  @IsString()
  description: string;

  @Field()
  @IsString()
  address: string;

  @Field()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @Field()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;

  @Field()
  @IsNumber()
  @Min(0)
  @Max(5)
  rating: number;

  @Field()
  @IsString()
  cuisine: string;

  @Field()
  @IsString()
  priceRange: string;

  @Field()
  @IsString()
  phoneNumber: string;

  @Field()
  @IsString()
  openingHours: string;

  @Field({ defaultValue: true })
  isActive?: boolean;
}

@InputType()
export class UpdateRestaurantInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  name?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  address?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  rating?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  cuisine?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  priceRange?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  openingHours?: string;

  @Field({ nullable: true })
  @IsOptional()
  isActive?: boolean;
}

@InputType()
export class UpdateRestaurantStatusInput {
  @Field()
  @IsString()
  restaurantId: string;

  @Field()
  @IsString()
  status: 'APPROVED' | 'REJECTED';
} 