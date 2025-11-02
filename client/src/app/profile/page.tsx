'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  User, 
  Mail, 
  Phone, 
  Building2, 
  Edit, 
  Save, 
  X, 
  Shield,
  Calendar,
  MapPin,
  Crown,
  Settings
} from 'lucide-react';
import { useMutation } from '@apollo/client';
import { UPDATE_MY_PROFILE } from '@/graphql/mutations';
import { toast } from 'react-toastify';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const { user, isAuthenticated, isAdmin, isRestaurantOwner, logout, updateUser } = useAuthStore();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
  });

  const [updateMyProfile] = useMutation(UPDATE_MY_PROFILE, {
    onCompleted: (data) => {
      toast.success('Profile updated successfully!');
      setIsEditing(false);
      // Update the auth store with new user data
      updateUser(data.updateMyProfile);
    },
    onError: (error) => {
      toast.error(`Error updating profile: ${error.message}`);
    },
  });

  useEffect(() => {
    if (user) {
      setEditForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
      });
    }
  }, [user]);

  const handleSave = async () => {
    try {
      await updateMyProfile({
        variables: {
          firstName: editForm.firstName,
          lastName: editForm.lastName,
          phoneNumber: editForm.phoneNumber,
        },
      });
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handleCancel = () => {
    setEditForm({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phoneNumber: user?.phoneNumber || '',
    });
    setIsEditing(false);
  };

  const getUserRoleBadge = () => {
    if (isAdmin) {
      return (
        <Badge className="bg-purple-100 text-purple-800 border-purple-200">
          <Crown className="h-3 w-3 mr-1" />
          Admin
        </Badge>
      );
    } else if (isRestaurantOwner) {
      return (
        <Badge className="bg-green-100 text-green-800 border-green-200">
          <Building2 className="h-3 w-3 mr-1" />
          Restaurant Owner
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-blue-100 text-blue-800 border-blue-200">
          <User className="h-3 w-3 mr-1" />
          Customer
        </Badge>
      );
    }
  };

  const getRoleSpecificActions = () => {
    if (isAdmin) {
      return [
        {
          title: 'Admin Dashboard',
          href: '/admin',
          icon: Crown,
          description: 'Manage the entire system'
        },
        {
          title: 'User Management',
          href: '/admin/users',
          icon: User,
          description: 'Manage all users'
        },
        {
          title: 'Restaurant Approvals',
          href: '/admin/restaurant-approvals',
          icon: Building2,
          description: 'Review restaurant submissions'
        },
        {
          title: 'Analytics',
          href: '/admin/analytics',
          icon: Settings,
          description: 'View system analytics'
        }
      ];
    } else if (isRestaurantOwner) {
      return [
        {
          title: 'Restaurant Dashboard',
          href: '/restaurant-owner',
          icon: Building2,
          description: 'Manage your restaurants'
        },
        {
          title: 'My Restaurants',
          href: '/restaurant-owner/restaurants',
          icon: Building2,
          description: 'View and edit restaurants'
        },
        {
          title: 'My Bookings',
          href: '/restaurant-owner/bookings',
          icon: Calendar,
          description: 'Manage restaurant bookings'
        }
      ];
    } else {
      return [
        {
          title: 'Browse Restaurants',
          href: '/restaurants',
          icon: Building2,
          description: 'Find and book restaurants'
        },
        {
          title: 'My Bookings',
          href: '/bookings',
          icon: Calendar,
          description: 'View your bookings'
        },
        {
          title: 'Dashboard',
          href: '/dashboard',
          icon: User,
          description: 'Your personal dashboard'
        }
      ];
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-red-600 text-2xl">⚠️</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-4">
            You need to be logged in to access your profile.
          </p>
          <Link href="/auth/login">
            <Button>Go to Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
              <p className="mt-2 text-gray-600">
                Manage your account information and preferences
              </p>
            </div>
            <div className="flex items-center space-x-2">
              {getUserRoleBadge()}
            </div>
          </div>
        </div>

        <div className="w-full">
          {/* Profile Information */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <span>Personal Information</span>
                  </CardTitle>
                  {!isEditing && (
                    <Button
                      onClick={() => setIsEditing(true)}
                      variant="outline"
                      size="sm"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Profile
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="firstName">First Name</Label>
                        <Input
                          id="firstName"
                          value={editForm.firstName}
                          onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input
                          id="lastName"
                          value={editForm.lastName}
                          onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={editForm.email}
                        disabled
                        className="bg-gray-50"
                      />
                      <p className="text-sm text-gray-500 mt-1">
                        Email address cannot be changed
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="phoneNumber">Phone Number</Label>
                      <Input
                        id="phoneNumber"
                        value={editForm.phoneNumber}
                        onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                    <div className="flex space-x-4 pt-4">
                      <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </Button>
                      <Button onClick={handleCancel} variant="outline">
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-gray-500">First Name</Label>
                        <p className="text-gray-900">{user?.firstName || 'Not provided'}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-500">Last Name</Label>
                        <p className="text-gray-900">{user?.lastName || 'Not provided'}</p>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Email Address</Label>
                      <p className="text-gray-900 flex items-center">
                        <Mail className="h-4 w-4 mr-2 text-gray-400" />
                        {user?.email}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Phone Number</Label>
                      <p className="text-gray-900 flex items-center">
                        <Phone className="h-4 w-4 mr-2 text-gray-400" />
                        {user?.phoneNumber || 'Not provided'}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
} 