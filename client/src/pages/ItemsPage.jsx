import React, { useState } from 'react';
import { useItems } from '@/hooks/useItems';
import { createItem, updateItem, deleteItem } from '@/services/items';
import { toast } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { DataTable } from '@/components/DataTable';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';

export const ItemsPage = () => {
  const { items, loading, error, search, setSearch, refetch } = useItems();

  // Add / Edit Modal State
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'active',
  });
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Delete Confirm Dialog State
  const [itemToDelete, setItemToDelete] = useState(null);

  const columns = [
    {
      key: 'title',
      header: 'Title',
      accessor: (row) => row.title,
      cellClassName: 'font-medium text-slate-900',
      sortable: true,
    },
    {
      key: 'description',
      header: 'Description',
      accessor: (row) => row.description,
      render: (row) => row.description || (
        <span className="text-slate-300 italic text-xs">No description</span>
      ),
      cellClassName: 'text-slate-500 text-xs',
      sortable: false,
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (row) => row.status,
      render: (row) => (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
            row.status === 'done'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}
        >
          {row.status}
        </span>
      ),
      cellClassName: '',
      sortable: true,
    },
    {
      key: 'created_at',
      header: 'Created',
      accessor: (row) => row.created_at,
      render: (row) => row.created_at
        ? new Date(row.created_at).toLocaleDateString()
        : '—',
      cellClassName: 'text-xs text-slate-500',
      sortable: true,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openEditDialog(row)}
            className="h-8 px-2 text-xs text-slate-600 hover:text-slate-900"
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setItemToDelete(row)}
            className="h-8 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            Delete
          </Button>
        </div>
      ),
      cellClassName: 'text-right',
      sortable: false,
    },
  ];

  const openCreateDialog = () => {
    setEditingItem(null);
    setFormData({ title: '', description: '', status: 'active' });
    setFormOpen(true);
  };

  const openEditDialog = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      description: item.description || '',
      status: item.status || 'active',
    });
    setFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return;
    }

    setFormSubmitting(true);
    try {
      if (editingItem) {
        const res = await updateItem(editingItem.id, {
          title: formData.title.trim(),
          description: formData.description.trim(),
          status: formData.status,
        });
        if (res && res.success) {
          toast.success('Item updated successfully');
          setFormOpen(false);
          refetch();
        } else {
          toast.error(res?.error || 'Failed to update item');
        }
      } else {
        const res = await createItem({
          title: formData.title.trim(),
          description: formData.description.trim(),
          status: formData.status,
        });
        if (res && res.success) {
          toast.success('Item created successfully');
          setFormOpen(false);
          refetch();
        } else {
          toast.error(res?.error || 'Failed to create item');
        }
      }
    } catch (err) {
      toast.error(
        err.response?.data?.error || err.message || 'Error saving item'
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    try {
      const res = await deleteItem(itemToDelete.id);
      if (res && res.success) {
        toast.success('Item deleted successfully');
        setItemToDelete(null);
        refetch();
      } else {
        toast.error(res?.error || 'Failed to delete item');
      }
    } catch (err) {
      toast.error(
        err.response?.data?.error || err.message || 'Error deleting item'
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Items
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage, search, and update hackathon items.
          </p>
        </div>
        <Button onClick={openCreateDialog} className="shrink-0">
          + Add Item
        </Button>
      </div>

      {/* Data Table with built-in search, sorting, pagination */}
      <Card>
        <CardContent className="p-0">
          <DataTable
            data={items}
            columns={columns}
            loading={loading}
            error={error}
            onRetry={refetch}
            searchable={true}
            searchPlaceholder="Search by title..."
            searchValue={search}
            onSearchChange={setSearch}
            sortable={true}
            pagination={true}
            pageSize={10}
            emptyState={{
              icon: '📦',
              title: search ? 'No matching items found' : 'No items yet',
              description: search
                ? `No items match the title "${search}". Try another search term.`
                : 'Get started by creating your first item now.',
              action: search ? undefined : {
                label: '+ Add First Item',
                onClick: openCreateDialog,
              },
            }}
          />
        </CardContent>
      </Card>

      {/* Add / Edit Item Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogClose onClick={() => setFormOpen(false)} />
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Edit Item' : 'Add New Item'}
            </DialogTitle>
            <DialogDescription>
              {editingItem
                ? 'Update the details and status of this item.'
                : 'Fill in the information below to create a new item.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleFormSubmit} className="space-y-4 mt-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Title <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder="e.g. Implement authentication"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                autoFocus
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description
              </label>
              <textarea
                rows={3}
                placeholder="Optional details or context..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full rounded-md border border-slate-200 bg-white p-2.5 text-sm text-slate-900 shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                className="w-full h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950"
              >
                <option value="active">Active</option>
                <option value="done">Done</option>
              </select>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFormOpen(false)}
                disabled={formSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={formSubmitting}>
                {formSubmitting
                  ? 'Saving...'
                  : editingItem
                  ? 'Save Changes'
                  : 'Create Item'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog - Using ConfirmDialog component */}
      <ConfirmDialog
        open={!!itemToDelete}
        onOpenChange={(open) => !open && setItemToDelete(null)}
        title="Delete Item"
        description={
          <>
            Are you sure you want to delete{' '}
            <strong className="text-slate-900">
              "{itemToDelete?.title}"
            </strong>
            ? This action cannot be undone.
          </>
        }
        confirmLabel="Confirm Delete"
        cancelLabel="Cancel"
        onConfirm={handleDeleteConfirm}
        variant="destructive"
      />
    </div>
  );
};

export default ItemsPage;