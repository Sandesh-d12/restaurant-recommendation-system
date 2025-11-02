import { Resolver, Query, Mutation, Args, ResolveField, Parent, Int, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { RestaurantService } from './restaurant.service';
import { Restaurant } from '../entities/restaurant.entity';
import { CreateRestaurantInput, UpdateRestaurantInput, UpdateRestaurantStatusInput } from '../dto/restaurant.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { UserRole } from '../entities/user.entity';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Booking } from '../entities/booking.entity';

@Resolver(() => Restaurant)
export class RestaurantResolver {
  constructor(private readonly restaurantService: RestaurantService) {}

  @Query(() => [Restaurant])
  async restaurants(): Promise<Restaurant[]> {
    return this.restaurantService.findAll();
  }

  @Query(() => Restaurant)
  async restaurant(@Args('id') id: string): Promise<Restaurant> {
    return this.restaurantService.findOne(id);
  }

  @Query(() => [Restaurant])
  @UseGuards(JwtAuthGuard)
  async myRestaurants(@Context() context: any): Promise<Restaurant[]> {
    const { user } = context.req;
    return this.restaurantService.findByOwner(user.userId);
  }

  @Query(() => [Restaurant])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async pendingRestaurants(): Promise<Restaurant[]> {
    return this.restaurantService.getPendingRestaurants();
  }

  @Query(() => [Restaurant])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async allRestaurantsForAdmin(): Promise<Restaurant[]> {
    return this.restaurantService.findAllForAdmin();
  }

  @Query(() => [Restaurant])
  async nearbyRestaurants(
    @Args('latitude') latitude: number,
    @Args('longitude') longitude: number,
    @Args('radiusKm', { defaultValue: 10 }) radiusKm: number,
    @Args('limit', { defaultValue: 20, type: () => Int }) limit: number,
  ): Promise<Restaurant[]> {
    return this.restaurantService.findNearby(latitude, longitude, radiusKm, limit);
  }

  @Query(() => [Restaurant])
  async searchRestaurants(
    @Args('query') query: string,
    @Args('radiusKm', { defaultValue: 10 }) radiusKm: number,
    @Args('latitude', { nullable: true }) latitude?: number,
    @Args('longitude', { nullable: true }) longitude?: number,
  ): Promise<Restaurant[]> {
    return this.restaurantService.searchRestaurants(query, latitude, longitude, radiusKm);
  }

  @Mutation(() => Restaurant)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.RESTAURANT_OWNER)
  async createRestaurant(
    @Args('createRestaurantInput') createRestaurantInput: CreateRestaurantInput,
    @Context() context: any,
  ): Promise<Restaurant> {
    const { user } = context.req;
    const ownerId = user.role === UserRole.RESTAURANT_OWNER ? user.userId : undefined;
    return this.restaurantService.create(createRestaurantInput, ownerId);
  }

  @Mutation(() => Restaurant)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.RESTAURANT_OWNER)
  async updateRestaurant(
    @Args('id') id: string,
    @Args('updateRestaurantInput') updateRestaurantInput: UpdateRestaurantInput,
    @Context() context: any,
  ): Promise<Restaurant> {
    const { user } = context.req;
    return this.restaurantService.update(id, updateRestaurantInput, user.userId, user.role);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.RESTAURANT_OWNER)
  async removeRestaurant(
    @Args('id') id: string,
    @Context() context: any,
  ): Promise<boolean> {
    const { user } = context.req;
    return this.restaurantService.remove(id, user.userId, user.role);
  }

  @Mutation(() => Restaurant)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async updateRestaurantStatus(
    @Args('updateStatusInput') updateStatusInput: UpdateRestaurantStatusInput,
  ): Promise<Restaurant> {
    return this.restaurantService.updateStatus(updateStatusInput);
  }

  @ResolveField(() => [Booking], { nullable: true })
  async bookings(@Parent() restaurant: Restaurant): Promise<Booking[]> {
    return restaurant.bookings || [];
  }
} 