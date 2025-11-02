const { Client } = require('pg');

async function cleanupSampleData() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    database: 'restaurant_recommendation',
    user: 'postgres',
    password: 'password',
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // First, let's see what we have
    const restaurantsBefore = await client.query('SELECT COUNT(*) as count FROM restaurants');
    const hotelsBefore = await client.query('SELECT COUNT(*) as count FROM hotels');
    
    console.log(`\nBefore cleanup:`);
    console.log(`- Restaurants: ${restaurantsBefore.rows[0].count}`);
    console.log(`- Hotels: ${hotelsBefore.rows[0].count}`);

    // Delete all sample restaurants
    const deleteRestaurants = await client.query('DELETE FROM restaurants');
    console.log(`\n✅ Deleted ${deleteRestaurants.rowCount} restaurants`);

    // Delete all sample hotels
    const deleteHotels = await client.query('DELETE FROM hotels');
    console.log(`✅ Deleted ${deleteHotels.rowCount} hotels`);

    // Verify deletion
    const restaurantsAfter = await client.query('SELECT COUNT(*) as count FROM restaurants');
    const hotelsAfter = await client.query('SELECT COUNT(*) as count FROM hotels');
    
    console.log(`\nAfter cleanup:`);
    console.log(`- Restaurants: ${restaurantsAfter.rows[0].count}`);
    console.log(`- Hotels: ${hotelsAfter.rows[0].count}`);

    console.log('\n🎉 Sample data cleanup completed successfully!');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.end();
  }
}

cleanupSampleData(); 