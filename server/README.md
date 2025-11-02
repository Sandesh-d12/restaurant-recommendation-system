# Restaurant Recommendation System - Backend

A NestJS GraphQL API for restaurant recommendations with location-based search, booking system, and role-based authentication.

## 🚀 Features

- **GraphQL API** with Apollo Server
- **JWT Authentication** with role-based access control
- **Location-based Restaurant Search** using Haversine distance calculation
- **Booking System** with status management
- **PostgreSQL Database** with TypeORM
- **Admin Dashboard** for restaurant and booking management
- **User Management** with secure password hashing

## 🛠 Tech Stack

- **Framework**: NestJS
- **GraphQL**: Apollo Server with code-first approach
- **Database**: PostgreSQL with TypeORM
- **Authentication**: JWT with Passport.js
- **Validation**: class-validator
- **Password Hashing**: bcryptjs

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL database
- npm or yarn package manager

## 🚀 Quick Start

### 1. Clone and Install Dependencies

```bash
cd restaurant-recommendation-system/server
npm install
```

### 2. Environment Configuration

Copy the example environment file and configure your database:

```bash
cp env.example .env
```

Update the `.env` file with your database credentials:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_NAME=restaurant_recommendation

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Application Configuration
NODE_ENV=development
PORT=3001
```

### 3. Database Setup

Create a PostgreSQL database named `restaurant_recommendation`:

```sql
CREATE DATABASE restaurant_recommendation;
```

### 4. Run Database Migrations

The application uses TypeORM's `synchronize` option in development mode, which will automatically create tables.

### 5. Seed the Database

Populate the database with sample data:

```bash
npm run seed
```

This will create:
- Admin user: `admin@restaurant.com` / `admin123`
- 8 sample restaurants with different cuisines and locations

### 6. Start the Development Server

```bash
npm run start:dev
```

The API will be available at:
- **GraphQL Playground**: http://localhost:3001/graphql
- **API Endpoint**: http://localhost:3001

## 📚 API Documentation

### Authentication

#### Register User
```graphql
mutation Register($registerInput: RegisterInput!) {
  register(registerInput: $registerInput) {
    user {
      id
      email
      firstName
      lastName
      role
    }
    token
  }
}
```

#### Login User
```graphql
mutation Login($loginInput: LoginInput!) {
  login(loginInput: $loginInput) {
    user {
      id
      email
      firstName
      lastName
      role
    }
    token
  }
}
```

### Restaurants

#### Get All Restaurants
```graphql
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
```

#### Get Nearby Restaurants
```graphql
query GetNearbyRestaurants($latitude: Float!, $longitude: Float!, $radiusKm: Float, $limit: Int) {
  nearbyRestaurants(latitude: $latitude, longitude: $longitude, radiusKm: $radiusKm, limit: $limit) {
    id
    name
    description
    address
    latitude
    longitude
    rating
    cuisine
    priceRange
    distance
  }
}
```

#### Search Restaurants
```graphql
query SearchRestaurants($query: String!, $radiusKm: Float, $latitude: Float, $longitude: Float) {
  searchRestaurants(query: $query, radiusKm: $radiusKm, latitude: $latitude, longitude: $longitude) {
    id
    name
    description
    address
    latitude
    longitude
    rating
    cuisine
    priceRange
    distance
  }
}
```

### Bookings

#### Create Booking (Authenticated)
```graphql
mutation CreateBooking($createBookingInput: CreateBookingInput!) {
  createBooking(createBookingInput: $createBookingInput) {
    id
    date
    time
    numberOfGuests
    status
    totalAmount
    isPaid
    restaurant {
      name
      address
    }
  }
}
```

#### Get My Bookings (Authenticated)
```graphql
query GetMyBookings {
  myBookings {
    id
    date
    time
    numberOfGuests
    status
    totalAmount
    isPaid
    restaurant {
      name
      address
      phoneNumber
    }
  }
}
```

#### Get All Bookings (Admin Only)
```graphql
query GetAllBookings {
  bookings {
    id
    date
    time
    numberOfGuests
    status
    totalAmount
    isPaid
    user {
      firstName
      lastName
      email
    }
    restaurant {
      name
      address
    }
  }
}
```

## 🔐 Authentication

To access protected endpoints, include the JWT token in the Authorization header:

```
Authorization: Bearer your-jwt-token-here
```

### User Roles

- **USER**: Can view restaurants, make bookings, and manage their own bookings
- **ADMIN**: Can manage all restaurants, bookings, and users

## 🗄 Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `email` (String, Unique)
- `password` (String, Hashed)
- `firstName` (String)
- `lastName` (String)
- `role` (Enum: USER, ADMIN)
- `phoneNumber` (String, Optional)
- `createdAt` (Timestamp)
- `updatedAt` (Timestamp)

### Restaurants Table
- `id` (UUID, Primary Key)
- `name` (String)
- `description` (String)
- `address` (String)
- `latitude` (Decimal)
- `longitude` (Decimal)
- `rating` (Decimal)
- `cuisine` (String)
- `priceRange` (String)
- `phoneNumber` (String)
- `openingHours` (String)
- `isActive` (Boolean)
- `reviewCount` (Integer)
- `createdAt` (Timestamp)
- `updatedAt` (Timestamp)

### Bookings Table
- `id` (UUID, Primary Key)
- `userId` (UUID, Foreign Key)
- `restaurantId` (UUID, Foreign Key)
- `date` (Date)
- `time` (String)
- `numberOfGuests` (Integer)
- `status` (Enum: PENDING, CONFIRMED, CANCELLED, COMPLETED)
- `specialRequests` (String, Optional)
- `totalAmount` (Decimal)
- `isPaid` (Boolean)
- `createdAt` (Timestamp)
- `updatedAt` (Timestamp)

## 🧪 Testing

Run the test suite:

```bash
# Unit tests
npm run test

# e2e tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📦 Production Deployment

1. Set `NODE_ENV=production` in your environment variables
2. Disable `synchronize` in TypeORM configuration
3. Use proper database migrations
4. Set a strong JWT secret
5. Configure CORS for your frontend domain
6. Use a process manager like PM2

## 🔧 Development

### Available Scripts

- `npm run start:dev` - Start development server with hot reload
- `npm run build` - Build the application
- `npm run start:prod` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run seed` - Seed the database with sample data

### Project Structure

```
src/
├── auth/                 # Authentication module
│   ├── auth.service.ts
│   ├── auth.resolver.ts
│   ├── auth.guard.ts
│   ├── jwt.strategy.ts
│   ├── roles.guard.ts
│   ├── roles.decorator.ts
│   └── auth.module.ts
├── booking/              # Booking module
│   ├── booking.service.ts
│   ├── booking.resolver.ts
│   └── booking.module.ts
├── restaurant/           # Restaurant module
│   ├── restaurant.service.ts
│   ├── restaurant.resolver.ts
│   └── restaurant.module.ts
├── entities/             # Database entities
│   ├── user.entity.ts
│   ├── restaurant.entity.ts
│   └── booking.entity.ts
├── dto/                  # Data Transfer Objects
│   ├── auth.dto.ts
│   ├── restaurant.dto.ts
│   └── booking.dto.ts
├── utils/                # Utility functions
│   └── distance.util.ts
├── seeds/                # Database seeding
│   └── seed.ts
├── app.module.ts         # Main application module
└── main.ts              # Application entry point
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
