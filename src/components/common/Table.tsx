import React, { useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
} from '@tanstack/react-table';
import { cn } from '../../utils/cn';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface Column<T> {
  header: React.ReactNode;
  accessorKey?: keyof T | string;
  cell?: (row: T, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  width?: string | number;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  emptyText?: string;
  emptySubtext?: string;
  onRowClick?: (row: T) => void;
  // Optional pagination
  page?: number;
  totalPages?: number;
  totalItems?: number;
  onPageChange?: (page: number) => void;
  className?: string;
}

export function Table<T extends Record<string, any>>({
  columns,
  data,
  isLoading = false,
  emptyText = 'No records found',
  emptySubtext = 'Try adjusting your search or filters.',
  onRowClick,
  page,
  totalPages,
  totalItems,
  onPageChange,
  className,
}: TableProps<T>) {
  // Convert custom column interface to TanStack ColumnDef
  const tanstackColumns = useMemo<ColumnDef<T, any>[]>(() => {
    return columns.map((col, colIdx) => ({
      id: String(col.accessorKey || colIdx),
      header: () => col.header,
      accessorKey: col.accessorKey as string | undefined,
      cell: ({ row }) => {
        if (col.cell) {
          return col.cell(row.original, row.index);
        }
        if (col.accessorKey) {
          return String(row.original[col.accessorKey] ?? '');
        }
        return null;
      },
      meta: {
        className: col.className,
        headerClassName: col.headerClassName,
        width: col.width,
      },
    }));
  }, [columns]);

  const table = useReactTable({
    data,
    columns: tanstackColumns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className={cn('w-full flex flex-col bg-white border border-[#eee7db] rounded-2xl shadow-card overflow-hidden', className)}>
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="bg-warm-100/80 border-b border-[#eee7db] divide-x divide-[#eee7db] text-xs font-bold text-[#1f0426]">
                {headerGroup.headers.map((header) => {
                  const meta = header.column.columnDef.meta as { headerClassName?: string; width?: string | number } | undefined;
                  return (
                    <th
                      key={header.id}
                      style={{ width: meta?.width }}
                      className={cn(
                        'py-3.5 px-4 text-left whitespace-nowrap select-none bg-warm-100/90',
                        meta?.headerClassName
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-[#eee7db] text-slate-700 bg-white">
            {isLoading ? (
              <tr>
                <td colSpan={columns.length} className="py-14 text-center text-slate-400 bg-white">
                  <div className="flex flex-col items-center justify-center gap-2.5">
                    <div className="w-7 h-7 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs font-medium text-slate-600">Loading records...</span>
                  </div>
                </td>
              </tr>
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-14 text-center bg-white">
                  <div className="max-w-sm mx-auto space-y-1.5">
                    <p className="text-sm font-semibold text-[#1f0426]">{emptyText}</p>
                    <p className="text-xs text-slate-500">{emptySubtext}</p>
                  </div>
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onRowClick && onRowClick(row.original)}
                  className={cn(
                    'divide-x divide-[#eee7db] transition-colors duration-150',
                    onRowClick ? 'cursor-pointer hover:bg-purple-50/40' : 'hover:bg-warm-50/70'
                  )}
                >
                  {row.getVisibleCells().map((cell) => {
                    const meta = cell.column.columnDef.meta as { className?: string } | undefined;
                    return (
                      <td
                        key={cell.id}
                        className={cn(
                          'py-3 px-4 text-slate-700 align-middle',
                          meta?.className
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages && totalPages > 1 && onPageChange && page && (
        <div className="px-4 py-3 border-t border-[#eee7db] bg-warm-50/80 flex items-center justify-between text-xs text-slate-600">
          <div>
            {totalItems !== undefined ? (
              <span>
                Total <strong className="text-[#1f0426] font-semibold">{totalItems}</strong> entries
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-500">
              Page <strong className="text-[#1f0426] font-medium">{page}</strong> of{' '}
              <strong className="text-[#1f0426] font-medium">{totalPages}</strong>
            </span>
            <div className="flex items-center gap-1 ml-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="p-1.5 rounded-lg border border-[#eee7db] bg-white hover:bg-warm-100 disabled:opacity-40 disabled:pointer-events-none transition-colors shadow-xs"
                title="Previous Page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                className="p-1.5 rounded-lg border border-[#eee7db] bg-white hover:bg-warm-100 disabled:opacity-40 disabled:pointer-events-none transition-colors shadow-xs"
                title="Next Page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
