import { InputType, Field } from '@nestjs/graphql';
import { IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';

@InputType()
export class CreateBookingInput {
  @Field()
  @IsString()
  restaurantId: string;

  @Field()
  @IsString()
  date: string;

  @Field()
  @IsString()
  time: string;

  @Field()
  @IsNumber()
  @Min(1)
  @Max(20)
  numberOfGuests: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  specialRequests?: string;

  @Field()
  @IsNumber()
  @Min(0)
  totalAmount: number;
}

@InputType()
export class UpdateBookingInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  date?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  time?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(20)
  numberOfGuests?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  specialRequests?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  totalAmount?: number;
} 