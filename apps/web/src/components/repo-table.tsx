import { useQuery } from "@tanstack/react-query";
import {
  columnFilteringFeature, createColumnHelper, createFilteredRowModel, createPaginatedRowModel, createSortedRowModel, filterFn_includesString,
  globalFilteringFeature, rowPaginationFeature, rowSortingFeature, sortFn_text, tableFeatures, useTable,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Lock, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { type Repo, reposQuery } from "@/lib/api";
import { ago } from "@/lib/time";

const features = tableFeatures({
  rowSortingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: { text: sortFn_text },
  filterFns: { includesString: filterFn_includesString },
});

const helper = createColumnHelper<typeof features, Repo>();
const columns = helper.columns([
  helper.accessor("id", {
    header: "Repository",
    sortFn: "text",
    cell: ({ row: { original: r } }) => (
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <a href={r.url} target="_blank" rel="noreferrer" className="truncate font-medium hover:underline">{r.id}</a>
          {r.private && <Badge variant="secondary"><Lock /> Private</Badge>}
        </div>
        {r.description && <p className="truncate text-xs text-muted-foreground">{r.description}</p>}
      </div>
    ),
  }),
  helper.accessor("language", { header: "Language", sortFn: "text", cell: (c) => <span className="text-muted-foreground">{c.getValue()}</span> }),
  helper.accessor("pushedAt", {
    header: "Last push",
    sortFn: "text",
    sortDescFirst: true,
    cell: (c) => <time dateTime={c.getValue()} title={new Date(c.getValue()).toLocaleString()} className="text-muted-foreground">{ago(c.getValue())}</time>,
  }),
]);

const NONE: Repo[] = [];

export function RepoTable() {
  const repos = useQuery(reposQuery);
  const table = useTable({
    features,
    columns,
    data: repos.data ?? NONE,
    globalFilterFn: "includesString",
    enableSortingRemoval: false,
    initialState: { sorting: [{ id: "pushedAt", desc: true }], pagination: { pageIndex: 0, pageSize: 10 } },
  });
  const rows = table.getRowModel().rows;
  const found = table.getFilteredRowModel().rows.length;
  const { pageIndex } = table.state.pagination;

  return (
    <section aria-labelledby="repos">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="repos" className="text-lg font-semibold tracking-tight">Your repositories</h2>
          <p className="text-sm text-muted-foreground">Every app opens files from these and commits back to them.</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" aria-hidden />
          <Input type="search" aria-label="Search repositories" placeholder="Search repositories" className="pl-8" value={table.state.globalFilter ?? ""} onChange={(e) => table.setGlobalFilter(e.target.value)} />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        {repos.isError ? (
          <div className="flex flex-col items-center gap-3 px-4 py-12 text-center text-sm">
            <p>Your repositories could not be loaded: {repos.error.message}</p>
            <Button variant="outline" onClick={() => void repos.refetch()}>Try again</Button>
          </div>
        ) : (
          <Table className="table-fixed">
            <TableHeader>
              {table.getHeaderGroups().map((group) => (
                <TableRow key={group.id}>
                  {group.headers.map((h) => {
                    const sorted = h.column.getIsSorted();
                    const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;
                    return (
                      <TableHead key={h.id} aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none"} className={h.id === "id" ? "pl-3" : h.id === "language" ? "w-36 max-sm:hidden" : "w-32"}>
                        <button type="button" onClick={h.column.getToggleSortingHandler()} className="inline-flex items-center gap-1 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                          <table.FlexRender header={h} /> <Icon className={sorted ? "size-3.5" : "size-3.5 opacity-40"} aria-hidden />
                        </button>
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {repos.isPending && Array.from({ length: 5 }, (_, i) => (
                <TableRow key={i}><TableCell colSpan={3} className="px-3 py-3.5"><div className="h-4 w-1/2 animate-pulse rounded bg-muted" /></TableCell></TableRow>
              ))}
              {repos.isSuccess && !rows.length && (
                <TableRow><TableCell colSpan={3} className="py-12 text-center text-muted-foreground">{repos.data.length ? "No repository matches your search." : "There are no repositories on this GitHub account yet."}</TableCell></TableRow>
              )}
              {rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id} className={cell.column.id === "id" ? "py-2.5 pl-3" : cell.column.id === "language" ? "max-sm:hidden" : undefined}><table.FlexRender cell={cell} /></TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {table.getPageCount() > 1 && (
        <div className="mt-3 flex items-center justify-end gap-2 text-sm text-muted-foreground">
          <span className="tabular-nums">{pageIndex * 10 + 1}–{Math.min(found, pageIndex * 10 + 10)} of {found}</span>
          <Button variant="outline" size="icon" aria-label="Previous page" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}><ChevronLeft /></Button>
          <Button variant="outline" size="icon" aria-label="Next page" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}><ChevronRight /></Button>
        </div>
      )}
    </section>
  );
}
