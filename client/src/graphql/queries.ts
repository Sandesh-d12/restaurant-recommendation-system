import { gql } from '@apollo/client';

export const GET_RESTAURANTS = gql`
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
      isActive
      reviewCount
      status
      createdAt
      updatedAt
    }
  }
`;

export const GET_NEARBY_RESTAURANTS = gql`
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
      phoneNumber
      openingHours
      reviewCount
      distance
      status
    }
  }
`;

export const SEARCH_RESTAURANTS = gql`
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
      phoneNumber
      openingHours
      reviewCount
      distance
      status
    }
  }
`;

export const GET_RESTAURANT = gql`
  query GetRestaurant($id: String!) {
    restaurant(id: $id) {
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
      isActive
      reviewCount
      status
      createdAt
      updatedAt
    }
  }
`;

export const GET_MY_RESTAURANTS = gql`
  query GetMyRestaurants {
    myRestaurants {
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
      isActive
      reviewCount
      status
      createdAt
      updatedAt
    }
  }
`;

export const GET_MY_RESTAURANT_BOOKINGS = gql`
  query GetMyRestaurantBookings($restaurantId: String) {
    myRestaurantBookings(restaurantId: $restaurantId) {
      id
      date
      time
      numberOfGuests
      status
      totalAmount
      isPaid
      specialRequests
      user {
        id
        firstName
        lastName
        email
        phoneNumber
      }
      restaurant {
        id
        name
        address
        phoneNumber
      }
    }
  }
`;

export const GET_RESTAURANT_OWNER_BOOKING_STATS = gql`
  query GetRestaurantOwnerBookingStats($restaurantId: String) {
    restaurantOwnerBookingStats(restaurantId: $restaurantId) {
      total
      pending
      confirmed
      cancelled
      completed
      totalRevenue
    }
  }
`;

export const GET_MY_BOOKINGS = gql`
  query GetMyBookings {
    myBookings {
      id
      date
      time
      numberOfGuests
      status
      totalAmount
      isPaid
      specialRequests
      restaurant {
        id
        name
        address
        phoneNumber
      }
    }
  }
`;

export const GET_ALL_BOOKINGS = gql`
  query GetAllBookings {
    allBookings {
      id
      date
      time
      numberOfGuests
      status
      totalAmount
      isPaid
      specialRequests
      user {
        id
        firstName
        lastName
        email
      }
      restaurant {
        id
        name
        address
        phoneNumber
      }
    }
  }
`;

export const GET_ADMIN_BOOKING_STATS = gql`
  query GetAdminBookingStats {
    adminBookingStats {
      total
      pending
      confirmed
      cancelled
      completed
      totalRevenue
    }
  }
`;

export const GET_ALL_USERS = gql`
  query GetAllUsers {
    users {
      id
      email
      firstName
      lastName
      role
      phoneNumber
      createdAt
      updatedAt
    }
  }
`;

export const GET_USER = gql`
  query GetUser($id: String!) {
    user(id: $id) {
      id
      email
      firstName
      lastName
      role
      phoneNumber
      createdAt
      updatedAt
    }
  }
`;

export const GET_ME = gql`
  query GetMe {
    me {
      id
      email
      firstName
      lastName
      role
      phoneNumber
      createdAt
      updatedAt
    }
  }
`;



export const GET_PENDING_RESTAURANTS = gql`
  query GetPendingRestaurants {
    pendingRestaurants {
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
      isActive
      reviewCount
      status
      createdAt
      updatedAt
      owner {
        id
        firstName
        lastName
        email
      }
    }
  }
`;

export const GET_ALL_RESTAURANTS_FOR_ADMIN = gql`
  query GetAllRestaurantsForAdmin {
    allRestaurantsForAdmin {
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
      isActive
      reviewCount
      status
      createdAt
      updatedAt
      owner {
        id
        firstName
        lastName
        email
      }
    }
  }
`;

// Dashboard Queries
export const GET_ADMIN_DASHBOARD = gql`
  query GetAdminDashboard {
    adminDashboard {
      stats {
        totalUsers
        totalRestaurants
        totalBookings
        totalRevenue
        activeBookings
        pendingBookings
        completedBookings
        cancelledBookings
      }
      recentActivities {
        id
        type
        title
        description
        timestamp
        entityId
      }
    }
  }
`;

export const GET_RESTAURANT_OWNER_DASHBOARD = gql`
  query GetRestaurantOwnerDashboard {
    restaurantOwnerDashboard {
      stats {
        totalRestaurants
        totalBookings
        totalRevenue
        activeBookings
        pendingBookings
        completedBookings
        cancelledBookings
        averageRating
        totalReviews
        pendingRestaurants
        approvedRestaurants
      }
      recentActivities {
        id
        type
        title
        description
        timestamp
        entityId
      }
    }
  }
`;

export const GET_USER_DASHBOARD = gql`
  query GetUserDashboard {
    userDashboard {
      stats {
        totalBookings
        activeBookings
        completedBookings
        cancelledBookings
        totalSpent
        favoriteRestaurants
      }
      recentActivities {
        id
        type
        title
        description
        timestamp
        entityId
      }
    }
  }
`;

export const GET_DASHBOARD = gql`
  query GetDashboard {
    dashboard {
      stats {
        totalUsers
        totalRestaurants
        totalBookings
        totalRevenue
        activeBookings
        pendingBookings
        completedBookings
        cancelledBookings
        totalSpent
        favoriteRestaurants
        averageRating
        totalReviews
      }
      recentActivities {
        id
        type
        title
        description
        timestamp
        entityId
      }
    }
  }
`; 