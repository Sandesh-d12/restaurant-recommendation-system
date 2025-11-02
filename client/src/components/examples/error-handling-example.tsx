"use client"

import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { Button } from '@/components/ui/button';
import { LoadingWrapper } from '@/components/ui/loading-wrapper';
import { ErrorState } from '@/components/ui/error-state';
import { useApolloError } from '@/hooks/useApolloError';
import { showToast } from '@/lib/toast';

// Example GraphQL queries/mutations (replace with your actual ones)
const EXAMPLE_QUERY = `
  query ExampleQuery {
    example {
      id
      name
    }
  }
`;

const EXAMPLE_MUTATION = `
  mutation ExampleMutation($input: ExampleInput!) {
    createExample(input: $input) {
      id
      name
    }
  }
`;

export function ErrorHandlingExample() {
  const [data, setData] = useState<any>(null);
  const { handleError, isAuthError, isNetworkError, getErrorMessage } = useApolloError();

  // Example query with error handling
  const { loading: queryLoading, error: queryError, refetch } = useQuery(EXAMPLE_QUERY, {
    onError: (error) => {
      handleError(error);
    },
    onCompleted: (data) => {
      setData(data);
      showToast.success('Data loaded successfully!');
    },
  });

  // Example mutation with error handling
  const [mutate, { loading: mutationLoading }] = useMutation(EXAMPLE_MUTATION, {
    onError: (error) => {
      handleError(error);
    },
    onCompleted: (data) => {
      showToast.success('Operation completed successfully!');
    },
  });

  const handleMutation = async () => {
    try {
      await mutate({
        variables: {
          input: {
            name: 'Test Example'
          }
        }
      });
    } catch (error) {
      // Error is already handled by onError callback
      console.log('Mutation error caught:', error);
    }
  };

  const handleManualError = () => {
    // Simulate different types of errors
    const errorTypes = [
      'network',
      'authentication', 
      'authorization',
      'validation',
      'general'
    ];
    
    const randomType = errorTypes[Math.floor(Math.random() * errorTypes.length)];
    
    switch (randomType) {
      case 'network':
        showToast.error('Network error: Unable to connect to server');
        break;
      case 'authentication':
        showToast.error('Authentication error: Please log in again');
        break;
      case 'authorization':
        showToast.error('Authorization error: You do not have permission');
        break;
      case 'validation':
        showToast.error('Validation error: Please check your input');
        break;
      default:
        showToast.error('General error: Something went wrong');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold">Error Handling Examples</h2>
      
      {/* Query Example */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Query Error Handling</h3>
        
        <LoadingWrapper loading={queryLoading} text="Loading data...">
          {queryError ? (
            <ErrorState 
              error={queryError}
              onRetry={() => refetch()}
              title="Failed to load data"
              message="We couldn't load the data. Please try again."
            />
          ) : (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="font-medium text-green-900">Query Result:</h4>
              <pre className="text-sm text-green-700 mt-2">
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>
          )}
        </LoadingWrapper>
      </div>

      {/* Mutation Example */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Mutation Error Handling</h3>
        
        <Button 
          onClick={handleMutation} 
          disabled={mutationLoading}
          className="w-full"
        >
          {mutationLoading ? 'Processing...' : 'Test Mutation'}
        </Button>
      </div>

      {/* Manual Error Examples */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Manual Error Examples</h3>
        
        <Button 
          onClick={handleManualError} 
          variant="outline"
          className="w-full"
        >
          Show Random Error Toast
        </Button>
      </div>

      {/* Error Type Detection */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Error Type Detection</h3>
        
        {queryError && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Error Analysis:</h4>
            <div className="space-y-1 text-sm text-blue-700">
              <div>• Is Auth Error: {isAuthError(queryError) ? 'Yes' : 'No'}</div>
              <div>• Is Network Error: {isNetworkError(queryError) ? 'Yes' : 'No'}</div>
              <div>• Error Message: {getErrorMessage(queryError)}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 