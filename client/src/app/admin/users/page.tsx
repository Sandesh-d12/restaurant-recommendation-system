'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { useQuery, useMutation } from '@apollo/client';
import { GET_ALL_USERS, GET_USER } from '@/graphql/queries';
import { UPDATE_USER, DELETE_USER } from '@/graphql/mutations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/components/ui/loader';
import { 
  Search, 
  Filter,
  User,
  Mail,
  Phone,
  Shield,
  Calendar,
  Eye,
  Edit,
  Trash2,
  Plus
} from 'lucide-react';

import { toast } from 'react-toastify';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'USER' | 'ADMIN' | 'RESTAURANT_OWNER';
  phoneNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export default function AdminUsers() {
  const { isAuthenticated, isAdmin, user: currentUser } = useAuthStore();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  // Fetch all users
  const { data: usersData, loading, error, refetch } = useQuery(GET_ALL_USERS, {
    skip: !isAuthenticated || !isAdmin,
  });

  // Delete user mutation
  const [deleteUser] = useMutation(DELETE_USER, {
    onCompleted: () => {
      toast.success('User deleted successfully');
      refetch();
    },
    onError: (error) => {
      toast.error(`Error deleting user: ${error.message}`);
    },
  });

  // Update user mutation
  const [updateUser] = useMutation(UPDATE_USER, {
    onCompleted: () => {
      toast.success('User updated successfully');
      refetch();
      setEditingUser(null);
      setEditForm({});
    },
    onError: (error) => {
      toast.error(`Error updating user: ${error.message}`);
    },
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (!isAdmin) {
      router.push('/');
      return;
    }
  }, [isAuthenticated, isAdmin, router]);

  const handleDeleteUser = async (userId: string, userEmail: string) => {
    const confirmMessage = `Are you sure you want to delete user "${userEmail}"? This action cannot be undone.`;
    if (window.confirm(confirmMessage)) {
      try {
        await deleteUser({
          variables: { id: userId },
        });
      } catch (error) {
        console.error('Error deleting user:', error);
        toast.error(`Failed to delete user: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setEditForm({
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber || '',
      role: user.role,
    });
  };

  const handleSaveUser = async (userId: string) => {
    try {
      await updateUser({
        variables: {
          id: userId,
          firstName: editForm.firstName,
          lastName: editForm.lastName,
          phoneNumber: editForm.phoneNumber || null,
          role: editForm.role,
        },
      });
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error(`Failed to update user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
    setEditForm({});
  };

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-red-600">Error loading users: {error.message}</p>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const users = usersData?.users || [];
  const filteredUsers = users.filter((user: User) => {
    const matchesSearch = 
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = !roleFilter || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-100 text-purple-800';
      case 'RESTAURANT_OWNER':
        return 'bg-green-100 text-green-800';
      case 'USER':
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  return (
    <div className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
              <p className="mt-2 text-gray-600">
                Manage user accounts and permissions
              </p>
              {!loading && (
                <div className="mt-4 flex space-x-4 text-sm text-gray-500">
                  <span>Total Users: {users.length}</span>
                  <span>Admins: {users.filter((u: User) => u.role === 'ADMIN').length}</span>
                  <span>Restaurant Owners: {users.filter((u: User) => u.role === 'RESTAURANT_OWNER').length}</span>
                  <span>Regular Users: {users.filter((u: User) => u.role === 'USER').length}</span>
                </div>
              )}
            </div>
            <Button className="flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span>Add User</span>
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div>
                <Label htmlFor="role-filter">Filter by Role</Label>
                <select
                  id="role-filter"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-300 rounded-md"
                >
                  <option value="">All Roles</option>
                  <option value="USER">User</option>
                  <option value="ADMIN">Admin</option>
                  <option value="RESTAURANT_OWNER">Restaurant Owner</option>
                </select>
              </div>
              <div className="flex items-end">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm('');
                    setRoleFilter('');
                  }}
                  className="w-full"
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-12">
            <Loader size="lg" text="Loading users..." />
          </div>
        )}

        {/* Users List */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredUsers.map((user: User) => (
              <Card key={user.id} className={`h-full ${currentUser?.id === user.id ? 'ring-2 ring-blue-500' : ''}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2">
                        {user.firstName} {user.lastName}
                      </CardTitle>
                      <div className="flex flex-wrap gap-2">
                        <Badge className={getRoleColor(user.role)}>
                          <Shield className="h-3 w-3 mr-1" />
                          {user.role}
                        </Badge>
                        {currentUser?.id === user.id && (
                          <Badge className="bg-blue-100 text-blue-800">
                            Current User
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedUser(user)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditUser(user)}
                        disabled={editingUser?.id === user.id}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                                              <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteUser(user.id, user.email)}
                          className="text-red-600 hover:text-red-700"
                          disabled={currentUser?.id === user.id}
                          title={currentUser?.id === user.id ? "You cannot delete your own account" : "Delete user"}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {editingUser?.id === user.id ? (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor={`firstName-${user.id}`}>First Name</Label>
                        <Input
                          id={`firstName-${user.id}`}
                          value={editForm.firstName}
                          onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`lastName-${user.id}`}>Last Name</Label>
                        <Input
                          id={`lastName-${user.id}`}
                          value={editForm.lastName}
                          onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`phoneNumber-${user.id}`}>Phone Number</Label>
                        <Input
                          id={`phoneNumber-${user.id}`}
                          value={editForm.phoneNumber}
                          onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`role-${user.id}`}>Role</Label>
                        <select
                          id={`role-${user.id}`}
                          value={editForm.role}
                          onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                          className="w-full mt-1 p-2 border border-gray-300 rounded-md"
                        >
                          <option value="USER">User</option>
                          <option value="ADMIN">Admin</option>
                          <option value="RESTAURANT_OWNER">Restaurant Owner</option>
                        </select>
                      </div>
                      <div className="flex space-x-2 pt-2">
                        <Button size="sm" onClick={() => handleSaveUser(user.id)}>
                          Save
                        </Button>
                        <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <Mail className="h-4 w-4" />
                        <span className="truncate">{user.email}</span>
                      </div>
                      
                      {user.phoneNumber && (
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <Phone className="h-4 w-4" />
                          <span>{user.phoneNumber}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <Calendar className="h-4 w-4" />
                        <span>Joined {new Date(user.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredUsers.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
              <p className="text-gray-600">
                {searchTerm || roleFilter 
                  ? 'Try adjusting your search or filters'
                  : 'No users have been registered yet'
                }
              </p>
            </CardContent>
          </Card>
        )}

        {/* User Details Modal */}
        {selectedUser && (
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-2xl">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>User Details</CardTitle>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setSelectedUser(null)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium">Personal Information</h3>
                    <p>Name: {selectedUser.firstName} {selectedUser.lastName}</p>
                    <p>Email: {selectedUser.email}</p>
                    {selectedUser.phoneNumber && (
                      <p>Phone: {selectedUser.phoneNumber}</p>
                    )}
                  </div>
                  
                  <div>
                    <h3 className="font-medium">Account Information</h3>
                    <p>Role: {selectedUser.role}</p>
                    <p>Created: {new Date(selectedUser.createdAt).toLocaleString()}</p>
                    <p>Last Updated: {new Date(selectedUser.updatedAt).toLocaleString()}</p>
                  </div>
                  
                  <div className="flex space-x-2 pt-4 border-t">
                    <Button variant="outline" onClick={() => setSelectedUser(null)}>
                      Close
                    </Button>
                    <Button onClick={() => {
                      handleEditUser(selectedUser);
                      setSelectedUser(null);
                    }}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit User
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
      </div>
  );
} 