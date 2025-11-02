const { Client } = require('pg');

async function testRestaurants() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    database: 'restaurant_db',
    user: 'postgres',
    password: 'postgres',
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Check all restaurants
    const allRestaurants = await client.query(`
      SELECT id, name, status, "isActive", "ownerId" 
      FROM restaurants 
      ORDER BY name
    `);
    
    console.log('\n=== ALL RESTAURANTS ===');
    allRestaurants.rows.forEach(r => {
      console.log(`${r.name}: status=${r.status}, active=${r.isActive}, ownerId=${r.ownerId || 'null'}`);
    });

    // Check approved restaurants only
    const approvedRestaurants = await client.query(`
      SELECT id, name, status, "isActive", "ownerId" 
      FROM restaurants 
      WHERE status = 'APPROVED' AND "isActive" = true
      ORDER BY name
    `);
    
    console.log('\n=== APPROVED & ACTIVE RESTAURANTS (what users should see) ===');
    approvedRestaurants.rows.forEach(r => {
      console.log(`${r.name}: status=${r.status}, active=${r.isActive}, ownerId=${r.ownerId || 'null'}`);
    });

    // Check pending restaurants
    const pendingRestaurants = await client.query(`
      SELECT id, name, status, "isActive", "ownerId" 
      FROM restaurants 
      WHERE status = 'PENDING'
      ORDER BY name
    `);
    
    console.log('\n=== PENDING RESTAURANTS ===');
    pendingRestaurants.rows.forEach(r => {
      console.log(`${r.name}: status=${r.status}, active=${r.isActive}, ownerId=${r.ownerId || 'null'}`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.end();
  }
}

testRestaurants(); 