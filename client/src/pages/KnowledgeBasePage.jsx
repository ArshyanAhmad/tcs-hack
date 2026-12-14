import React, { useState, useEffect, useCallback } from 'react';
import { getApplications } from '@/services/applications';
import { DataTable } from '@/components/DataTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/PageHeader';
import { ErrorState } from '@/components/ErrorState';
import AddApplicationDialog from '@/components/AddApplicationDialog';

export const KnowledgeBasePage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  const fetchApps = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getApplications();
      if (res && res.success) {
        setApplications(res.data || []);
      } else {
        setError(res?.error || 'Failed to load applications');
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.message ||
          'Unable to connect to database'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApps();
  }, [fetchApps]);

  const columns = [
    {
      key: 'title',
      header: 'Industrial Application',
      accessor: (row) => row.title,
      cellClassName: 'font-semibold text-slate-900',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.title}</p>
          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
            {row.description}
          </p>
        </div>
      ),
    },
    {
      key: 'branch',
      header: 'Engineering Branch',
      accessor: (row) => row.branch,
      cellClassName: 'w-[180px]',
      sortable: true,
      render: (row) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200">
          {row.branch}
        </span>
      ),
    },
    {
      key: 'ai_technique',
      header: 'AI Technique / Model',
      accessor: (row) => row.ai_technique,
      cellClassName: 'w-[240px]',
      sortable: true,
      render: (row) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-violet-50 text-violet-700 border border-violet-200">
          ⚡ {row.ai_technique}
        </span>
      ),
    },
    {
      key: 'created_at',
      header: 'Indexed Date',
      accessor: (row) => row.created_at,
      cellClassName: 'w-[140px] text-xs text-slate-400',
      sortable: true,
      render: (row) =>
        row.created_at
          ? new Date(row.created_at).toLocaleDateString()
          : 'Pre-seeded',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Knowledge Base Explorer"
        subtitle="Complete database of real-world industrial AI applications indexed with vector embeddings."
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchApps}
              disabled={loading}
            >
              Refresh
            </Button>
            <Button size="sm" onClick={() => setAddDialogOpen(true)}>
              + Add Application
            </Button>
          </div>
        }
      />

      {/* Error State */}
      {!loading && error && (
        <Card className="border-red-200 bg-red-50/50">
          <CardContent className="p-0">
            <ErrorState
              title="Failed to load applications knowledge base"
              message={error}
              onRetry={fetchApps}
            />
          </CardContent>
        </Card>
      )}

      {/* Main Table Card */}
      <Card>
        <CardContent className="p-0">
          <DataTable
            data={applications}
            columns={columns}
            loading={loading}
            searchable={true}
            searchPlaceholder="Search indexed applications by title, branch, or technique..."
            searchValue={search}
            onSearchChange={setSearch}
            sortable={true}
            pagination={true}
            pageSize={10}
            emptyState={{
              icon: '📚',
              title: search
                ? 'No matching applications found'
                : 'No applications in knowledge base',
              description: search
                ? `No results match "${search}". Try another keyword or branch.`
                : 'Add your first industry AI application to get started.',
              action: search
                ? undefined
                : {
                    label: '+ Add First Application',
                    onClick: () => setAddDialogOpen(true),
                  },
            }}
          />
        </CardContent>
      </Card>

      {/* Add Application Modal */}
      <AddApplicationDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        onSuccess={() => {
          fetchApps();
        }}
      />
    </div>
  );
};

export default KnowledgeBasePage;
