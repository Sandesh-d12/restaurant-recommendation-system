'use client';

import { AuthDebugger } from '@/components/auth-debugger';
import { TokenExample } from '@/components/token-example';
import { DebugAuth } from '@/components/debug-auth';

export default function DebugPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Authentication Debug</h1>
          <p className="text-gray-600">
            Use these tools to debug authentication issues
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AuthDebugger />
          <TokenExample />
        </div>

        <div className="mt-6">
          <DebugAuth />
        </div>
      </div>
    </div>
  );
} 