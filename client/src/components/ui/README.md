# UI Components - Loading and Toast System

This document explains how to use the loading and toast functionality in the application.

## Toast System

### Setup
The toast system is already set up in the main layout. It uses `react-toastify` with custom styling.

### Usage

#### Basic Toast Functions
```typescript
import { showToast } from '@/lib/toast';

// Success toast
showToast.success('Operation completed successfully!');

// Error toast
showToast.error('Something went wrong!');

// Warning toast
showToast.warning('Please check your input');

// Info toast
showToast.info('Here is some information');
```

#### Loading Toast
```typescript
// Show loading toast
const loadingId = showToast.loading('Processing...');

// Update loading toast
showToast.update(loadingId, {
  render: "All is good",
  type: "success",
  isLoading: false,
  autoClose: 2000,
});

// Dismiss toast
showToast.dismiss(loadingId);
```

## Loading Components

### LoadingWrapper
A component that shows a loading spinner when `loading` is true.

```typescript
import { LoadingWrapper } from '@/components/ui/loading-wrapper';

<LoadingWrapper 
  loading={isLoading} 
  text="Loading data..." 
  className="min-h-[200px]"
  size="md"
>
  <YourContent />
</LoadingWrapper>
```

### Loader Component
A standalone loading spinner component.

```typescript
import { Loader } from '@/components/ui/loader';

<Loader 
  text="Loading..." 
  size="md" 
  className="my-custom-class" 
/>
```

## API Call Hook

### useApiCall Hook
A custom hook that handles API calls with automatic loading states and toast messages.

```typescript
import { useApiCall } from '@/hooks/useApiCall';

const { loading, data, error, execute } = useApiCall({
  successMessage: 'Operation completed successfully!',
  errorMessage: 'An error occurred',
  loadingMessage: 'Processing...',
  showSuccessToast: true,
  showErrorToast: true,
  onSuccess: (data) => {
    // Handle success
  },
  onError: (error) => {
    // Handle error
  }
});

// Execute API call
const handleSubmit = async () => {
  try {
    const result = await execute(() => yourApiFunction());
    // Handle result
  } catch (error) {
    // Error is already handled by the hook
  }
};
```

## Example Usage

### Complete Example
```typescript
"use client"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { LoadingWrapper } from '@/components/ui/loading-wrapper';
import { useApiCall } from '@/hooks/useApiCall';
import { showToast } from '@/lib/toast';

export function MyComponent() {
  const [data, setData] = useState(null);
  
  const { loading, execute } = useApiCall({
    successMessage: 'Data loaded successfully!',
    errorMessage: 'Failed to load data',
    loadingMessage: 'Loading data...',
    onSuccess: (result) => setData(result)
  });

  const handleLoadData = () => {
    execute(async () => {
      const response = await fetch('/api/data');
      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }
      return response.json();
    });
  };

  return (
    <div>
      <Button onClick={handleLoadData} disabled={loading}>
        Load Data
      </Button>
      
      <LoadingWrapper loading={loading} text="Loading data...">
        {data && (
          <div>
            {/* Your content */}
          </div>
        )}
      </LoadingWrapper>
    </div>
  );
}
```

## Best Practices

1. **Always use LoadingWrapper** for content that depends on API calls
2. **Use useApiCall hook** for consistent error handling and loading states
3. **Avoid using alert()** - use toast messages instead
4. **Provide meaningful loading text** to improve user experience
5. **Handle errors gracefully** with appropriate error messages

## Error Handling

### Error Boundary
The application includes a global error boundary that catches JavaScript errors and displays a fallback UI.

```typescript
import { ErrorBoundary } from '@/components/error-boundary';

<ErrorBoundary>
  <YourComponent />
</ErrorBoundary>
```

### Apollo Client Error Handling
Apollo Client errors are automatically handled with toast notifications and proper error categorization.

#### Error Types Handled:
- **Authentication Errors** (401, UNAUTHENTICATED)
- **Authorization Errors** (403, FORBIDDEN)  
- **Network Errors** (connection issues)
- **Validation Errors** (BAD_USER_INPUT)
- **Server Errors** (500+)

#### useApolloError Hook
```typescript
import { useApolloError } from '@/hooks/useApolloError';

const { handleError, isAuthError, isNetworkError, getErrorMessage } = useApolloError();

// In your query/mutation
const { data, loading, error } = useQuery(YOUR_QUERY, {
  onError: (error) => {
    handleError(error);
  }
});
```

### ErrorState Component
Display user-friendly error states with retry functionality.

```typescript
import { ErrorState } from '@/components/ui/error-state';

<ErrorState 
  error={error}
  onRetry={() => refetch()}
  title="Failed to load data"
  message="We couldn't load the data. Please try again."
/>
```

## Migration from Alert

Replace:
```typescript
alert('Success!');
alert('Error: ' + error.message);
```

With:
```typescript
showToast.success('Success!');
showToast.error('Error: ' + error.message);
``` 