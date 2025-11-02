"use client"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { LoadingWrapper } from '@/components/ui/loading-wrapper';
import { useApiCall } from '@/hooks/useApiCall';
import { showToast } from '@/lib/toast';

// Example API function
const mockApiCall = async (shouldFail: boolean = false) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  if (shouldFail) {
    throw new Error('Something went wrong!');
  }
  
  return { message: 'API call successful!' };
};

export function ApiExample() {
  const [data, setData] = useState<any>(null);
  
  const { loading, execute } = useApiCall({
    successMessage: 'API call completed successfully!',
    errorMessage: 'Failed to complete API call',
    loadingMessage: 'Processing your request...',
    onSuccess: (result) => {
      setData(result);
    }
  });

  const handleSuccessCall = () => {
    execute(() => mockApiCall(false));
  };

  const handleErrorCall = () => {
    execute(() => mockApiCall(true));
  };

  const handleManualToast = () => {
    showToast.info('This is a manual info toast!');
  };

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-2xl font-bold">API Call Examples</h2>
      
      <div className="space-y-2">
        <Button onClick={handleSuccessCall} disabled={loading}>
          Test Successful API Call
        </Button>
        
        <Button onClick={handleErrorCall} disabled={loading} variant="destructive">
          Test Failed API Call
        </Button>
        
        <Button onClick={handleManualToast} variant="outline">
          Show Manual Toast
        </Button>
      </div>

      <LoadingWrapper loading={loading} text="Processing..." className="min-h-[100px]">
        {data && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <h3 className="font-medium text-green-900">Result:</h3>
            <p className="text-green-700">{data.message}</p>
          </div>
        )}
      </LoadingWrapper>
    </div>
  );
} 