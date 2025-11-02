const { Client } = require('pg');

async function checkRestaurantStatus() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    database: 'restaurant_db',
    user: 'postgres',
    password: 'password',
  });

  try {
    await client.connect();
    
    // Check all restaurants and their status
    const result = await client.query(`
      SELECT id, name, status, "isActive", "createdAt"
      FROM restaurants
      ORDER BY "createdAt" DESC
    `);
    
    console.log('Current Restaurant Status:');
    console.log('========================');
    
    result.rows.forEach((restaurant, index) => {
      console.log(`${index + 1}. ${restaurant.name}`);
      console.log(`   ID: ${restaurant.id}`);
      console.log(`   Status: ${restaurant.status}`);
      console.log(`   Active: ${restaurant.isActive}`);
      console.log(`   Created: ${restaurant.createdAt}`);
      console.log('');
    });
    
    // Count by status
    const statusCount = await client.query(`
      SELECT status, COUNT(*) as count
      FROM restaurants
      WHERE "isActive" = true
      GROUP BY status
    `);
    
    console.log('Status Summary:');
    console.log('===============');
    statusCount.rows.forEach(row => {
      console.log(`${row.status}: ${row.count} restaurants`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.end();
  }
}

checkRestaurantStatus(); 