'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  MapPin, 
  Star, 
  Clock, 
  Users, 
  Search, 
  Calendar,
  Shield,
  Zap,
  Heart
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';
import { useQuery } from '@apollo/client';
import { GET_RESTAURANTS } from '@/graphql/queries';
import { ApiLoader } from '@/components/ui/loader';

export default function HomePage() {
  const { isAuthenticated, isAdmin, isRestaurantOwner } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  // Fetch restaurants for the featured section
  const { data: restaurantsData, loading: restaurantsLoading } = useQuery(GET_RESTAURANTS, {
    skip: isAuthenticated, // Skip if user is authenticated (they'll be redirected)
  });

  useEffect(() => {
    // Redirect authenticated users to their appropriate dashboard
    if (isAuthenticated) {
      if (isAdmin) {
        router.push('/admin');
      } else if (isRestaurantOwner) {
        router.push('/restaurant-owner');
      } else {
        router.push('/dashboard');
      }
    }
  }, [isAuthenticated, isAdmin, isRestaurantOwner, router]);

  // Don't render the home page content for authenticated users (they'll be redirected)
  if (isAuthenticated) {
    return null;
  }

  const features = [
    {
      icon: <MapPin className="h-8 w-8 text-blue-600" />,
      title: "Location-Based Search",
      description: "Find restaurants near you with precise distance calculations using the Haversine algorithm."
    },
    {
      icon: <Star className="h-8 w-8 text-yellow-500" />,
      title: "Smart Recommendations",
      description: "Get personalized restaurant suggestions based on ratings, cuisine, and your preferences."
    },
    {
      icon: <Calendar className="h-8 w-8 text-green-600" />,
      title: "Easy Booking",
      description: "Book your table instantly with our streamlined reservation system."
    },
    // {
    //   icon: <Shield className="h-8 w-8 text-purple-600" />,
    //   title: "Secure Payments",
    //   description: "Safe and secure payment processing for all your restaurant bookings."
    // },
    // {
    //   icon: <Users className="h-8 w-8 text-indigo-600" />,
    //   title: "User Reviews",
    //   description: "Read authentic reviews from real customers to make informed decisions."
    // },
    // {
    //   icon: <Zap className="h-8 w-8 text-orange-500" />,
    //   title: "Real-time Updates",
    //   description: "Get instant updates on booking confirmations and restaurant availability."
    // }
  ];

  const stats = [
    { number: "500+", label: "Restaurants" },
    { number: "10K+", label: "Happy Customers" },
    { number: "50K+", label: "Bookings Made" },
    { number: "4.8", label: "Average Rating" }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Discover Amazing
              <span className="block text-yellow-400">Restaurants Near You</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
              Find the perfect dining experience with our intelligent restaurant recommendation system. 
              Book restaurants instantly and enjoy delicious meals at the best local restaurants.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isAuthenticated ? (
                <Link href="/restaurants">
                  <Button size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-gray-900">
                    Browse Restaurants
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/auth/login">
                    <Button size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-gray-900">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Restaurants Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Featured Restaurants
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Discover some of the best restaurants in your area
            </p>
          </div>

          {restaurantsLoading ? (
            <div className="flex justify-center py-12">
              <ApiLoader text="Loading featured restaurants..." />
            </div>
          ) : restaurantsData?.restaurants?.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {(restaurantsData.restaurants as Array<any>)

                .filter((restaurant) => restaurant.isActive && restaurant.status === 'APPROVED')
                .slice(0, 3)
                .map((restaurant) => (
                  <Card key={restaurant.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="h-48 bg-gradient-to-br from-blue-500 to-purple-600 rounded-t-lg flex items-center justify-center">
                      <MapPin className="h-16 w-16 text-white opacity-80" />
                    </div>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-2">{restaurant.name}</CardTitle>
                          <div className="flex items-center space-x-2 mb-2">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span className="text-sm text-gray-600">
                              {restaurant.rating} ({restaurant.reviewCount} reviews)
                            </span>
                          </div>
                          <Badge variant="secondary" className="text-xs">
                            {restaurant.cuisine}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {restaurant.description}
                      </p>
                      <div className="flex items-center text-sm text-gray-500 mb-3">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span className="truncate">{restaurant.address}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">
                          {restaurant.priceRange}
                        </span>
                        <Link href="/restaurants">
                          <Button size="sm" variant="outline">
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <MapPin className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Restaurants Available</h3>
              <p className="text-gray-600 mb-4">Check back later for amazing dining options!</p>
            </div>
          )}

          {restaurantsData?.restaurants?.length > 3 && (
            <div className="text-center mt-8">
              <Link href="/restaurants">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                  View All Restaurants
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Our Platform?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We combine cutting-edge technology with user-friendly design to provide 
              the best restaurant discovery and booking experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Find Your Perfect Restaurant?
          </h2>
          <p className="text-xl mb-8 text-blue-100 max-w-2xl mx-auto">
            Join thousands of satisfied customers who have discovered amazing dining experiences through our platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated ? (
              <Link href="/restaurants">
                <Button size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-gray-900">
                  Start Exploring
                </Button>
              </Link>
            ) : (
                <Link href="/auth/register">
                  <Button size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-gray-900">
                    Create Account
                  </Button>
                </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-8 ">
          <div className="grid grid-cols-1 md:flex md:justify-between gap-8">
            <div className='max-w-180'>
              <div className="flex items-center space-x-2 mb-4">
                <MapPin className="h-6 w-6 text-blue-400" />
                <span className="text-xl font-bold">Dine Wise</span>
              </div>
              <p className="text-gray-400">
                Discover and book the best restaurants near you with our intelligent recommendation system.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/restaurants" className="hover:text-white">Restaurants</Link></li>
                <li><Link href="/auth/login" className="hover:text-white">Sign In</Link></li>
                <li><Link href="/auth/register" className="hover:text-white">Sign Up</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Dine Wise. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
