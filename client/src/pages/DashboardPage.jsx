import React from 'react';
import { Link } from 'react-router-dom';
import { useItems } from '@/hooks/useItems';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { ChartCard } from '@/components/ChartCard';

export const DashboardPage = () => {
  const { items, loading, error, refetch } = useItems();

  const totalItems = items.length;
  const activeItems = items.filter((item) => item.status === 'active').length;
  const doneItems = items.filter((item) => item.status === 'done').length;

  // Data for ChartCard - Items by Status
  const statusData = [
    { status: 'Active', count: activeItems },
    { status: 'Done', count: doneItems },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Overview"
        subtitle="Real-time status of all project items and activities."
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={refetch} disabled={loading}>
              Refresh
            </Button>
            <Link to="/items">
              <Button size="sm">Manage Items</Button>
            </Link>
          </div>
        }
      />

      {/* Loading Skeleton State */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 w-24 bg-slate-200 rounded" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-16 bg-slate-200 rounded mt-1" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <ErrorState
          title="Failed to load dashboard metrics"
          message={error}
          onRetry={refetch}
        />
      )}

      {/* Content */}
      {!loading && !error && (
        <>
          {/* Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-slate-500">
                  Total Items
                </CardTitle>
                <span className="text-slate-400 text-lg">📦</span>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">
                  {totalItems}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  All recorded items
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-slate-500">
                  Active
                </CardTitle>
                <span className="text-amber-500 text-lg">⏳</span>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-amber-600">
                  {activeItems}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  In progress or pending
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-slate-500">
                  Completed
                </CardTitle>
                <span className="text-emerald-500 text-lg">✅</span>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-emerald-600">
                  {doneItems}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Marked as done
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Chart Card - Items by Status */}
          <ChartCard
            title="Items by Status"
            subtitle="Distribution of items across statuses"
            data={statusData}
            xKey="status"
            dataKey="count"
            type="bar"
            colors={['#f59e0b', '#10b981']}
            height={280}
          />

          {/* Empty State */}
          {totalItems === 0 && (
            <Card className="text-center py-12 border-dashed">
              <CardContent className="space-y-3">
                <EmptyState
                  icon="📝"
                  title="No items found"
                  description="Get started by creating your first item to see metrics and track progress."
                  action={{ label: 'Create First Item', onClick: () => {} }}
                />
              </CardContent>
            </Card>
          )}

          {/* Recent Items Preview */}
          {totalItems > 0 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">
                    Recent Items
                  </CardTitle>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Latest items added to the platform
                  </p>
                </div>
                <Link to="/items">
                  <Button variant="ghost" size="sm" className="text-xs">
                    View all →
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                <div className="divide-y divide-slate-100">
                  {items.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {item.title}
                        </p>
                        {item.description && (
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium shrink-0 ${
                          item.status === 'done'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default DashboardPage;