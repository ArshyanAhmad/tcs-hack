import React from 'react';
import { Button } from '@/components/ui/button';

export const EmptyState = ({
  icon = '📦',
  title = 'No data found',
  description = 'Get started by creating your first item.',
  action,
  className = '',
}) => {
  return (
    <div className={`text-center py-12 space-y-3 ${className}`}>
      <div className="text-3xl">{icon}</div>
      <h3 className="text-base font-medium text-slate-900">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mx-auto">{description}</p>
      {action && (
        <div className="pt-2">
          <Button size="sm" onClick={action.onClick}>
            {action.label}
          </Button>
        </div>
      )}
    </div>
  );
};

export default EmptyState;