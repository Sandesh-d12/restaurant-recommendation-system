const { Client } = require('pg');

async function approveRestaurants() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    database: 'restaurant_db',
    user: 'postgres',
    password: 'password',
  });

  try {
    await client.connect();
    
    // Approve the first 5 restaurants
    const result = await client.query(`
      UPDATE restaurants 
      SET status = 'APPROVED'
      WHERE id IN (
        SELECT id 
        FROM restaurants 
        WHERE "isActive" = true 
        ORDER BY "createdAt" 
        LIMIT 5
      )
      RETURNING id, name, status
    `);
    
    console.log('Approved Restaurants:');
    console.log('====================');
    
    result.rows.forEach((restaurant, index) => {
      console.log(`${index + 1}. ${restaurant.name} (${restaurant.id})`);
    });
    
    // Show current status summary
    const statusCount = await client.query(`
      SELECT status, COUNT(*) as count
      FROM restaurants
      WHERE "isActive" = true
      GROUP BY status
    `);
    
    console.log('\nCurrent Status Summary:');
    console.log('=======================');
    statusCount.rows.forEach(row => {
      console.log(`${row.status}: ${row.count} restaurants`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.end();
  }
}

approveRestaurants(); 