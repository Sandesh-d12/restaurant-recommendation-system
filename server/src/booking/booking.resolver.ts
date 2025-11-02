import { Resolver, Query, Mutation, Args, ResolveField, Parent, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { BookingService } from './booking.service';
import { Booking, BookingStatus } from '../entities/booking.entity';
import { CreateBookingInput, UpdateBookingInput } from '../dto/booking.dto';
import { BookingStats } from '../dto/booking-stats.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { UserRole } from '../entities/user.entity';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { User } from '../entities/user.entity';
import { Restaurant } from '../entities/restaurant.entity';

@Resolver(() => Booking)
export class BookingResolver {
  constructor(private readonly bookingService: BookingService) {}

  @Query(() => [Booking])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async bookings(): Promise<Booking[]> {
    return this.bookingService.findAll();
  }

  @Query(() => [Booking])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async allBookings(): Promise<Booking[]> {
    return this.bookingService.findAll();
  }

  @Query(() => Booking)
  @UseGuards(JwtAuthGuard)
  async booking(@Args('id') id: string): Promise<Booking> {
    return this.bookingService.findOne(id);
  }

  @Query(() => [Booking])
  @UseGuards(JwtAuthGuard)
  async myBookings(@Context() context: any): Promise<Booking[]> {
    const userId = context.req.user.userId;
    return this.bookingService.findByUser(userId);
  }

  @Query(() => [Booking])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  async myRestaurantBookings(
    @Args('restaurantId', { nullable: true }) restaurantId: string,
    @Context() context: any,
  ): Promise<Booking[]> {
    const userId = context.req.user.userId;
    return this.bookingService.findByRestaurantOwner(userId, restaurantId);
  }

  @Query(() => [Booking])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async restaurantBookings(@Args('restaurantId') restaurantId: string): Promise<Booking[]> {
    return this.bookingService.findByRestaurant(restaurantId);
  }

  @Query(() => BookingStats)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminBookingStats(@Context() context: any): Promise<BookingStats> {
    return this.bookingService.getBookingStats();
  }

  @Query(() => BookingStats)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  async restaurantOwnerBookingStats(
    @Args('restaurantId', { nullable: true }) restaurantId: string,
    @Context() context: any,
  ): Promise<BookingStats> {
    const userId = context.req.user.userId;
    return this.bookingService.getBookingStatsForOwner(userId, restaurantId);
  }

  @Mutation(() => Booking)
  @UseGuards(JwtAuthGuard)
  async createBooking(
    @Args('createBookingInput') createBookingInput: CreateBookingInput,
    @Context() context: any,
  ): Promise<Booking> {
    const userId = context.req.user.userId;
    return this.bookingService.create(userId, createBookingInput);
  }

  @Mutation(() => Booking)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  async updateBooking(
    @Args('id') id: string,
    @Args('updateBookingInput') updateBookingInput: UpdateBookingInput,
    @Context() context: any,
  ): Promise<Booking> {
    const userId = context.req.user.userId;
    return this.bookingService.update(id, updateBookingInput, userId, UserRole.RESTAURANT_OWNER);
  }

  @Mutation(() => Booking)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  async updateBookingStatus(
    @Args('id') id: string,
    @Args('status') status: BookingStatus,
    @Context() context: any,
  ): Promise<Booking> {
    const userId = context.req.user.userId;
    return this.bookingService.updateStatus(id, status, userId, UserRole.RESTAURANT_OWNER);
  }

  @Mutation(() => Booking)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  async markBookingAsPaid(
    @Args('id') id: string,
    @Context() context: any,
  ): Promise<Booking> {
    const userId = context.req.user.userId;
    return this.bookingService.markAsPaid(id, userId, UserRole.RESTAURANT_OWNER);
  }

  @Mutation(() => Booking)
  @UseGuards(JwtAuthGuard)
  async cancelBooking(@Args('id') id: string, @Context() context: any): Promise<Booking> {
    const userId = context.req.user.userId;
    const userRole = context.req.user.role;
    
    return this.bookingService.updateStatus(id, BookingStatus.CANCELLED, userId, userRole);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  async removeBooking(
    @Args('id') id: string,
    @Context() context: any,
  ): Promise<boolean> {
    const userId = context.req.user.userId;
    return this.bookingService.remove(id, userId, UserRole.RESTAURANT_OWNER);
  }

  @ResolveField(() => User)
  async user(@Parent() booking: Booking): Promise<User> {
    return booking.user;
  }

  @ResolveField(() => Restaurant)
  async restaurant(@Parent() booking: Booking): Promise<Restaurant> {
    return booking.restaurant;
  }

  // Debug query to check restaurants
  @Query(() => String)
  async debugRestaurants(): Promise<string> {
    const restaurants = await this.bookingService.debugRestaurants();
    return `Found ${restaurants.length} restaurants: ${restaurants.map(r => r.name).join(', ')}`;
  }
} 