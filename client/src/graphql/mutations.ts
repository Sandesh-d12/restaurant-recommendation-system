import { gql } from '@apollo/client';

export const LOGIN = gql`
  mutation Login($loginInput: LoginInput!) {
    login(loginInput: $loginInput) {
      user {
        id
        email
        firstName
        lastName
        role
        phoneNumber
      }
      token
    }
  }
`;

export const REGISTER = gql`
  mutation Register($registerInput: RegisterInput!) {
    register(registerInput: $registerInput) {
      user {
        id
        email
        firstName
        lastName
        role
        phoneNumber
      }
      token
    }
  }
`;

export const CREATE_BOOKING = gql`
  mutation CreateBooking($createBookingInput: CreateBookingInput!) {
    createBooking(createBookingInput: $createBookingInput) {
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

export const UPDATE_BOOKING = gql`
  mutation UpdateBooking($id: String!, $updateBookingInput: UpdateBookingInput!) {
    updateBooking(id: $id, updateBookingInput: $updateBookingInput) {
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

export const CANCEL_BOOKING = gql`
  mutation CancelBooking($id: String!) {
    cancelBooking(id: $id) {
      id
      status
    }
  }
`;

export const UPDATE_BOOKING_STATUS = gql`
  mutation UpdateBookingStatus($id: String!, $status: String!) {
    updateBookingStatus(id: $id, status: $status) {
      id
      status
    }
  }
`;

export const MARK_BOOKING_AS_PAID = gql`
  mutation MarkBookingAsPaid($id: String!) {
    markBookingAsPaid(id: $id) {
      id
      isPaid
    }
  }
`;

export const CREATE_RESTAURANT = gql`
  mutation CreateRestaurant($createRestaurantInput: CreateRestaurantInput!) {
    createRestaurant(createRestaurantInput: $createRestaurantInput) {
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
      createdAt
      updatedAt
    }
  }
`;

export const UPDATE_RESTAURANT = gql`
  mutation UpdateRestaurant($id: String!, $updateRestaurantInput: UpdateRestaurantInput!) {
    updateRestaurant(id: $id, updateRestaurantInput: $updateRestaurantInput) {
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
      createdAt
      updatedAt
    }
  }
`;

export const REMOVE_RESTAURANT = gql`
  mutation RemoveRestaurant($id: String!) {
    removeRestaurant(id: $id)
  }
`;

export const UPDATE_RESTAURANT_STATUS = gql`
  mutation UpdateRestaurantStatus($updateStatusInput: UpdateRestaurantStatusInput!) {
    updateRestaurantStatus(updateStatusInput: $updateStatusInput) {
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



export const UPDATE_USER = gql`
  mutation UpdateUser($id: String!, $firstName: String, $lastName: String, $phoneNumber: String, $role: String) {
    updateUser(id: $id, firstName: $firstName, lastName: $lastName, phoneNumber: $phoneNumber, role: $role) {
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

export const UPDATE_MY_PROFILE = gql`
  mutation UpdateMyProfile($firstName: String, $lastName: String, $phoneNumber: String) {
    updateMyProfile(firstName: $firstName, lastName: $lastName, phoneNumber: $phoneNumber) {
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

export const DELETE_USER = gql`
  mutation DeleteUser($id: String!) {
    deleteUser(id: $id)
  }
`; 