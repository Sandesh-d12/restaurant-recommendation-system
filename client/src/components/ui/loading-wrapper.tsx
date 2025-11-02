"use client"

import { Loader } from './loader';

interface LoadingWrapperProps {
  loading: boolean;
  children: React.ReactNode;
  text?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function LoadingWrapper({ 
  loading, 
  children, 
  text = "Loading...", 
  className,
  size = 'md'
}: LoadingWrapperProps) {
  if (loading) {
    return (
      <div className={`flex items-center justify-center min-h-[200px] ${className || ''}`}>
        <Loader text={text} size={size} />
      </div>
    );
  }

  return <>{children}</>;
} 