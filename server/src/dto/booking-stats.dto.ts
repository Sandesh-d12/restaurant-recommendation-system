import { ObjectType, Field, Int, Float } from '@nestjs/graphql';

@ObjectType()
export class BookingStats {
  @Field(() => Int)
  total: number;

  @Field(() => Int)
  pending: number;

  @Field(() => Int)
  confirmed: number;

  @Field(() => Int)
  cancelled: number;

  @Field(() => Int)
  completed: number;

  @Field(() => Float)
  totalRevenue: number;
} 