import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  Calendar,
  Filter,
  Download,
  Printer,
  CheckCircle2,
  Clock,
  HardHat,
  FolderKanban,
  Image as ImageIcon,
  Sun,
  AlertTriangle,
} from 'lucide-react';
import { WorkUpdate, Task, Project, UserProfile } from '../../types';

interface DailyReportsViewProps {
  workUpdates: WorkUpdate[];
  tasks: Task[];
  projects: Project[];
  workers: UserProfile[];
}

export const DailyReportsView: React.FC<DailyReportsViewProps> = ({
  workUpdates,
  tasks,
  projects,
  workers,
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const [activePhotoModal, setActivePhotoModal] = useState<string | null>(null);

  // Filter updates for selected date and criteria
  const filteredUpdates = useMemo(() => {
    return workUpdates.filter((update) => {
      // Date filter
      if (update.workDate !== selectedDate && !update.createdAt.startsWith(selectedDate)) {
        return false;
      }
      // Worker filter
      if (selectedWorkerId !== 'all' && update.workerId !== selectedWorkerId) {
        return false;
      }
      // Project filter
      if (selectedProjectId !== 'all' && update.projectId !== selectedProjectId) {
        return false;
      }
      return true;
    });
  }, [workUpdates, selectedDate, selectedWorkerId, selectedProjectId]);

  // Aggregate stats for the selected date
  const completedOnDate = filteredUpdates.filter((u) => u.statusReported === 'completed').length;
  const inProgressOnDate = filteredUpdates.filter((u) => u.statusReported === 'in_progress').length;
  const totalHoursWorked = filteredUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
  const totalPhotosCount = filteredUpdates.reduce(
    (sum, u) => sum + (u.attachmentUrls?.length || 0),
    0
  );

  // Group by Worker
  const groupedByWorker = useMemo(() => {
    const groups: { [workerId: string]: { workerName: string; updates: WorkUpdate[] } } = {};
    for (const update of filteredUpdates) {
      if (!groups[update.workerId]) {
        groups[update.workerId] = {
          workerName: update.workerName,
          updates: [],
        };
      }
      groups[update.workerId].updates.push(update);
    }
    return Object.values(groups);
  }, [filteredUpdates]);

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'Work Date',
      'Worker Name',
      'Project',
      'Task Title',
      'Status Reported',
      'Hours Worked',
      'Work Description',
      'Photos Count',
    ];

    const rows = filteredUpdates.map((u) => {
      const proj = projects.find((p) => p.id === u.projectId);
      return [
        u.workDate,
        `"${u.workerName.replace(/"/g, '""')}"`,
        `"${(proj?.projectName || u.projectName || 'Project').replace(/"/g, '""')}"`,
        `"${(u.taskTitle || 'Task').replace(/"/g, '""')}"`,
        u.statusReported.toUpperCase(),
        u.hoursWorked || 0,
        `"${u.workDescription.replace(/"/g, '""')}"`,
        u.attachmentUrls?.length || 0,
      ];
    });

    const csvString = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Solar_Daily_Work_Report_${selectedDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center space-x-2">
            <span>Daily Work Reports & Inspection Logs</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Audit daily field progress, worker task descriptions, hours logged, and site photo evidence.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-sm"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Print Report</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-emerald-500/20"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Date & Filter Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-wrap items-center gap-3">
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-emerald-500" />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Select Date:</span>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="flex items-center space-x-2">
          <HardHat className="w-4 h-4 text-amber-500" />
          <select
            value={selectedWorkerId}
            onChange={(e) => setSelectedWorkerId(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            <option value="all">All Workers (4 Crew)</option>
            {workers.map((w) => (
              <option key={w.uid} value={w.uid}>
                {w.displayName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <FolderKanban className="w-4 h-4 text-blue-500" />
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.projectName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Date Summary KPI Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 block">Total Reports Logged</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
            {filteredUpdates.length}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 block">Tasks Completed</span>
          <span className="text-2xl font-black text-emerald-500 mt-1 block">
            {completedOnDate}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 block">Under Process</span>
          <span className="text-2xl font-black text-amber-500 mt-1 block">
            {inProgressOnDate}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 block">Hours Logged</span>
          <span className="text-2xl font-black text-blue-500 mt-1 block">
            {Math.round(totalHoursWorked * 10) / 10} <span className="text-xs text-slate-400 font-normal">hrs</span>
          </span>
        </div>
      </div>

      {/* Report Records Grouped By Worker */}
      {filteredUpdates.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <FileSpreadsheet className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="font-bold text-slate-800 dark:text-slate-200 text-base">
            No Reports Submitted on {selectedDate}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
            No worker logs were submitted for this date. You can simulate a worker submitting a task update from the top profile menu to see live reports generated.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByWorker.map((group) => (
            <div
              key={group.workerName}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
            >
              {/* Worker Group Header */}
              <div className="bg-slate-50 dark:bg-slate-800/80 px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 flex items-center justify-center font-bold text-xs">
                    {group.workerName[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      {group.workerName}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {group.updates.length} task report{group.updates.length > 1 ? 's' : ''} submitted
                    </p>
                  </div>
                </div>
              </div>

              {/* Updates List */}
              <div className="p-6 space-y-4">
                {group.updates.map((update) => {
                  const proj = projects.find((p) => p.id === update.projectId);
                  return (
                    <div
                      key={update.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-2.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700/60 pb-2">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-sm text-slate-900 dark:text-white">
                              {update.taskTitle || 'Task'}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                update.statusReported === 'completed'
                                  ? 'bg-emerald-500/20 text-emerald-500'
                                  : 'bg-amber-500/20 text-amber-500'
                              }`}
                            >
                              {update.statusReported.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Project: <strong className="text-slate-700 dark:text-slate-300">{proj?.projectName || update.projectName || 'Site Installation'}</strong>
                          </p>
                        </div>

                        <div className="text-xs text-slate-500 flex items-center space-x-3">
                          {update.hoursWorked && (
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              ⏱ {update.hoursWorked} hours logged
                            </span>
                          )}
                          <span>
                            {new Date(update.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>

                      {/* Work Description */}
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-mono bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                        "{update.workDescription}"
                      </p>

                      {/* Attached Photos */}
                      {update.attachmentUrls && update.attachmentUrls.length > 0 && (
                        <div>
                          <span className="text-xs font-semibold text-slate-500 block mb-1">
                            Site Inspection Photos:
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {update.attachmentUrls.map((url, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => setActivePhotoModal(url)}
                                className="w-16 h-16 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 hover:opacity-90 transition-opacity"
                              >
                                <img src={url} alt="Field Photo" className="w-full h-full object-cover" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Photo Modal */}
      {activePhotoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          onClick={() => setActivePhotoModal(null)}
        >
          <div className="relative max-w-2xl max-h-[90vh] bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 p-2">
            <img src={activePhotoModal} alt="Solar Inspection" className="w-full h-auto max-h-[80vh] object-contain rounded-xl" />
            <div className="text-center p-2 text-xs text-slate-400">Click anywhere to close</div>
          </div>
        </div>
      )}
    </div>
  );
};
