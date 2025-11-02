import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../entities/user.entity';
import { Restaurant, RestaurantStatus } from '../entities/restaurant.entity';

import { Booking, BookingStatus } from '../entities/booking.entity';
import { DashboardStats, RestaurantOwnerStats, UserStats, RecentActivity } from '../dto/dashboard.dto';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Restaurant)
    private readonly restaurantRepository: Repository<Restaurant>,

    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
  ) {}

  async getAdminDashboardStats(): Promise<DashboardStats> {
    const [
      totalUsers,
      totalRestaurants,
      totalBookings,
      totalRevenue,
      activeBookings,
      pendingBookings,
      completedBookings,
      cancelledBookings,
    ] = await Promise.all([
      this.userRepository.count(),
      this.restaurantRepository.count(),
      this.bookingRepository.count(),
      // Calculate admin revenue as 10% commission from all restaurant owners' revenue
      this.bookingRepository
        .createQueryBuilder('booking')
        .leftJoin('booking.restaurant', 'restaurant')
        .where('restaurant.status = :restaurantStatus', { restaurantStatus: RestaurantStatus.APPROVED })
        .select('SUM(booking.totalAmount)', 'total')
        .getRawOne()
        .then(result => {
          const totalRestaurantRevenue = parseFloat(result?.total || '0');
          // Admin gets 10% commission
          return totalRestaurantRevenue * 0.1;
        }),
      this.bookingRepository.count({ where: { status: BookingStatus.CONFIRMED } }),
      this.bookingRepository.count({ where: { status: BookingStatus.PENDING } }),
      this.bookingRepository.count({ where: { status: BookingStatus.COMPLETED } }),
      this.bookingRepository.count({ where: { status: BookingStatus.CANCELLED } }),
    ]);

    return {
      totalUsers,
      totalRestaurants,
      totalBookings,
      totalRevenue,
      activeBookings,
      pendingBookings,
      completedBookings,
      cancelledBookings,
    };
  }

  async getRestaurantOwnerDashboardStats(userId: string): Promise<RestaurantOwnerStats> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['restaurants'],
    });

    if (!user || user.role !== UserRole.RESTAURANT_OWNER) {
      throw new Error('User not found or not a restaurant owner');
    }

    // Ensure restaurants array exists and is not undefined
    const restaurants = user.restaurants || [];
    const restaurantIds = restaurants.map(r => r.id);
    
    if (restaurantIds.length === 0) {
      return {
        totalRestaurants: 0,
        totalBookings: 0,
        totalRevenue: 0,
        activeBookings: 0,
        pendingBookings: 0,
        completedBookings: 0,
        cancelledBookings: 0,
        averageRating: 0,
        totalReviews: 0,
        pendingRestaurants: 0,
        approvedRestaurants: 0,
      };
    }

    const [
      totalBookings,
      totalRevenue,
      activeBookings,
      pendingBookings,
      completedBookings,
      cancelledBookings,
      averageRating,
      totalReviews,
      pendingRestaurants,
      approvedRestaurants,
    ] = await Promise.all([
      this.bookingRepository
        .createQueryBuilder('booking')
        .leftJoin('booking.restaurant', 'restaurant')
        .where('restaurant.id IN (:...restaurantIds)', { restaurantIds })
        .andWhere('restaurant.status = :restaurantStatus', { restaurantStatus: RestaurantStatus.APPROVED })
        .getCount(),
      this.bookingRepository
        .createQueryBuilder('booking')
        .leftJoin('booking.restaurant', 'restaurant')
        .where('restaurant.id IN (:...restaurantIds)', { restaurantIds })
        .andWhere('restaurant.status = :restaurantStatus', { restaurantStatus: RestaurantStatus.APPROVED })
        .select('SUM(booking.totalAmount)', 'total')
        .getRawOne()
        .then(result => {
          const totalRevenue = parseFloat(result?.total || '0');
          // Restaurant owner gets 90% of their bookings (10% goes to admin as commission)
          return totalRevenue * 0.9;
        }),
      this.bookingRepository
        .createQueryBuilder('booking')
        .leftJoin('booking.restaurant', 'restaurant')
        .where('restaurant.id IN (:...restaurantIds)', { restaurantIds })
        .andWhere('restaurant.status = :restaurantStatus', { restaurantStatus: RestaurantStatus.APPROVED })
        .andWhere('booking.status = :bookingStatus', { bookingStatus: BookingStatus.CONFIRMED })
        .getCount(),
      this.bookingRepository
        .createQueryBuilder('booking')
        .leftJoin('booking.restaurant', 'restaurant')
        .where('restaurant.id IN (:...restaurantIds)', { restaurantIds })
        .andWhere('restaurant.status = :restaurantStatus', { restaurantStatus: RestaurantStatus.APPROVED })
        .andWhere('booking.status = :bookingStatus', { bookingStatus: BookingStatus.PENDING })
        .getCount(),
      this.bookingRepository
        .createQueryBuilder('booking')
        .leftJoin('booking.restaurant', 'restaurant')
        .where('restaurant.id IN (:...restaurantIds)', { restaurantIds })
        .andWhere('restaurant.status = :restaurantStatus', { restaurantStatus: RestaurantStatus.APPROVED })
        .andWhere('booking.status = :bookingStatus', { bookingStatus: BookingStatus.COMPLETED })
        .getCount(),
      this.bookingRepository
        .createQueryBuilder('booking')
        .leftJoin('booking.restaurant', 'restaurant')
        .where('restaurant.id IN (:...restaurantIds)', { restaurantIds })
        .andWhere('restaurant.status = :restaurantStatus', { restaurantStatus: RestaurantStatus.APPROVED })
        .andWhere('booking.status = :bookingStatus', { bookingStatus: BookingStatus.CANCELLED })
        .getCount(),
      this.restaurantRepository
        .createQueryBuilder('restaurant')
        .where('restaurant.id IN (:...restaurantIds)', { restaurantIds })
        .select('AVG(restaurant.rating)', 'average')
        .getRawOne()
        .then(result => parseFloat(result?.average || '0')),
      this.restaurantRepository
        .createQueryBuilder('restaurant')
        .where('restaurant.id IN (:...restaurantIds)', { restaurantIds })
        .select('SUM(restaurant.reviewCount)', 'total')
        .getRawOne()
        .then(result => parseInt(result?.total || '0')),
      this.restaurantRepository
        .createQueryBuilder('restaurant')
        .where('restaurant.id IN (:...restaurantIds)', { restaurantIds })
        .andWhere('restaurant.status = :restaurantStatus', { restaurantStatus: RestaurantStatus.PENDING })
        .getCount(),
      this.restaurantRepository
        .createQueryBuilder('restaurant')
        .where('restaurant.id IN (:...restaurantIds)', { restaurantIds })
        .andWhere('restaurant.status = :restaurantStatus', { restaurantStatus: RestaurantStatus.APPROVED })
        .getCount(),
    ]);

    return {
      totalRestaurants: restaurantIds.length,
      totalBookings,
      totalRevenue,
      activeBookings,
      pendingBookings,
      completedBookings,
      cancelledBookings,
      averageRating,
      totalReviews,
      pendingRestaurants,
      approvedRestaurants,
    };
  }

  async getUserDashboardStats(userId: string): Promise<UserStats> {
    const [
      totalBookings,
      activeBookings,
      completedBookings,
      cancelledBookings,
      totalSpent,
    ] = await Promise.all([
      this.bookingRepository
        .createQueryBuilder('booking')
        .leftJoin('booking.user', 'user')
        .where('user.id = :userId', { userId })
        .getCount(),
      this.bookingRepository
        .createQueryBuilder('booking')
        .leftJoin('booking.user', 'user')
        .where('user.id = :userId', { userId })
        .andWhere('booking.status = :status', { status: BookingStatus.CONFIRMED })
        .getCount(),
      this.bookingRepository
        .createQueryBuilder('booking')
        .leftJoin('booking.user', 'user')
        .where('user.id = :userId', { userId })
        .andWhere('booking.status = :status', { status: BookingStatus.COMPLETED })
        .getCount(),
      this.bookingRepository
        .createQueryBuilder('booking')
        .leftJoin('booking.user', 'user')
        .where('user.id = :userId', { userId })
        .andWhere('booking.status = :status', { status: BookingStatus.CANCELLED })
        .getCount(),
      this.bookingRepository
        .createQueryBuilder('booking')
        .where('booking.user.id = :userId', { userId })
        .andWhere('booking.status IN (:...statuses)', { 
          statuses: [BookingStatus.COMPLETED, BookingStatus.CONFIRMED] 
        })
        .select('SUM(booking.totalAmount)', 'total')
        .getRawOne()
        .then(result => parseFloat(result?.total || '0')),
    ]);

    // For now, we'll set favorite restaurants to 0
    // This could be enhanced with a favorites system later
    const favoriteRestaurants = 0;

    return {
      totalBookings,
      activeBookings,
      completedBookings,
      cancelledBookings,
      totalSpent,
      favoriteRestaurants,
    };
  }

  async getRecentActivities(userId: string, userRole: UserRole): Promise<RecentActivity[]> {
    const activities: RecentActivity[] = [];

    if (userRole === UserRole.ADMIN) {
      // Get recent bookings, new users, new restaurants
      const recentBookings = await this.bookingRepository.find({
        relations: ['user', 'restaurant'],
        order: { createdAt: 'DESC' },
        take: 5,
      });

      const recentUsers = await this.userRepository.find({
        order: { createdAt: 'DESC' },
        take: 3,
      });

      const recentRestaurants = await this.restaurantRepository.find({
        order: { createdAt: 'DESC' },
        take: 3,
      });

      // Add booking activities
      recentBookings.forEach(booking => {
        if (booking.user && booking.restaurant) {
          activities.push({
            id: `booking-${booking.id}`,
            type: 'booking',
            title: 'New Booking',
            description: `${booking.user.firstName} ${booking.user.lastName} booked ${booking.restaurant.name}`,
            timestamp: booking.createdAt,
            entityId: booking.id,
          });
        }
      });

      // Add user activities
      recentUsers.forEach(user => {
        if (user.firstName && user.lastName) {
          activities.push({
            id: `user-${user.id}`,
            type: 'user',
            title: 'New User Registration',
            description: `${user.firstName} ${user.lastName} joined the platform`,
            timestamp: user.createdAt,
            entityId: user.id,
          });
        }
      });

      // Add restaurant activities
      recentRestaurants.forEach(restaurant => {
        if (restaurant.name) {
          activities.push({
            id: `restaurant-${restaurant.id}`,
            type: 'restaurant',
            title: 'New Restaurant Added',
            description: `${restaurant.name} was added to the platform`,
            timestamp: restaurant.createdAt,
            entityId: restaurant.id,
          });
        }
      });
    } else if (userRole === UserRole.RESTAURANT_OWNER) {
      // Get recent bookings for user's restaurants
      const user = await this.userRepository.findOne({
        where: { id: userId },
        relations: ['restaurants'],
      });

      if (user && user.restaurants && user.restaurants.length > 0) {
        const restaurantIds = user.restaurants.map(r => r.id);
        const recentBookings = await this.bookingRepository
          .createQueryBuilder('booking')
          .leftJoinAndSelect('booking.user', 'user')
          .leftJoinAndSelect('booking.restaurant', 'restaurant')
          .where('restaurant.id IN (:...restaurantIds)', { restaurantIds })
          .orderBy('booking.createdAt', 'DESC')
          .take(10)
          .getMany();

        recentBookings.forEach(booking => {
          if (booking.user && booking.restaurant) {
            activities.push({
              id: `booking-${booking.id}`,
              type: 'booking',
              title: 'New Booking',
              description: `${booking.user.firstName} ${booking.user.lastName} booked ${booking.restaurant.name}`,
              timestamp: booking.createdAt,
              entityId: booking.id,
            });
          }
        });
      }
    } else {
      // Regular user - get their recent bookings
      const recentBookings = await this.bookingRepository
        .createQueryBuilder('booking')
        .leftJoinAndSelect('booking.restaurant', 'restaurant')
        .where('booking.user.id = :userId', { userId })
        .orderBy('booking.createdAt', 'DESC')
        .take(10)
        .getMany();

      recentBookings.forEach(booking => {
        if (booking.restaurant) {
          activities.push({
            id: `booking-${booking.id}`,
            type: 'booking',
            title: 'Booking Update',
            description: `Your booking at ${booking.restaurant.name} is ${booking.status.toLowerCase()}`,
            timestamp: booking.updatedAt,
            entityId: booking.id,
          });
        }
      });
    }

    // Sort by timestamp and return top 10
    return activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10);
  }
} 