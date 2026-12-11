import { useEffect, useState } from 'react';
import { getHealth } from '@/services/api';

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getHealth();
      if (res && res.success) {
        setData(res.data);
      } else {
        setError(res?.error || 'Failed to fetch health status');
      }
    } catch (err) {
      setError(
        err.response?.data?.error || err.message || 'Unable to connect to server'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              TCS Hackathon Starter
            </h1>
            <p className="text-sm text-slate-500">API Health Check</p>
          </div>
          <button
            onClick={fetchHealth}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          >
            Refresh
          </button>
        </div>

        <div className="mt-4">
          {loading && (
            <div className="flex items-center justify-center py-8 text-sm text-slate-500">
              <span className="animate-pulse">Checking API health...</span>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-lg bg-red-50 p-4 border border-red-200 text-sm text-red-700">
              <p className="font-medium">Connection Error</p>
              <p className="mt-1 text-xs">{error}</p>
              <p className="mt-2 text-xs text-red-500">
                Ensure the server is running on the expected port.
              </p>
            </div>
          )}

          {!loading && !error && !data && (
            <div className="py-8 text-center text-sm text-slate-400">
              No health data available.
            </div>
          )}

          {!loading && !error && data && (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm">
                <span className="text-slate-500">Status</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600">
                  <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                  {data.status}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm">
                <span className="text-slate-500">Uptime</span>
                <span className="font-mono text-xs text-slate-700">
                  {data.uptime}s
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm">
                <span className="text-slate-500">Timestamp</span>
                <span className="font-mono text-xs text-slate-700">
                  {new Date(data.timestamp).toLocaleTimeString()}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default App;
