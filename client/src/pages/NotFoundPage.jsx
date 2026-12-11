import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm space-y-4">
        <div className="text-4xl font-bold text-slate-900">404</div>
        <h1 className="text-xl font-semibold text-slate-800">
          Page Not Found
        </h1>
        <p className="text-sm text-slate-500">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <div className="pt-2">
          <Link to="/">
            <Button size="sm">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
