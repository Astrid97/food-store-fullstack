import { flexRender, type Table } from "@tanstack/react-table";
import { Button } from "./Button";

interface DataTableProps<TData> {
  table: Table<TData>;
  globalFilter?: string;
  onGlobalFilterChange?: (value: string) => void;
  searchPlaceholder?: string;
}

export function DataTable<TData>({
  table,
  globalFilter,
  onGlobalFilterChange,
  searchPlaceholder = "Buscar...",
}: DataTableProps<TData>) {
  const pageCount = Math.max(table.getPageCount(), 1);
  const currentPage = table.getState().pagination.pageIndex + 1;

  return (
    <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm overflow-hidden">
      {onGlobalFilterChange !== undefined && (
        <div className="border-b border-stone-200 dark:border-stone-800 px-4 py-3 flex items-center justify-between gap-3 bg-stone-50/70 dark:bg-stone-950/40">
          <input
            type="search"
            value={globalFilter ?? ""}
            onChange={(e) => onGlobalFilterChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="input-base max-w-xs"
          />
          <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
            {table.getFilteredRowModel().rows.length} resultado(s)
          </span>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-stone-50 dark:bg-stone-950/60 border-b border-stone-200 dark:border-stone-800">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400"
                  >
                    {header.isPlaceholder ? null : header.column.getCanSort() ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="inline-flex items-center gap-1 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        <span className="text-brand">
                          {{ asc: "▲", desc: "▼" }[
                            header.column.getIsSorted() as string
                          ] ?? ""}
                        </span>
                      </button>
                    ) : (
                      flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-stone-100 dark:divide-stone-800 text-sm text-stone-800 dark:text-stone-200">
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td
                  colSpan={table.getAllColumns().length}
                  className="px-4 py-8 text-center text-stone-500 dark:text-stone-400"
                >
                  No se encontraron registros que coincidan con la búsqueda.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-amber-50/40 dark:hover:bg-stone-800/60 transition-colors"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3 align-middle">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/40 px-4 py-3 flex items-center justify-between gap-3">
        <Button
          variant="outline"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Anterior
        </Button>

        <span className="text-xs sm:text-sm font-medium text-stone-600 dark:text-stone-400">
          Página{" "}
          <strong className="text-stone-900 dark:text-stone-100">
            {currentPage}
          </strong>{" "}
          de{" "}
          <strong className="text-stone-900 dark:text-stone-100">
            {pageCount}
          </strong>
        </span>

        <Button
          variant="outline"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Siguiente
        </Button>
      </div>
    </div>
  );
}
