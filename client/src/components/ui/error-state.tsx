"use client"

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle, RefreshCw, AlertCircle, WifiOff, Shield } from 'lucide-react';
import { ApolloError } from '@apollo/client';

interface ErrorStateProps {
  error?: Error | ApolloError | null;
  onRetry?: () => void;
  title?: string;
  message?: string;
  showRetry?: boolean;
  className?: string;
}

export function ErrorState({ 
  error, 
  onRetry, 
  title, 
  message, 
  showRetry = true,
  className = ""
}: ErrorStateProps) {
  if (!error) return null;

  // Determine error type and icon
  const getErrorInfo = () => {
    if (error instanceof ApolloError) {
      // Apollo Client errors
      if (error.networkError) {
        return {
          icon: WifiOff,
          color: 'text-orange-500',
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200',
          defaultTitle: 'Network Error',
          defaultMessage: 'Unable to connect to the server. Please check your internet connection.'
        };
      }
      
      if (error.graphQLErrors?.some(err => err.extensions?.code === 'UNAUTHENTICATED')) {
        return {
          icon: Shield,
          color: 'text-red-500',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          defaultTitle: 'Authentication Required',
          defaultMessage: 'Please log in to continue.'
        };
      }
      
      if (error.graphQLErrors?.some(err => err.extensions?.code === 'FORBIDDEN')) {
        return {
          icon: Shield,
          color: 'text-red-500',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          defaultTitle: 'Access Denied',
          defaultMessage: 'You do not have permission to view this content.'
        };
      }
    }
    
    // Default error info
    return {
      icon: AlertTriangle,
      color: 'text-red-500',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      defaultTitle: 'Something went wrong',
      defaultMessage: 'An unexpected error occurred. Please try again.'
    };
  };

  const errorInfo = getErrorInfo();
  const IconComponent = errorInfo.icon;

  const displayTitle = title || errorInfo.defaultTitle;
  const displayMessage = message || errorInfo.defaultMessage;

  return (
    <div className={`flex items-center justify-center p-6 ${className}`}>
      <Card className={`w-full max-w-md ${errorInfo.bgColor} ${errorInfo.borderColor} border`}>
        <CardContent className="p-6 text-center">
          <div className="flex justify-center mb-4">
            <IconComponent className={`h-12 w-12 ${errorInfo.color}`} />
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {displayTitle}
          </h3>
          
          <p className="text-gray-600 mb-6">
            {displayMessage}
          </p>

          {/* Show error details in development */}
          {process.env.NODE_ENV === 'development' && error && (
            <details className="mb-6 text-left">
              <summary className="cursor-pointer text-sm font-medium text-gray-700 mb-2">
                Error Details (Development)
              </summary>
              <div className="bg-gray-100 p-3 rounded text-xs font-mono text-gray-800 overflow-auto max-h-32">
                <div className="mb-2">
                  <strong>Message:</strong> {error.message}
                </div>
                {error instanceof ApolloError && error.graphQLErrors && (
                  <div className="mb-2">
                    <strong>GraphQL Errors:</strong>
                    {error.graphQLErrors.map((err, index) => (
                      <div key={index} className="ml-2 mt-1">
                        • {err.message}
                        {err.extensions?.code && ` (${err.extensions.code})`}
                      </div>
                    ))}
                  </div>
                )}
                {error.stack && (
                  <div>
                    <strong>Stack:</strong>
                    <pre className="whitespace-pre-wrap mt-1 text-xs">{error.stack}</pre>
                  </div>
                )}
              </div>
            </details>
          )}

          {showRetry && onRetry && (
            <Button 
              onClick={onRetry} 
              className="w-full flex items-center justify-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 