'use client';

import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function TokenExample() {
  // Get token directly from Zustand store
  const { token, user, isAuthenticated } = useAuthStore();

  const handleShowToken = () => {
    console.log('=== Auth Token from Zustand Store ===');
    console.log('Token:', token);
    console.log('User:', user);
    console.log('Is Authenticated:', isAuthenticated);
    console.log('====================================');
  };

  const handleCopyToken = () => {
    if (token) {
      navigator.clipboard.writeText(token);
      alert('Token copied to clipboard!');
    } else {
      alert('No token available. Please login first.');
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Auth Token from Zustand Store</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm font-medium">Current Token:</p>
          <div className="text-xs bg-gray-100 p-2 rounded break-all">
            {token ? (
              <>
                <p className="font-medium">Token (first 50 chars):</p>
                <p>{token.substring(0, 50)}...</p>
                <p className="font-medium mt-2">Full Token:</p>
                <p>{token}</p>
              </>
            ) : (
              <p className="text-red-500">No token available. Please login first.</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">User Info:</p>
          <div className="text-xs bg-gray-100 p-2 rounded">
            {user ? (
              <>
                <p>Name: {user.firstName} {user.lastName}</p>
                <p>Email: {user.email}</p>
                <p>Role: {user.role}</p>
              </>
            ) : (
              <p className="text-red-500">No user data available</p>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <Button onClick={handleShowToken} className="flex-1">
            Show in Console
          </Button>
          <Button onClick={handleCopyToken} className="flex-1" disabled={!token}>
            Copy Token
          </Button>
        </div>
      </CardContent>
    </Card>
  );
} 