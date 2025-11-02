# Test Data Setup Guide

## Overview
This document provides instructions for setting up test data to support comprehensive testing of the Restaurant Recommendation System.

---

## 1. Test User Accounts

### Regular Users
```json
{
  "email": "testuser@example.com",
  "password": "TestPassword123!",
  "firstName": "Test",
  "lastName": "User",
  "role": "USER"
}
```

```json
{
  "email": "john.doe@example.com",
  "password": "JohnDoe123!",
  "firstName": "John",
  "lastName": "Doe",
  "role": "USER"
}
```

### Admin Users
```json
{
  "email": "admin@example.com",
  "password": "AdminPassword123!",
  "firstName": "Admin",
  "lastName": "User",
  "role": "ADMIN"
}
```

```json
{
  "email": "manager@example.com",
  "password": "Manager123!",
  "firstName": "Restaurant",
  "lastName": "Manager",
  "role": "ADMIN"
}
```

---

## 2. Sample Restaurant Data

### Italian Restaurants
```json
{
  "name": "Pizza Palace",
  "description": "Authentic Italian pizza with fresh ingredients and wood-fired ovens.",
  "address": "123 Main St, Downtown",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "rating": 4.5,
  "cuisine": "Italian",
  "priceRange": "$$",
  "phoneNumber": "+1-555-0123",
  "openingHours": "11:00 AM - 10:00 PM",
  "reviewCount": 150
}
```

```json
{
  "name": "Bella Italia",
  "description": "Fine Italian dining with homemade pasta and traditional recipes.",
  "address": "456 Oak Ave, Midtown",
  "latitude": 40.7589,
  "longitude": -73.9851,
  "rating": 4.8,
  "cuisine": "Italian",
  "priceRange": "$$$",
  "phoneNumber": "+1-555-0124",
  "openingHours": "5:00 PM - 11:00 PM",
  "reviewCount": 89
}
```

### Asian Restaurants
```json
{
  "name": "Golden Dragon",
  "description": "Authentic Chinese cuisine with dim sum and traditional dishes.",
  "address": "789 Chinatown St, Chinatown",
  "latitude": 40.7158,
  "longitude": -73.9970,
  "rating": 4.2,
  "cuisine": "Chinese",
  "priceRange": "$$",
  "phoneNumber": "+1-555-0125",
  "openingHours": "10:00 AM - 11:00 PM",
  "reviewCount": 234
}
```

```json
{
  "name": "Sakura Sushi",
  "description": "Fresh sushi and Japanese cuisine in a modern setting.",
  "address": "321 Sushi Lane, East Village",
  "latitude": 40.7265,
  "longitude": -73.9865,
  "rating": 4.7,
  "cuisine": "Japanese",
  "priceRange": "$$$",
  "phoneNumber": "+1-555-0126",
  "openingHours": "11:30 AM - 10:30 PM",
  "reviewCount": 167
}
```

### American Restaurants
```json
{
  "name": "Burger Joint",
  "description": "Classic American burgers and comfort food.",
  "address": "654 Burger Blvd, West Side",
  "latitude": 40.7505,
  "longitude": -73.9934,
  "rating": 4.0,
  "cuisine": "American",
  "priceRange": "$",
  "phoneNumber": "+1-555-0127",
  "openingHours": "11:00 AM - 9:00 PM",
  "reviewCount": 312
}
```

```json
{
  "name": "Steakhouse Prime",
  "description": "Premium steaks and fine dining experience.",
  "address": "987 Steak St, Financial District",
  "latitude": 40.7069,
  "longitude": -74.0113,
  "rating": 4.9,
  "cuisine": "American",
  "priceRange": "$$$$",
  "phoneNumber": "+1-555-0128",
  "openingHours": "5:00 PM - 11:00 PM",
  "reviewCount": 78
}
```

### Mexican Restaurants
```json
{
  "name": "Taco Fiesta",
  "description": "Authentic Mexican tacos and street food.",
  "address": "147 Taco Way, Brooklyn",
  "latitude": 40.7182,
  "longitude": -73.9584,
  "rating": 4.3,
  "cuisine": "Mexican",
  "priceRange": "$",
  "phoneNumber": "+1-555-0129",
  "openingHours": "12:00 PM - 10:00 PM",
  "reviewCount": 189
}
```

### Indian Restaurants
```json
{
  "name": "Spice Garden",
  "description": "Traditional Indian cuisine with aromatic spices.",
  "address": "258 Curry Corner, Queens",
  "latitude": 40.7614,
  "longitude": -73.9776,
  "rating": 4.6,
  "cuisine": "Indian",
  "priceRange": "$$",
  "phoneNumber": "+1-555-0130",
  "openingHours": "11:00 AM - 11:00 PM",
  "reviewCount": 145
}
```

---

## 3. Sample Booking Data

### Active Bookings
```json
{
  "restaurantId": "restaurant-1",
  "userId": "user-1",
  "date": "2024-12-25",
  "time": "19:00",
  "numberOfGuests": 4,
  "status": "CONFIRMED",
  "totalAmount": 120.00,
  "isPaid": true,
  "specialRequests": "Window seat preferred"
}
```

```json
{
  "restaurantId": "restaurant-2",
  "userId": "user-1",
  "date": "2024-12-28",
  "time": "20:00",
  "numberOfGuests": 2,
  "status": "PENDING",
  "totalAmount": 85.00,
  "isPaid": false,
  "specialRequests": "Vegetarian options needed"
}
```

### Past Bookings
```json
{
  "restaurantId": "restaurant-3",
  "userId": "user-1",
  "date": "2024-11-15",
  "time": "18:30",
  "numberOfGuests": 6,
  "status": "COMPLETED",
  "totalAmount": 180.00,
  "isPaid": true,
  "specialRequests": "Birthday celebration"
}
```

### Cancelled Bookings
```json
{
  "restaurantId": "restaurant-4",
  "userId": "user-2",
  "date": "2024-12-20",
  "time": "19:30",
  "numberOfGuests": 3,
  "status": "CANCELLED",
  "totalAmount": 95.00,
  "isPaid": false,
  "specialRequests": null
}
```

---

## 4. Test Scenarios Data

### Search Test Data
- **Restaurant Names**: "Pizza", "Sushi", "Burger", "Taco", "Steak"
- **Cuisine Types**: "Italian", "Japanese", "American", "Mexican", "Chinese", "Indian"
- **Locations**: "Downtown", "Midtown", "Chinatown", "Brooklyn", "Queens"
- **Price Ranges**: "$", "$$", "$$$", "$$$$"

### Filter Test Data
- **Cuisine Filters**: All cuisine types available
- **Price Filters**: All price ranges available
- **Rating Filters**: 4.0+, 4.5+, 4.8+
- **Distance Filters**: 1km, 5km, 10km

### Booking Test Data
- **Dates**: Today, Tomorrow, Next week, Next month
- **Times**: 12:00, 18:00, 19:00, 20:00, 21:00
- **Guest Counts**: 1, 2, 4, 6, 8, 10, 15, 20
- **Special Requests**: "Window seat", "Vegetarian", "Birthday", "Anniversary", "Business meeting"

---

## 5. Database Setup Commands

### Create Test Users
```sql
-- Insert test users
INSERT INTO users (id, email, password, firstName, lastName, role, createdAt, updatedAt) VALUES
('user-1', 'testuser@example.com', 'hashed_password', 'Test', 'User', 'USER', NOW(), NOW()),
('user-2', 'john.doe@example.com', 'hashed_password', 'John', 'Doe', 'USER', NOW(), NOW()),
('admin-1', 'admin@example.com', 'hashed_password', 'Admin', 'User', 'ADMIN', NOW(), NOW()),
('admin-2', 'manager@example.com', 'hashed_password', 'Restaurant', 'Manager', 'ADMIN', NOW(), NOW());
```

### Create Test Restaurants
```sql
-- Insert test restaurants
INSERT INTO restaurants (id, name, description, address, latitude, longitude, rating, cuisine, priceRange, phoneNumber, openingHours, reviewCount, createdAt, updatedAt) VALUES
('restaurant-1', 'Pizza Palace', 'Authentic Italian pizza with fresh ingredients and wood-fired ovens.', '123 Main St, Downtown', 40.7128, -74.0060, 4.5, 'Italian', '$$', '+1-555-0123', '11:00 AM - 10:00 PM', 150, NOW(), NOW()),
('restaurant-2', 'Bella Italia', 'Fine Italian dining with homemade pasta and traditional recipes.', '456 Oak Ave, Midtown', 40.7589, -73.9851, 4.8, 'Italian', '$$$', '+1-555-0124', '5:00 PM - 11:00 PM', 89, NOW(), NOW()),
('restaurant-3', 'Golden Dragon', 'Authentic Chinese cuisine with dim sum and traditional dishes.', '789 Chinatown St, Chinatown', 40.7158, -73.9970, 4.2, 'Chinese', '$$', '+1-555-0125', '10:00 AM - 11:00 PM', 234, NOW(), NOW()),
('restaurant-4', 'Sakura Sushi', 'Fresh sushi and Japanese cuisine in a modern setting.', '321 Sushi Lane, East Village', 40.7265, -73.9865, 4.7, 'Japanese', '$$$', '+1-555-0126', '11:30 AM - 10:30 PM', 167, NOW(), NOW()),
('restaurant-5', 'Burger Joint', 'Classic American burgers and comfort food.', '654 Burger Blvd, West Side', 40.7505, -73.9934, 4.0, 'American', '$', '+1-555-0127', '11:00 AM - 9:00 PM', 312, NOW(), NOW()),
('restaurant-6', 'Steakhouse Prime', 'Premium steaks and fine dining experience.', '987 Steak St, Financial District', 40.7069, -74.0113, 4.9, 'American', '$$$$', '+1-555-0128', '5:00 PM - 11:00 PM', 78, NOW(), NOW()),
('restaurant-7', 'Taco Fiesta', 'Authentic Mexican tacos and street food.', '147 Taco Way, Brooklyn', 40.7182, -73.9584, 4.3, 'Mexican', '$', '+1-555-0129', '12:00 PM - 10:00 PM', 189, NOW(), NOW()),
('restaurant-8', 'Spice Garden', 'Traditional Indian cuisine with aromatic spices.', '258 Curry Corner, Queens', 40.7614, -73.9776, 4.6, 'Indian', '$$', '+1-555-0130', '11:00 AM - 11:00 PM', 145, NOW(), NOW());
```

### Create Test Bookings
```sql
-- Insert test bookings
INSERT INTO bookings (id, restaurantId, userId, date, time, numberOfGuests, status, totalAmount, isPaid, specialRequests, createdAt, updatedAt) VALUES
('booking-1', 'restaurant-1', 'user-1', '2024-12-25', '19:00', 4, 'CONFIRMED', 120.00, true, 'Window seat preferred', NOW(), NOW()),
('booking-2', 'restaurant-2', 'user-1', '2024-12-28', '20:00', 2, 'PENDING', 85.00, false, 'Vegetarian options needed', NOW(), NOW()),
('booking-3', 'restaurant-3', 'user-1', '2024-11-15', '18:30', 6, 'COMPLETED', 180.00, true, 'Birthday celebration', NOW(), NOW()),
('booking-4', 'restaurant-4', 'user-2', '2024-12-20', '19:30', 3, 'CANCELLED', 95.00, false, NULL, NOW(), NOW());
```

---

## 6. API Test Data

### GraphQL Queries for Testing
```graphql
# Test restaurant query
query GetRestaurants {
  restaurants {
    id
    name
    description
    address
    latitude
    longitude
    rating
    cuisine
    priceRange
    phoneNumber
    openingHours
    reviewCount
  }
}

# Test search query
query SearchRestaurants($query: String!) {
  searchRestaurants(query: $query) {
    id
    name
    cuisine
    rating
    distance
  }
}

# Test nearby restaurants query
query GetNearbyRestaurants($latitude: Float!, $longitude: Float!) {
  nearbyRestaurants(latitude: $latitude, longitude: $longitude, radiusKm: 10) {
    id
    name
    distance
    rating
  }
}
```

### Test Variables
```json
{
  "searchQuery": "pizza",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "radiusKm": 10
}
```

---

## 7. Performance Test Data

### Load Testing Scenarios
- **Small Load**: 10 concurrent users
- **Medium Load**: 50 concurrent users
- **High Load**: 100 concurrent users
- **Peak Load**: 200 concurrent users

### Test Duration
- **Short Test**: 5 minutes
- **Medium Test**: 15 minutes
- **Long Test**: 30 minutes

### Performance Metrics
- **Response Time**: < 2 seconds
- **Throughput**: > 100 requests/second
- **Error Rate**: < 1%
- **CPU Usage**: < 80%
- **Memory Usage**: < 80%

---

## 8. Security Test Data

### Invalid Inputs
- **SQL Injection**: `'; DROP TABLE users; --`
- **XSS**: `<script>alert('XSS')</script>`
- **Invalid Email**: `test@`, `test@.com`, `@test.com`
- **Weak Passwords**: `123`, `password`, `abc123`

### Authentication Test Cases
- **Valid Credentials**: Use test user accounts
- **Invalid Credentials**: Wrong email/password combinations
- **Expired Tokens**: Use expired JWT tokens
- **Missing Tokens**: Requests without authentication headers

---

## 9. Accessibility Test Data

### Screen Reader Test Content
- **Alt Text**: All images should have descriptive alt text
- **Form Labels**: All form inputs should have associated labels
- **Heading Structure**: Proper h1, h2, h3 hierarchy
- **ARIA Labels**: Proper ARIA attributes for interactive elements

### Keyboard Navigation Test
- **Tab Order**: Logical tab sequence through all interactive elements
- **Enter Key**: Form submission and button activation
- **Escape Key**: Modal and dropdown closing
- **Arrow Keys**: Dropdown and list navigation

---

## 10. Mobile Test Data

### Device Configurations
- **iPhone SE**: 375x667
- **iPhone 12**: 390x844
- **iPad**: 768x1024
- **Android Phone**: 360x640
- **Android Tablet**: 800x1280

### Touch Test Scenarios
- **Tap**: Button activation, link navigation
- **Swipe**: Horizontal scrolling, navigation
- **Pinch**: Image zoom (if applicable)
- **Long Press**: Context menus (if applicable)

---

## Setup Instructions

1. **Database Setup**
   ```bash
   # Run database migrations
   npm run migrate
   
   # Seed test data
   npm run seed
   ```

2. **Environment Variables**
   ```bash
   # Create .env.test file
   cp .env.example .env.test
   
   # Update with test database credentials
   DATABASE_URL=postgresql://test:test@localhost:5432/restaurant_test
   ```

3. **Test Server Setup**
   ```bash
   # Start test server
   npm run test:server
   
   # Start test client
   npm run test:client
   ```

4. **Verify Setup**
   ```bash
   # Run smoke tests
   npm run test:smoke
   
   # Check test data
   npm run test:data
   ```

---

## Cleanup Instructions

1. **Clean Test Data**
   ```bash
   # Remove test data
   npm run test:cleanup
   ```

2. **Reset Database**
   ```bash
   # Reset test database
   npm run test:reset
   ```

3. **Clean Logs**
   ```bash
   # Remove test logs
   rm -rf logs/test-*
   ```

---

## Notes

- **Test Data Isolation**: Test data should be isolated from production data
- **Data Freshness**: Refresh test data regularly to ensure consistency
- **Backup**: Keep backups of test data for quick restoration
- **Documentation**: Update this document when adding new test scenarios 