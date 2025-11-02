import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus } from '../entities/booking.entity';
import { CreateBookingInput, UpdateBookingInput } from '../dto/booking.dto';
import { BookingStats } from '../dto/booking-stats.dto';
import { User, UserRole } from '../entities/user.entity';
import { Restaurant, RestaurantStatus } from '../entities/restaurant.entity';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Restaurant)
    private restaurantRepository: Repository<Restaurant>,
  ) {}

  async create(userId: string, createBookingInput: CreateBookingInput): Promise<Booking> {
    const { restaurantId, date, time, numberOfGuests, specialRequests, totalAmount } = createBookingInput;

    console.log('Creating booking with restaurantId:', restaurantId);

    // Check if restaurant exists and is approved
    const restaurant = await this.restaurantRepository.findOne({
      where: { id: restaurantId, isActive: true, status: RestaurantStatus.APPROVED },
    });
    if (!restaurant) {
      console.error('Restaurant not found or not approved:', restaurantId);
      throw new NotFoundException('Restaurant not found or not approved for bookings');
    }

    console.log('Restaurant found:', restaurant.name);

    // Check if user exists
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      console.error('User not found:', userId);
      throw new NotFoundException('User not found');
    }

    console.log('User found:', user.email);

    // Check if booking date is in the future
    const bookingDate = new Date(date);
    if (bookingDate < new Date()) {
      throw new BadRequestException('Booking date must be in the future');
    }

    const booking = this.bookingRepository.create({
      userId,
      restaurantId,
      date: bookingDate,
      time,
      numberOfGuests,
      specialRequests,
      totalAmount,
      status: BookingStatus.PENDING,
    });

    console.log('Booking created, saving...');
    const savedBooking = await this.bookingRepository.save(booking);
    console.log('Booking saved with ID:', savedBooking.id);
    
    // Return the booking with restaurant relation loaded
    console.log('Loading booking with relations...');
    const bookingWithRelations = await this.bookingRepository.findOne({
      where: { id: savedBooking.id },
      relations: ['restaurant', 'user'],
    });
    
    if (!bookingWithRelations) {
      console.error('Booking was created but could not be retrieved');
      throw new NotFoundException('Booking was created but could not be retrieved');
    }

    console.log('Booking with relations loaded successfully');
    console.log('Restaurant in booking:', bookingWithRelations.restaurant?.name);
    
    return bookingWithRelations;
  }

  async findAll(): Promise<Booking[]> {
    return await this.bookingRepository.find({
      relations: ['user', 'restaurant'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Booking> {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      relations: ['user', 'restaurant'],
    });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
    return booking;
  }

  async findByUser(userId: string): Promise<Booking[]> {
    return await this.bookingRepository.find({
      where: { userId },
      relations: ['restaurant'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByRestaurant(restaurantId: string): Promise<Booking[]> {
    return await this.bookingRepository.find({
      where: { restaurantId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByRestaurantOwner(ownerId: string, restaurantId?: string): Promise<Booking[]> {
    const queryBuilder = this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.restaurant', 'restaurant')
      .leftJoinAndSelect('booking.user', 'user')
      .where('restaurant.ownerId = :ownerId', { ownerId })
      .andWhere('restaurant.status = :status', { status: RestaurantStatus.APPROVED });

    if (restaurantId) {
      queryBuilder.andWhere('restaurant.id = :restaurantId', { restaurantId });
    }

    return await queryBuilder
      .orderBy('booking.createdAt', 'DESC')
      .getMany();
  }

  async update(id: string, updateBookingInput: UpdateBookingInput, userId?: string, userRole?: UserRole): Promise<Booking> {
    const booking = await this.findOne(id);
    
    // Restaurant owners can only update bookings for their approved restaurants
    if (userRole === UserRole.RESTAURANT_OWNER) {
      if (booking.restaurant.ownerId !== userId) {
        throw new ForbiddenException('You can only update bookings for your own restaurants');
      }
      if (booking.restaurant.status !== RestaurantStatus.APPROVED) {
        throw new ForbiddenException('You can only update bookings for approved restaurants');
      }
    } else if (userRole !== UserRole.ADMIN && booking.userId !== userId) {
      throw new ForbiddenException('You do not have permission to update this booking');
    }
    
    Object.assign(booking, updateBookingInput);
    return await this.bookingRepository.save(booking);
  }

  async updateStatus(id: string, status: BookingStatus, userId?: string, userRole?: UserRole): Promise<Booking> {
    const booking = await this.findOne(id);
    
    // Restaurant owners can only update status for bookings in their approved restaurants
    if (userRole === UserRole.RESTAURANT_OWNER) {
      if (booking.restaurant.ownerId !== userId) {
        throw new ForbiddenException('You can only update booking status for your own restaurants');
      }
      if (booking.restaurant.status !== RestaurantStatus.APPROVED) {
        throw new ForbiddenException('You can only update booking status for approved restaurants');
      }
    } else if (userRole !== UserRole.ADMIN && booking.userId !== userId) {
      throw new ForbiddenException('You do not have permission to update this booking status');
    }
    
    booking.status = status;
    await this.bookingRepository.save(booking);
    
    // Return the updated booking with relations loaded
    return await this.findOne(id);
  }

  async markAsPaid(id: string, userId?: string, userRole?: UserRole): Promise<Booking> {
    const booking = await this.findOne(id);
    
    // Restaurant owners can only mark bookings as paid for their approved restaurants
    if (userRole === UserRole.RESTAURANT_OWNER) {
      if (booking.restaurant.ownerId !== userId) {
        throw new ForbiddenException('You can only mark bookings as paid for your own restaurants');
      }
      if (booking.restaurant.status !== RestaurantStatus.APPROVED) {
        throw new ForbiddenException('You can only mark bookings as paid for approved restaurants');
      }
    } else if (userRole !== UserRole.ADMIN && booking.userId !== userId) {
      throw new ForbiddenException('You do not have permission to mark this booking as paid');
    }
    
    booking.isPaid = true;
    await this.bookingRepository.save(booking);
    
    // Return the updated booking with relations loaded
    return await this.findOne(id);
  }

  async remove(id: string, userId?: string, userRole?: UserRole): Promise<boolean> {
    const booking = await this.findOne(id);
    
    // Restaurant owners can only remove bookings for their approved restaurants
    if (userRole === UserRole.RESTAURANT_OWNER) {
      if (booking.restaurant.ownerId !== userId) {
        throw new ForbiddenException('You can only remove bookings for your own restaurants');
      }
      if (booking.restaurant.status !== RestaurantStatus.APPROVED) {
        throw new ForbiddenException('You can only remove bookings for approved restaurants');
      }
    } else if (userRole !== UserRole.ADMIN && booking.userId !== userId) {
      throw new ForbiddenException('You do not have permission to delete this booking');
    }
    
    await this.bookingRepository.remove(booking);
    return true;
  }

  async getBookingStats(): Promise<BookingStats> {
    const [total, pending, confirmed, cancelled, completed] = await Promise.all([
      this.bookingRepository.count(),
      this.bookingRepository.count({ where: { status: BookingStatus.PENDING } }),
      this.bookingRepository.count({ where: { status: BookingStatus.CONFIRMED } }),
      this.bookingRepository.count({ where: { status: BookingStatus.CANCELLED } }),
      this.bookingRepository.count({ where: { status: BookingStatus.COMPLETED } }),
    ]);

    // Calculate admin revenue as 10% commission from all restaurant owners' revenue
    const totalRevenueResult = await this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoin('booking.restaurant', 'restaurant')
      .where('restaurant.status = :restaurantStatus', { restaurantStatus: RestaurantStatus.APPROVED })
      .select('SUM(booking.totalAmount)', 'total')
      .getRawOne();
    
    const totalRestaurantRevenue = parseFloat(totalRevenueResult?.total || '0');
    const totalRevenue = totalRestaurantRevenue * 0.1; // Admin gets 10% commission

    return { total, pending, confirmed, cancelled, completed, totalRevenue };
  }

  async getBookingStatsForOwner(ownerId: string, restaurantId?: string): Promise<BookingStats> {
    const baseQuery = this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoin('booking.restaurant', 'restaurant')
      .where('restaurant.ownerId = :ownerId', { ownerId })
      .andWhere('restaurant.status = :restaurantStatus', { restaurantStatus: RestaurantStatus.APPROVED });

    if (restaurantId) {
      baseQuery.andWhere('restaurant.id = :restaurantId', { restaurantId });
    }

    const [total, pending, confirmed, cancelled, completed] = await Promise.all([
      baseQuery.clone().getCount(),
      baseQuery.clone().andWhere('booking.status = :bookingStatus', { bookingStatus: BookingStatus.PENDING }).getCount(),
      baseQuery.clone().andWhere('booking.status = :bookingStatus', { bookingStatus: BookingStatus.CONFIRMED }).getCount(),
      baseQuery.clone().andWhere('booking.status = :bookingStatus', { bookingStatus: BookingStatus.CANCELLED }).getCount(),
      baseQuery.clone().andWhere('booking.status = :bookingStatus', { bookingStatus: BookingStatus.COMPLETED }).getCount(),
    ]);

    // Calculate total revenue from owner's restaurant bookings
    const totalRevenueQuery = this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoin('booking.restaurant', 'restaurant')
      .select('SUM(booking.totalAmount)', 'total')
      .where('restaurant.ownerId = :ownerId', { ownerId })
      .andWhere('restaurant.status = :restaurantStatus', { restaurantStatus: RestaurantStatus.APPROVED });

    if (restaurantId) {
      totalRevenueQuery.andWhere('restaurant.id = :restaurantId', { restaurantId });
    }

    const totalRevenueResult = await totalRevenueQuery.getRawOne();
    const totalRevenue = parseFloat(totalRevenueResult?.total || '0') * 0.9; // Restaurant owner gets 90% (10% commission to admin)

    return { total, pending, confirmed, cancelled, completed, totalRevenue };
  }

  // Debug method to check restaurants
  async debugRestaurants(): Promise<any> {
    const restaurants = await this.restaurantRepository.find({
      where: { isActive: true },
      select: ['id', 'name', 'isActive']
    });
    
    console.log('Available restaurants:', restaurants);
    return restaurants;
  }
} 