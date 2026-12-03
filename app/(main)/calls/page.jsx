'use client';

import { useEffect, useState } from 'react';
import AppHeader from '#/components/AppHeader';
import StatCard from '#/components/StatCard';
import TabBar from '#/components/TabBar';
import CallsTable from '#/components/CallsTable';
import CallDetailsDrawer from '#/components/CallDetailsDrawer';
import useGetCalls, { PAGE_SIZE } from '#/hooks/useGetCalls';
import useCallCounts from '#/hooks/useCallCounts';
import { downloadCallsCsv } from '#/lib/exportCsv';
import { getCallsForExport } from '#/lib/calls';

export default function CallsPage() {
  const [tab, setTab] = useState('completed');
  const [selectedId, setSelectedId] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data: calls, isLoading, error, count } = useGetCalls({ status: tab, page, search: debouncedSearch });
  const counts = useCallCounts();
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  const handleChangeTab = (nextTab) => {
    setTab(nextTab);
    setSelectedId(null);
    setPage(1);
    setSearch('');
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const rows = await getCallsForExport({ status: tab, ...(debouncedSearch && { q: debouncedSearch }) });
      downloadCallsCsv(rows, `${tab}-calls.csv`);
    } catch (err) {
      window.alert(err.message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <AppHeader />

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-6 py-6">
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Calls" value={counts.total} accent="blue" loading={counts.isLoading} />
          <StatCard label="Completed" value={counts.completed} accent="cyan" loading={counts.isLoading} />
          <StatCard label="Active Now" value={counts.active} accent="orange" loading={counts.isLoading} />
          <StatCard label="Not Connected" value={counts.declined} accent="slate" loading={counts.isLoading} />
        </div>

        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <TabBar
              active={tab}
              onChange={handleChangeTab}
              counts={{ completed: counts.completed, active: counts.active, declined: counts.declined }}
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, company, email or phone…"
                className="w-56 rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
              <button
                type="button"
                onClick={handleExport}
                disabled={exporting || !count}
                className="whitespace-nowrap rounded-md bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {exporting ? 'Exporting…' : 'Export CSV'}
              </button>
            </div>
          </div>

          {error && <p className="px-5 py-4 text-sm text-red-600">{error.message}</p>}

          <CallsTable calls={calls} selectedId={selectedId} onSelect={setSelectedId} loading={isLoading} />

          {count > 0 && (
            <div className="flex items-center justify-between border-t border-gray-200 px-5 py-3 text-sm text-grey">
              <span>
                Page {page} of {totalPages} · {count} total
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="rounded-md border border-gray-200 px-3 py-1.5 font-medium hover:bg-gray-50 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="rounded-md border border-gray-200 px-3 py-1.5 font-medium hover:bg-gray-50 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {selectedId && <CallDetailsDrawer callId={selectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
