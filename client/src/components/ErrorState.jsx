import React from 'react';
import { Button } from '@/components/ui/button';

export const ErrorState = ({
  title = 'Failed to load data',
  message,
  onRetry,
  className = '',
}) => {
  return (
    <div className={`p-8 text-center space-y-3 ${className}`}>
      <div className="text-2xl">⚠️</div>
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {message && (
        <p className="text-xs text-red-600 max-w-md mx-auto">{message}</p>
      )}
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
};

export default ErrorState;