import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Restaurant, RestaurantStatus } from '../entities/restaurant.entity';
import { CreateRestaurantInput, UpdateRestaurantInput, UpdateRestaurantStatusInput } from '../dto/restaurant.dto';
import { calculateDistance } from '../utils/distance.util';
import { UserRole } from '../entities/user.entity';

@Injectable()
export class RestaurantService {
  constructor(
    @InjectRepository(Restaurant)
    private restaurantRepository: Repository<Restaurant>,
  ) {}

  async create(createRestaurantInput: CreateRestaurantInput, ownerId?: string): Promise<Restaurant> {
    const restaurant = this.restaurantRepository.create({
      ...createRestaurantInput,
      ownerId,
    });
    return await this.restaurantRepository.save(restaurant);
  }

  async findAll(): Promise<Restaurant[]> {
    console.log('🔍 findAll() called - looking for approved and active restaurants');
    
    const restaurants = await this.restaurantRepository.find({
      where: { isActive: true, status: RestaurantStatus.APPROVED },
      order: { rating: 'DESC' },
    });
    
    console.log(`✅ Found ${restaurants.length} approved restaurants:`, restaurants.map(r => r.name));
    
    return restaurants;
  }

  async findAllPending(): Promise<Restaurant[]> {
    return await this.restaurantRepository.find({
      where: { status: RestaurantStatus.PENDING },
      relations: ['owner'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Restaurant> {
    const restaurant = await this.restaurantRepository.findOne({
      where: { id, isActive: true, status: RestaurantStatus.APPROVED },
    });
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }
    return restaurant;
  }

  async findOneWithStatus(id: string): Promise<Restaurant> {
    const restaurant = await this.restaurantRepository.findOne({
      where: { id },
      relations: ['owner'],
    });
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }
    return restaurant;
  }

  async findByOwner(ownerId: string): Promise<Restaurant[]> {
    return await this.restaurantRepository.find({
      where: { ownerId, isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findApprovedByOwner(ownerId: string): Promise<Restaurant[]> {
    return await this.restaurantRepository.find({
      where: { ownerId, isActive: true, status: RestaurantStatus.APPROVED },
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, updateRestaurantInput: UpdateRestaurantInput, userId?: string, userRole?: UserRole): Promise<Restaurant> {
    const restaurant = await this.findOne(id);
    
    // Check if user has permission to update this restaurant
    if (userRole !== UserRole.ADMIN && restaurant.ownerId !== userId) {
      throw new ForbiddenException('You do not have permission to update this restaurant');
    }
    
    Object.assign(restaurant, updateRestaurantInput);
    return await this.restaurantRepository.save(restaurant);
  }

  async remove(id: string, userId?: string, userRole?: UserRole): Promise<boolean> {
    const restaurant = await this.findOneWithStatus(id);
    
    // Check if user has permission to delete this restaurant
    if (userRole !== UserRole.ADMIN && restaurant.ownerId !== userId) {
      throw new ForbiddenException('You do not have permission to delete this restaurant');
    }
    
    // For admin users, actually delete the restaurant and associated bookings
    if (userRole === UserRole.ADMIN) {
      // Delete associated bookings first to avoid foreign key constraints
      await this.restaurantRepository
        .createQueryBuilder()
        .delete()
        .from('bookings')
        .where('restaurantId = :restaurantId', { restaurantId: id })
        .execute();
      
      // Then delete the restaurant
      await this.restaurantRepository.remove(restaurant);
    } else {
      // For restaurant owners, use soft delete (set isActive = false)
      restaurant.isActive = false;
      await this.restaurantRepository.save(restaurant);
    }
    
    return true;
  }

  async findNearby(
    latitude: number,
    longitude: number,
    radiusKm: number = 10,
    limit: number = 20,
  ): Promise<Restaurant[]> {
    const restaurants = await this.restaurantRepository.find({
      where: { isActive: true, status: RestaurantStatus.APPROVED },
      order: { rating: 'DESC' },
    });

    // Calculate distances and filter by radius
    const restaurantsWithDistance = restaurants
      .map((restaurant) => {
        const distance = calculateDistance(
          latitude,
          longitude,
          restaurant.latitude,
          restaurant.longitude,
        );
        return {
          ...restaurant,
          distance,
        };
      })
      .filter((restaurant) => restaurant.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, limit);

    return restaurantsWithDistance;
  }

  async searchRestaurants(
    query: string,
    latitude?: number,
    longitude?: number,
    radiusKm: number = 10,
  ): Promise<Restaurant[]> {
    let restaurants = await this.restaurantRepository
      .createQueryBuilder('restaurant')
      .where('restaurant.isActive = :isActive', { isActive: true })
      .andWhere('restaurant.status = :status', { status: RestaurantStatus.APPROVED })
      .andWhere(
        '(restaurant.name ILIKE :query OR restaurant.cuisine ILIKE :query OR restaurant.description ILIKE :query)',
        { query: `%${query}%` },
      )
      .orderBy('restaurant.rating', 'DESC')
      .getMany();

    if (latitude && longitude) {
      // Add distance calculation and filter by radius
      restaurants = restaurants
        .map((restaurant) => {
          const distance = calculateDistance(
            latitude,
            longitude,
            restaurant.latitude,
            restaurant.longitude,
          );
          return {
            ...restaurant,
            distance,
          };
        })
        .filter((restaurant) => restaurant.distance <= radiusKm)
        .sort((a, b) => a.distance - b.distance);
    }

    return restaurants;
  }

  async updateStatus(updateStatusInput: UpdateRestaurantStatusInput): Promise<Restaurant> {
    const restaurant = await this.findOneWithStatus(updateStatusInput.restaurantId);
    
    if (restaurant.status !== RestaurantStatus.PENDING) {
      throw new ForbiddenException('Only pending restaurants can have their status updated');
    }

    restaurant.status = updateStatusInput.status as RestaurantStatus;
    return await this.restaurantRepository.save(restaurant);
  }

  async getPendingRestaurants(): Promise<Restaurant[]> {
    return await this.findAllPending();
  }

  async findAllForAdmin(): Promise<Restaurant[]> {
    return await this.restaurantRepository.find({
      where: { isActive: true },
      relations: ['owner'],
      order: { createdAt: 'DESC' },
    });
  }
} 