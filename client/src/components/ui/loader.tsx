import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  className?: string;
  fullScreen?: boolean;
}

export function Loader({ 
  size = 'md', 
  text, 
  className = '',
  fullScreen = false 
}: LoaderProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  const loaderContent = (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <Loader2 className={`animate-spin text-blue-600 ${sizeClasses[size]}`} />
      {text && (
        <p className="mt-2 text-sm text-gray-600">{text}</p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        {loaderContent}
      </div>
    );
  }

  return loaderContent;
}

// Page loading component
export function PageLoader({ text = 'Loading...' }: { text?: string }) {
  return <Loader size="lg" text={text} fullScreen />;
}

// API loading component
export function ApiLoader({ text = 'Loading...' }: { text?: string }) {
  return <Loader size="md" text={text} />;
}

// Small inline loader
export function InlineLoader({ text }: { text?: string }) {
  return <Loader size="sm" text={text} />;
} 