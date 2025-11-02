import { useState } from 'react';
import { showToast } from '@/lib/toast';

interface UseApiCallOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
  successMessage?: string;
  errorMessage?: string;
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
  loadingMessage?: string;
}

export function useApiCall<T = any>(options: UseApiCallOptions = {}) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<any>(null);

  const {
    onSuccess,
    onError,
    successMessage = "Operation completed successfully",
    errorMessage = "An error occurred",
    showSuccessToast = true,
    showErrorToast = true,
    loadingMessage = "Loading..."
  } = options;

  const execute = async (apiCall: () => Promise<T>) => {
    setLoading(true);
    setError(null);
    
    let loadingToastId: string | number | undefined;
    
    try {
      if (loadingMessage) {
        loadingToastId = showToast.loading(loadingMessage);
      }
      
      const result = await apiCall();
      
      setData(result);
      
      if (loadingToastId) {
        showToast.dismiss(loadingToastId);
      }
      
      if (showSuccessToast) {
        showToast.success(successMessage);
      }
      
      onSuccess?.(result);
      
      return result;
    } catch (err) {
      setError(err);
      
      if (loadingToastId) {
        showToast.dismiss(loadingToastId);
      }
      
      if (showErrorToast) {
        const message = err instanceof Error ? err.message : errorMessage;
        showToast.error(message);
      }
      
      onError?.(err);
      
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    data,
    error,
    execute,
    setData,
    setError,
    setLoading
  };
} 