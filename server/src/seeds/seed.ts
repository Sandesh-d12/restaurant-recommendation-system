import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../entities/user.entity';
import { Restaurant, RestaurantStatus } from '../entities/restaurant.entity';

import * as bcrypt from 'bcryptjs';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const userRepository = app.get<Repository<User>>(getRepositoryToken(User));
  const restaurantRepository = app.get<Repository<Restaurant>>(getRepositoryToken(Restaurant));


  try {
    // Create admin user
    const adminExists = await userRepository.findOne({ where: { email: 'admin@restaurant.com' } });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const adminUser = userRepository.create({
        email: 'admin@restaurant.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: UserRole.ADMIN,
        phoneNumber: '+1234567890',
      });
      await userRepository.save(adminUser);
      console.log('✅ Admin user created');
    }

    // Create restaurant owner user
    const ownerExists = await userRepository.findOne({ where: { email: 'owner@restaurant.com' } });
    if (!ownerExists) {
      const hashedPassword = await bcrypt.hash('owner123', 10);
      const ownerUser = userRepository.create({
        email: 'owner@restaurant.com',
        password: hashedPassword,
        firstName: 'Restaurant',
        lastName: 'Owner',
        role: UserRole.RESTAURANT_OWNER,
        phoneNumber: '+1234567891',
      });
      await userRepository.save(ownerUser);
      console.log('✅ Restaurant owner user created');
    }

    // Create sample restaurants
    const sampleRestaurants = [
      {
        name: 'Pizza Palace',
        description: 'Authentic Italian pizza with fresh ingredients and wood-fired ovens.',
        address: '123 Main St, Downtown',
        latitude: 40.7128,
        longitude: -74.0060,
        rating: 4.5,
        cuisine: 'Italian',
        priceRange: '$$',
        phoneNumber: '+1-555-0123',
        openingHours: '11:00 AM - 10:00 PM',
        reviewCount: 150,
        ownerId: undefined, // Will be assigned to restaurant owner
      },
      {
        name: 'Sushi Master',
        description: 'Fresh sushi and sashimi prepared by expert chefs with premium fish.',
        address: '456 Oak Ave, Midtown',
        latitude: 40.7589,
        longitude: -73.9851,
        rating: 4.8,
        cuisine: 'Japanese',
        priceRange: '$$$',
        phoneNumber: '+1-555-0124',
        openingHours: '12:00 PM - 11:00 PM',
        reviewCount: 200,
        ownerId: undefined, // Will be assigned to restaurant owner
      },
      {
        name: 'Burger Joint',
        description: 'Classic American burgers with hand-cut fries and milkshakes.',
        address: '789 Pine St, Uptown',
        latitude: 40.7505,
        longitude: -73.9934,
        rating: 4.2,
        cuisine: 'American',
        priceRange: '$',
        phoneNumber: '+1-555-0125',
        openingHours: '10:00 AM - 9:00 PM',
        reviewCount: 120,
        ownerId: undefined, // Will be assigned to restaurant owner
      },
      {
        name: 'Taco Fiesta',
        description: 'Authentic Mexican tacos with fresh salsa and homemade tortillas.',
        address: '321 Elm St, Downtown',
        latitude: 40.7142,
        longitude: -74.0064,
        rating: 4.3,
        cuisine: 'Mexican',
        priceRange: '$',
        phoneNumber: '+1-555-0126',
        openingHours: '11:00 AM - 10:00 PM',
        reviewCount: 180,
        ownerId: undefined, // Will be assigned to restaurant owner
      },
      {
        name: 'Steak House',
        description: 'Premium steaks and fine dining experience with extensive wine list.',
        address: '654 Maple Dr, Luxury District',
        latitude: 40.7614,
        longitude: -73.9776,
        rating: 4.7,
        cuisine: 'Steakhouse',
        priceRange: '$$$$',
        phoneNumber: '+1-555-0127',
        openingHours: '5:00 PM - 11:00 PM',
        reviewCount: 95,
        ownerId: undefined, // Will be assigned to restaurant owner
      },
      {
        name: 'Vegan Garden',
        description: 'Plant-based cuisine with organic ingredients and creative dishes.',
        address: '987 Green St, Eco District',
        latitude: 40.7182,
        longitude: -73.9584,
        rating: 4.4,
        cuisine: 'Vegan',
        priceRange: '$$',
        phoneNumber: '+1-555-0128',
        openingHours: '10:00 AM - 9:00 PM',
        reviewCount: 110,
        ownerId: undefined, // Will be assigned to restaurant owner
      },
      {
        name: 'Thai Spice',
        description: 'Authentic Thai cuisine with bold flavors and traditional recipes.',
        address: '147 Spice Ave, International District',
        latitude: 40.7568,
        longitude: -73.9745,
        rating: 4.6,
        cuisine: 'Thai',
        priceRange: '$$',
        phoneNumber: '+1-555-0129',
        openingHours: '11:30 AM - 10:30 PM',
        reviewCount: 160,
        ownerId: undefined, // Will be assigned to restaurant owner
      },
      {
        name: 'Coffee Corner',
        description: 'Artisanal coffee and pastries in a cozy atmosphere.',
        address: '258 Brew St, Coffee District',
        latitude: 40.7245,
        longitude: -73.9969,
        rating: 4.1,
        cuisine: 'Cafe',
        priceRange: '$',
        phoneNumber: '+1-555-0130',
        openingHours: '7:00 AM - 7:00 PM',
        reviewCount: 85,
        ownerId: undefined, // Will be assigned to restaurant owner
      },
    ];

    // Get the restaurant owner to assign restaurants
    const restaurantOwner = await userRepository.findOne({ 
      where: { email: 'owner@restaurant.com' } 
    });

    for (const restaurantData of sampleRestaurants) {
      const existingRestaurant = await restaurantRepository.findOne({
        where: { name: restaurantData.name },
      });
      
      if (!existingRestaurant) {
        // Assign first 3 restaurants to the restaurant owner
        const isOwnerRestaurant = sampleRestaurants.indexOf(restaurantData) < 3;
        const restaurant = restaurantRepository.create({
          ...restaurantData,
          ownerId: isOwnerRestaurant && restaurantOwner ? restaurantOwner.id : undefined,
          status: isOwnerRestaurant ? RestaurantStatus.PENDING : RestaurantStatus.APPROVED, // Owner restaurants are pending, others are approved
        });
        await restaurantRepository.save(restaurant);
        console.log(`✅ Restaurant "${restaurantData.name}" created${isOwnerRestaurant ? ' (owned by restaurant owner)' : ''}`);
      }
    }



    console.log('🎉 Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await app.close();
  }
}

bootstrap(); 