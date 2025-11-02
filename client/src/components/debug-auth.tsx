'use client';

import { useAuthStore } from '@/stores/auth-store';
import { debugAuthStorage, getAuthToken, isAuthenticated } from '@/lib/auth-utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function DebugAuth() {
  const { user, token, isAuthenticated: storeIsAuthenticated, isAdmin } = useAuthStore();

  const handleDebug = () => {
    debugAuthStorage();
    console.log('=== Zustand Store State ===');
    console.log('User:', user);
    console.log('Token:', token);
    console.log('Is Authenticated:', storeIsAuthenticated);
    console.log('Is Admin:', isAdmin);
    console.log('=== Utility Functions ===');
    console.log('getAuthToken():', getAuthToken());
    console.log('isAuthenticated():', isAuthenticated());
    console.log('========================');
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Authentication Debug</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm font-medium">Zustand Store State:</p>
          <div className="text-xs bg-gray-100 p-2 rounded">
            <p>User: {user ? `${user.firstName} ${user.lastName}` : 'null'}</p>
            <p>Token: {token ? `${token.substring(0, 20)}...` : 'null'}</p>
            <p>Is Authenticated: {storeIsAuthenticated ? 'true' : 'false'}</p>
            <p>Is Admin: {isAdmin ? 'true' : 'false'}</p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Utility Functions:</p>
          <div className="text-xs bg-gray-100 p-2 rounded">
            <p>getAuthToken(): {getAuthToken() ? `${getAuthToken()?.substring(0, 20)}...` : 'null'}</p>
            <p>isAuthenticated(): {isAuthenticated() ? 'true' : 'false'}</p>
          </div>
        </div>

        <Button onClick={handleDebug} className="w-full">
          Debug to Console
        </Button>
      </CardContent>
    </Card>
  );
} 