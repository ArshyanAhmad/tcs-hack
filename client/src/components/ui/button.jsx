import React from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = {
  default: 'bg-slate-900 text-white hover:bg-slate-800 shadow-sm',
  destructive: 'bg-red-600 text-white hover:bg-red-500 shadow-sm',
  outline:
    'border border-slate-200 bg-white hover:bg-slate-100 hover:text-slate-900 shadow-sm text-slate-800',
  secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200',
  ghost: 'hover:bg-slate-100 hover:text-slate-900 text-slate-700',
  link: 'text-slate-900 underline-offset-4 hover:underline',
};

const buttonSizes = {
  default: 'h-9 px-4 py-2',
  sm: 'h-8 rounded-md px-3 text-xs',
  lg: 'h-10 rounded-md px-8',
  icon: 'h-9 w-9 p-0',
};

export const Button = React.forwardRef(
  (
    {
      className,
      variant = 'default',
      size = 'default',
      type = 'button',
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 disabled:pointer-events-none disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed',
          buttonVariants[variant] || buttonVariants.default,
          buttonSizes[size] || buttonSizes.default,
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
