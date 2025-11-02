import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Restaurant } from './entities/restaurant.entity';


async function cleanup() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const restaurantRepository = app.get<Repository<Restaurant>>(getRepositoryToken(Restaurant));


  try {
    console.log('🧹 Starting cleanup of sample data...');

    // Count before cleanup
    const restaurantsBefore = await restaurantRepository.count();
    
    console.log(`\nBefore cleanup:`);
    console.log(`- Restaurants: ${restaurantsBefore}`);

    // Delete all restaurants
    const deleteRestaurants = await restaurantRepository.delete({});
    console.log(`\n✅ Deleted ${deleteRestaurants.affected} restaurants`);

    // Count after cleanup
    const restaurantsAfter = await restaurantRepository.count();
    
    console.log(`\nAfter cleanup:`);
    console.log(`- Restaurants: ${restaurantsAfter}`);

    console.log('\n🎉 Sample data cleanup completed successfully!');

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
  } finally {
    await app.close();
  }
}

cleanup(); 