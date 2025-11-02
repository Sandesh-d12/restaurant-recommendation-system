'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { isAuthenticated, debugAuthStorage } from '@/lib/auth-utils';
import { getTokenFromStore } from '@/lib/zustand-utils';
import { useAuthToken } from '@/hooks/useAuthToken';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function AuthDebugger() {
  const [localStorageData, setLocalStorageData] = useState<any>(null);
  const [apolloHeaders, setApolloHeaders] = useState<any>(null);
  
  const { user, token, isAuthenticated: storeIsAuthenticated, isAdmin } = useAuthStore();
  const { token: hookToken, hasToken, getToken } = useAuthToken();

  useEffect(() => {
    updateLocalStorageData();
  }, [token]);

  const updateLocalStorageData = () => {
    if (typeof window !== 'undefined') {
      try {
        const authStorage = localStorage.getItem('auth-storage');
        if (authStorage) {
          setLocalStorageData(JSON.parse(authStorage));
        } else {
          setLocalStorageData(null);
        }
      } catch (error) {
        console.error('Error parsing localStorage:', error);
        setLocalStorageData({ error: error instanceof Error ? error.message : 'Unknown error' });
      }
    }
  };

  const testApolloHeaders = async () => {
    try {
      // Simulate what Apollo Client does
      const token = useAuthStore.getState().token;
      const headers = {
        authorization: token ? `Bearer ${token}` : "",
      };
      setApolloHeaders(headers);
      console.log('Apollo would send headers:', headers);
    } catch (error) {
      console.error('Error testing Apollo headers:', error);
      setApolloHeaders({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  };

  const testGraphQLRequest = async () => {
    try {
      const token = useAuthStore.getState().token;
      console.log('Testing GraphQL request with token:', token ? 'Present' : 'Missing');
      
      // Test a simple GraphQL query
      const response = await fetch('http://localhost:3001/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({
          query: `
            query TestAuth {
              myBookings {
                id
                date
              }
            }
          `
        })
      });

      const result = await response.json();
      console.log('GraphQL Response:', result);
      
      if (result.errors) {
        console.error('GraphQL Errors:', result.errors);
        alert(`GraphQL Error: ${result.errors[0].message}`);
      } else {
        alert('GraphQL request successful!');
      }
    } catch (error) {
      console.error('GraphQL request failed:', error);
      alert(`Request failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const clearAuthData = () => {
    useAuthStore.getState().logout();
    localStorage.removeItem('auth-storage');
    updateLocalStorageData();
    alert('Auth data cleared!');
  };

  const forceLogin = async () => {
    try {
      const response = await fetch('http://localhost:3001/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `
            mutation Login {
              login(loginInput: { email: "admin@restaurant.com", password: "admin123" }) {
                token
                user {
                  id
                  email
                  firstName
                  lastName
                  role
                }
              }
            }
          `
        })
      });

      const result = await response.json();
      console.log('Login response:', result);
      
      if (result.data?.login) {
        const { token, user } = result.data.login;
        useAuthStore.getState().login(token, user);
        updateLocalStorageData();
        alert('Login successful!');
      } else {
        alert(`Login failed: ${result.errors?.[0]?.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Login failed:', error);
      alert(`Login failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Authentication Debugger
            <Badge variant={storeIsAuthenticated ? "default" : "destructive"}>
              {storeIsAuthenticated ? "Authenticated" : "Not Authenticated"}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Zustand Store State */}
          <div className="space-y-2">
            <h3 className="font-medium">Zustand Store State:</h3>
            <div className="text-xs bg-gray-100 p-2 rounded">
              <p>Token: {token ? `${token.substring(0, 30)}...` : 'null'}</p>
              <p>Is Authenticated: {storeIsAuthenticated ? 'true' : 'false'}</p>
              <p>User: {user ? `${user.firstName} ${user.lastName}` : 'null'}</p>
              <p>Is Admin: {isAdmin ? 'true' : 'false'}</p>
            </div>
          </div>

          {/* Custom Hook State */}
          <div className="space-y-2">
            <h3 className="font-medium">Custom Hook State:</h3>
            <div className="text-xs bg-gray-100 p-2 rounded">
              <p>Token: {hookToken ? `${hookToken.substring(0, 30)}...` : 'null'}</p>
              <p>Has Token: {hasToken ? 'true' : 'false'}</p>
            </div>
          </div>

          {/* LocalStorage Data */}
          <div className="space-y-2">
            <h3 className="font-medium">LocalStorage Data:</h3>
            <div className="text-xs bg-gray-100 p-2 rounded max-h-32 overflow-y-auto">
              {localStorageData ? (
                <pre>{JSON.stringify(localStorageData, null, 2)}</pre>
              ) : (
                <p className="text-red-500">No auth-storage found in localStorage</p>
              )}
            </div>
          </div>

          {/* Apollo Headers */}
          <div className="space-y-2">
            <h3 className="font-medium">Apollo Headers:</h3>
            <div className="text-xs bg-gray-100 p-2 rounded">
              {apolloHeaders ? (
                <pre>{JSON.stringify(apolloHeaders, null, 2)}</pre>
              ) : (
                <p>Click "Test Apollo Headers" to see what Apollo would send</p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={debugAuthStorage} size="sm">
              Debug to Console
            </Button>
            <Button onClick={testApolloHeaders} size="sm">
              Test Apollo Headers
            </Button>
            <Button onClick={testGraphQLRequest} size="sm">
              Test GraphQL Request
            </Button>
            <Button onClick={forceLogin} size="sm" variant="outline">
              Force Login
            </Button>
            <Button onClick={clearAuthData} size="sm" variant="destructive">
              Clear Auth Data
            </Button>
            <Button onClick={updateLocalStorageData} size="sm" variant="outline">
              Refresh Data
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 