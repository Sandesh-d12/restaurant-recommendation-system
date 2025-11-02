import { Field, ObjectType, Int, Float } from '@nestjs/graphql';

@ObjectType()
export class DashboardStats {
  @Field(() => Int)
  totalUsers: number;

  @Field(() => Int)
  totalRestaurants: number;


  @Field(() => Int)
  totalBookings: number;

  @Field(() => Float)
  totalRevenue: number;

  @Field(() => Int)
  activeBookings: number;

  @Field(() => Int)
  pendingBookings: number;

  @Field(() => Int)
  completedBookings: number;

  @Field(() => Int)
  cancelledBookings: number;
}

@ObjectType()
export class RestaurantOwnerStats {
  @Field(() => Int)
  totalRestaurants: number;

  @Field(() => Int)
  totalBookings: number;

  @Field(() => Float)
  totalRevenue: number;

  @Field(() => Int)
  activeBookings: number;

  @Field(() => Int)
  pendingBookings: number;

  @Field(() => Int)
  completedBookings: number;

  @Field(() => Int)
  cancelledBookings: number;

  @Field(() => Float)
  averageRating: number;

  @Field(() => Int)
  totalReviews: number;

  @Field(() => Int)
  pendingRestaurants: number;

  @Field(() => Int)
  approvedRestaurants: number;
}

@ObjectType()
export class UserStats {
  @Field(() => Int)
  totalBookings: number;

  @Field(() => Int)
  activeBookings: number;

  @Field(() => Int)
  completedBookings: number;

  @Field(() => Int)
  cancelledBookings: number;

  @Field(() => Float)
  totalSpent: number;

  @Field(() => Int)
  favoriteRestaurants: number;
}

@ObjectType()
export class RecentActivity {
  @Field()
  id: string;

  @Field()
  type: string;

  @Field()
  title: string;

  @Field()
  description: string;

  @Field()
  timestamp: Date;

  @Field(() => String, { nullable: true })
  entityId?: string;
}

@ObjectType()
export class DashboardData {
  @Field(() => DashboardStats)
  stats: DashboardStats;

  @Field(() => [RecentActivity])
  recentActivities: RecentActivity[];
}

@ObjectType()
export class RestaurantOwnerDashboardData {
  @Field(() => RestaurantOwnerStats)
  stats: RestaurantOwnerStats;

  @Field(() => [RecentActivity])
  recentActivities: RecentActivity[];
}

@ObjectType()
export class UserDashboardData {
  @Field(() => UserStats)
  stats: UserStats;

  @Field(() => [RecentActivity])
  recentActivities: RecentActivity[];
} 