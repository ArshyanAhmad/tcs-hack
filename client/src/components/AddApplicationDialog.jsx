import React, { useState } from 'react';
import { createApplication } from '@/services/applications';
import { toast } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';

const BRANCH_OPTIONS = [
  'Mechanical',
  'Civil',
  'Electrical',
  'Electronics',
  'Chemical',
  'CSE',
];

export const AddApplicationDialog = ({ open, onOpenChange, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    branch: 'Mechanical',
    ai_technique: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return;
    }
    if (!formData.ai_technique.trim()) {
      toast.error('AI Technique is required');
      return;
    }
    if (!formData.description.trim()) {
      toast.error('Description is required');
      return;
    }

    setLoading(true);
    try {
      const res = await createApplication({
        title: formData.title.trim(),
        branch: formData.branch,
        ai_technique: formData.ai_technique.trim(),
        description: formData.description.trim(),
      });

      if (res && res.success) {
        toast.success('Industry AI application indexed and searchable!');
        setFormData({
          title: '',
          branch: 'Mechanical',
          ai_technique: '',
          description: '',
        });
        onOpenChange?.(false);
        onSuccess?.(res.data);
      } else {
        toast.error(res?.error || 'Failed to add application');
      }
    } catch (err) {
      toast.error(
        err.response?.data?.error || err.message || 'Error creating application'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogClose onClick={() => onOpenChange?.(false)} />
        <DialogHeader>
          <DialogTitle>Add Industrial AI Application</DialogTitle>
          <DialogDescription>
            Contribute a real-world engineering AI use case. Embeddings will be
            generated on-the-fly and immediately searchable.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Application Title <span className="text-red-500">*</span>
            </label>
            <Input
              placeholder="e.g. AI-Based Thermal Energy Optimization"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              autoFocus
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Engineering Branch <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.branch}
                onChange={(e) =>
                  setFormData({ ...formData, branch: e.target.value })
                }
                className="w-full h-9 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950"
              >
                {BRANCH_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                AI Technique <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder="e.g. Computer Vision / CNN"
                value={formData.ai_technique}
                onChange={(e) =>
                  setFormData({ ...formData, ai_technique: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description & Industrial Impact <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              placeholder="Explain what the AI does, what sensor or engineering data it analyzes, and the real-world operational benefits..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full rounded-md border border-slate-200 bg-white p-2.5 text-sm text-slate-900 shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950"
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange?.(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={loading}>
              {loading ? 'Embedding & Indexing...' : 'Index Application'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddApplicationDialog;
