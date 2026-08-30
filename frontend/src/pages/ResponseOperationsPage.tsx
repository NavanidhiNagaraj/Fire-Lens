import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { tasksApi } from '../api/tasks';
import { useAuth } from '../context/AuthContext';
import { ResponseTask } from '../types/task';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingState } from '../components/common/LoadingState';
import { ErrorState } from '../components/common/ErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';
import { formatDate, formatTimeAgo } from '../utils/formatters';
import {
  LifeBuoy,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Truck,
  RefreshCw,
  Search,
  AlertTriangle,
} from 'lucide-react';

export const ResponseOperationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, role, quickLoginDemo } = useAuth();
  const [tasks, setTasks] = useState<ResponseTask[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Accept Task Modal
  const [selectedTask, setSelectedTask] = useState<ResponseTask | null>(null);
  const [acceptNotes, setAcceptNotes] = useState<string>('Rapid response deployment underway with local fire crew.');
  const [isAccepting, setIsAccepting] = useState<boolean>(false);
  const [acceptError, setAcceptError] = useState<string | null>(null);

  const isAuthorized = role === 'ADMIN' || role === 'NGO';

  const fetchTasks = useCallback(async () => {
    if (!isAuthorized) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const res = await tasksApi.getTasks(statusFilter || undefined);
      setTasks(res.tasks);
    } catch (err: any) {
      console.error('Failed to fetch response tasks', err);
      setError('Could not retrieve response tasks from dispatch engine.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, isAuthorized]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleAcceptTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;
    setIsAccepting(true);
    setAcceptError(null);
    try {
      await tasksApi.acceptTask(selectedTask.id, { notes: acceptNotes });
      setSelectedTask(null);
      await fetchTasks();
    } catch (err: any) {
      setAcceptError(err.response?.data?.detail || 'Failed to accept task.');
    } finally {
      setIsAccepting(false);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        t.incident_code.toLowerCase().includes(q) ||
        (t.assigned_org && t.assigned_org.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="text-maroon-800">RESPONSE & DISPATCH OPERATIONS</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Coordinated field deployment tasks, resource dispatching, and responder status logging.
          </p>
        </div>

        <button
          onClick={fetchTasks}
          disabled={!isAuthorized || isLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-maroon-800 transition-colors text-xs font-semibold shadow-xs self-start sm:self-auto disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-maroon-800' : ''}`} />
          <span>Refresh Tasks</span>
        </button>
      </div>

      {/* Role Authorization Notice */}
      {!isAuthorized && (
        <div className="p-5 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 space-y-3">
          <div className="flex items-center gap-2 font-bold text-sm">
            <ShieldAlert className="w-5 h-5 text-amber-700" />
            <span>NGO or Disaster Responder Authorization Required</span>
          </div>
          <p className="text-xs text-amber-800/90 leading-relaxed">
            The Response Operations board is restricted to authenticated NGO and Disaster Response officers. Switch your operator role below to view assigned deployments:
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => quickLoginDemo('NGO')}
              className="px-3.5 py-1.5 rounded-md bg-maroon-800 hover:bg-maroon-900 text-white text-xs font-bold transition-colors shadow-xs"
            >
              Switch to NGO Responder (Demo)
            </button>
            <button
              onClick={() => quickLoginDemo('ADMIN')}
              className="px-3.5 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-semibold transition-colors"
            >
              Switch to Admin
            </button>
          </div>
        </div>
      )}

      {error && <ErrorState message={error} onRetry={fetchTasks} />}

      {isAuthorized && (
        <>
          {/* Filters Bar */}
          <div className="p-3 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter task title, incident..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-maroon-800 text-xs w-64 shadow-xs"
                />
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 text-[11px] font-medium">Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-maroon-800 text-xs cursor-pointer shadow-xs"
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING">Pending Acceptance</option>
                  <option value="ACCEPTED">Accepted / Active</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
            </div>

            <div className="text-xs text-slate-600">
              Assigned Tasks: <strong className="text-slate-900 font-bold">{filteredTasks.length}</strong>
            </div>
          </div>

          {/* Task Grid */}
          {isLoading ? (
            <LoadingState message="Fetching dispatch tasks..." />
          ) : filteredTasks.length === 0 ? (
            <EmptyState
              title="No pending response tasks"
              message="No deployment operations are currently assigned matching this criteria."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTasks.map((task) => {
                const isPending = task.status === 'PENDING';
                const isAccepted = task.status === 'ACCEPTED';

                return (
                  <div
                    key={task.id}
                    className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                        <span className="font-bold text-xs text-maroon-800">
                          Task #{task.id} • {task.incident_code}
                        </span>
                        <StatusBadge status={task.status} />
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 mb-1">
                        {task.title}
                      </h3>

                      <p className="text-xs text-slate-600 font-sans leading-relaxed line-clamp-3 mb-3">
                        {task.description}
                      </p>

                      <div className="space-y-1 text-[11px] text-slate-500 p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <div className="flex justify-between">
                          <span>Assigned Org:</span>
                          <span className="text-slate-900 font-semibold">{task.assigned_org || 'Unassigned'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Priority:</span>
                          <span className={`font-bold ${task.priority === 'URGENT' ? 'text-red-600' : 'text-amber-600'}`}>
                            {task.priority}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Created:</span>
                          <span className="text-slate-700">{formatTimeAgo(task.created_at)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => navigate(`/incidents/${task.incident_code}`)}
                        className="px-2.5 py-1.5 rounded-md bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
                      >
                        View Incident
                      </button>

                      {isPending && (
                        <button
                          onClick={() => setSelectedTask(task)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Accept Task</span>
                        </button>
                      )}

                      {isAccepted && (
                        <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Deployed
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Accept Task Modal */}
      {selectedTask && (
        <Modal
          isOpen={!!selectedTask}
          onClose={() => setSelectedTask(null)}
          title={`Accept Dispatch Task #${selectedTask.id}`}
          subtitle={`Incident ${selectedTask.incident_code} // ${selectedTask.title}`}
          maxWidth="md"
        >
          <form onSubmit={handleAcceptTask} className="space-y-4 text-xs">
            {acceptError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                <span>{acceptError}</span>
              </div>
            )}

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Task Directive:</span>
              <p className="text-xs text-slate-800 font-sans leading-relaxed">
                {selectedTask.description}
              </p>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1 uppercase tracking-wide text-[11px]">
                Responder Deployment Notes:
              </label>
              <textarea
                rows={3}
                value={acceptNotes}
                onChange={(e) => setAcceptNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-800 focus:outline-none focus:border-maroon-800 font-sans shadow-xs"
                required
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedTask(null)}
                className="px-4 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isAccepting}
                className="flex items-center gap-2 px-5 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-all disabled:opacity-50 shadow-sm"
              >
                <Truck className="w-3.5 h-3.5" />
                <span>{isAccepting ? 'Accepting...' : 'Confirm Acceptance'}</span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
