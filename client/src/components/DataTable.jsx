import React, { useState, useMemo, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { EmptyState } from './EmptyState';

export const DataTable = ({
  data = [],
  columns = [],
  loading = false,
  emptyState,
  searchable = true,
  searchPlaceholder = 'Search...',
  searchValue = '',
  onSearchChange,
  sortable = true,
  pagination = true,
  pageSize = 10,
  className = '',
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);

  const handleSort = useCallback((key) => {
    if (!sortable) return;
    setSortConfig((current) => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
    }));
  }, [sortable]);

  const processedData = useMemo(() => {
    let result = [...data];

    if (searchable && searchValue && onSearchChange) {
      result = result.filter((row) =>
        columns.some((col) => {
          const value = col.accessor ? col.accessor(row) : row[col.key];
          return String(value).toLowerCase().includes(searchValue.toLowerCase());
        })
      );
    }

    if (sortConfig.key) {
      const column = columns.find((c) => c.key === sortConfig.key || c.accessor?.(data[0])?.toString().includes(sortConfig.key));
      if (column) {
        result.sort((a, b) => {
          const aVal = column.accessor ? column.accessor(a) : a[column.key];
          const bVal = column.accessor ? column.accessor(b) : b[column.key];
          if (aVal === null || aVal === undefined) return 1;
          if (bVal === null || bVal === undefined) return -1;
          const comparison = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
          return sortConfig.direction === 'asc' ? comparison : -comparison;
        });
      }
    }

    return result;
  }, [data, searchValue, sortConfig, columns, searchable]);

  const paginatedData = useMemo(() => {
    if (!pagination) return processedData;
    const start = (currentPage - 1) * pageSize;
    return processedData.slice(start, start + pageSize);
  }, [processedData, pagination, pageSize, currentPage]);

  const totalPages = Math.ceil(processedData.length / pageSize);

  const renderCell = (row, column) => {
    if (column.render) {
      return column.render(row, column);
    }
    const value = column.accessor ? column.accessor(row) : row[column.key];
    return value ?? '—';
  };

  const isSorted = (key) => sortConfig.key === key;

  return (
    <div className={cn('space-y-4', className)}>
      {searchable && (
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Input
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => {
                onSearchChange?.(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-9"
            />
            <span className="absolute left-3 top-2.5 text-slate-400 text-sm">🔍</span>
          </div>
          {searchValue && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onSearchChange?.('');
                setCurrentPage(1);
              }}
              className="text-xs"
            >
              Clear
            </Button>
          )}
        </div>
      )}

      <div className="overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead
                  key={column.key}
                  className={cn(
                    'cursor-pointer select-none transition-colors hover:bg-slate-50',
                    column.className,
                    sortable && column.sortable !== false && 'text-slate-700'
                  )}
                  onClick={() => handleSort(column.key)}
                >
                  <div className="flex items-center gap-1.5">
                    {column.header}
                    {sortable && column.sortable !== false && isSorted(column.key) && (
                      <span className="text-xs">
                        {sortConfig.direction === 'asc' ? '▲' : '▼'}
                      </span>
                    )}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  {columns.map((_, ci) => (
                    <TableCell key={ci}>
                      <div className="h-4 bg-slate-100 rounded animate-pulse w-3/4" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="p-0">
                  <EmptyState
                    {...emptyState}
                    className="py-12"
                  />
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((row, rowIndex) => (
                <TableRow key={row.id || rowIndex}>
                  {columns.map((column) => (
                    <TableCell key={column.key} className={column.cellClassName}>
                      {renderCell(row, column)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {pagination && totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Showing {((currentPage - 1) * pageSize) + 1} to{' '}
            {Math.min(currentPage * pageSize, processedData.length)} of{' '}
            {processedData.length} results
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="h-8 px-2"
            >
              Prev
            </Button>
            <span className="text-sm text-slate-600 px-2">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="h-8 px-2"
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;