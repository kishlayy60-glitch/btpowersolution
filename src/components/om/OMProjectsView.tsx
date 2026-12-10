import React, { useState, useMemo } from 'react';
import {
  Wrench,
  Calendar,
  CheckCircle2,
  Clock,
  PlusCircle,
  FileSpreadsheet,
  Download,
  AlertTriangle,
  HardHat,
  Zap,
  MapPin,
  Building,
  CheckSquare,
  Trash2,
} from 'lucide-react';
import { OMProject, OMActivityRecord, UserProfile } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { deleteOMProject, deleteOMActivity } from '../../services/omService';

interface OMProjectsViewProps {
  omProjects: OMProject[];
  omActivities: OMActivityRecord[];
  workers: UserProfile[];
  openCreateOMModal: () => void;
  openLogActivityModal: () => void;
}

export const OMProjectsView: React.FC<OMProjectsViewProps> = ({
  omProjects,
  omActivities,
  workers,
  openCreateOMModal,
  openLogActivityModal,
}) => {
  const { isBoss, isWorker, profile } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<'contracts' | 'activities'>('contracts');
  const [selectedSiteFilter, setSelectedSiteFilter] = useState<string>('all');
  const [selectedWorkerFilter, setSelectedWorkerFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDeleteContract = async (project: OMProject) => {
    if (!window.confirm(`Are you sure you want to delete the AMC Contract for "${project.siteName}"? This action cannot be undone.`)) {
      return;
    }
    setDeletingId(project.id);
    try {
      await deleteOMProject(project.id);
    } catch (err) {
      console.error('Failed to delete contract:', err);
      alert('Failed to delete AMC contract. Please retry.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteActivity = async (activity: OMActivityRecord) => {
    if (!window.confirm(`Are you sure you want to delete this activity log for "${activity.siteName}" on ${activity.activityDate}?`)) {
      return;
    }
    try {
      await deleteOMActivity(activity.id);
    } catch (err) {
      console.error('Failed to delete activity:', err);
      alert('Failed to delete activity log.');
    }
  };

  // Total Annual Maintenance Cost (AMC Cost in ₹)
  const totalAMCCost = useMemo(() => {
    return omProjects.reduce((sum, p) => sum + (p.annualCost || 0), 0);
  }, [omProjects]);

  const totalCapacity = useMemo(() => {
    return omProjects.reduce((sum, p) => sum + (p.capacityKw || 0), 0);
  }, [omProjects]);

  // Filter site activities:
  // "usme work ko date aur kon se site pe worker activities Isme sab worker ko konse task diye the aur unhone kitne kiye"
  const filteredActivities = useMemo(() => {
    return omActivities.filter((act) => {
      if (isWorker && profile && act.workerId !== profile.uid) {
        return false;
      }
      if (selectedSiteFilter !== 'all' && act.omProjectId !== selectedSiteFilter) {
        return false;
      }
      if (isBoss && selectedWorkerFilter !== 'all' && act.workerId !== selectedWorkerFilter) {
        return false;
      }
      if (dateFilter && act.activityDate !== dateFilter) {
        return false;
      }
      return true;
    });
  }, [omActivities, isWorker, isBoss, profile, selectedSiteFilter, selectedWorkerFilter, dateFilter]);

  // Export O&M Site Activity Report as CSV
  const handleExportCSV = () => {
    const headers = [
      'Date',
      'Site Name (Kon Se Site Pe)',
      'Worker Name',
      'Activity Category',
      'Tasks Given (Konse Task Diye The)',
      'Tasks Completed (Kitne Kiye)',
      'Work Summary',
      'Hours Spent',
      'Status',
    ];

    const rows = filteredActivities.map((act) => [
      act.activityDate,
      `"${act.siteName.replace(/"/g, '""')}"`,
      `"${act.workerName.replace(/"/g, '""')}"`,
      act.activityType,
      `"${(act.tasksAssigned || []).join('; ').replace(/"/g, '""')}"`,
      `"${(act.tasksCompleted || []).join('; ').replace(/"/g, '""')}"`,
      `"${act.workSummary.replace(/"/g, '""')}"`,
      act.hoursSpent || 0,
      act.status.toUpperCase(),
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `BTpowersolution_OM_AMC_Report_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-6 rounded-2xl border border-slate-700/60 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Solar Operations & Maintenance (O&M)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              O&M Projects (Annual Maintenance Contract — AMC)
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
              Track annual maintenance costs (AMC), periodic site inspection visits, preventive cleaning schedules, and date-wise worker activity execution.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={openLogActivityModal}
              className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-md"
            >
              <CheckSquare className="w-4 h-4" />
              <span>+ Log Site Activity</span>
            </button>
            {isBoss && (
              <button
                onClick={openCreateOMModal}
                className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-emerald-500/20"
              >
                <PlusCircle className="w-4 h-4" />
                <span>+ New AMC Contract</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Ribbon for O&M AMC */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Total Annual Maintenance Cost */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 block">Total AMC Cost (Annual)</span>
          <span className="text-2xl font-black text-emerald-500 mt-1 block">
            ₹{totalAMCCost.toLocaleString('en-IN')}
          </span>
          <span className="text-[11px] text-slate-400">Annual Maintenance Revenue</span>
        </div>

        {/* Total O&M Capacity */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 block">Capacity Under AMC</span>
          <span className="text-2xl font-black text-amber-500 mt-1 block">
            {totalCapacity} <span className="text-sm font-semibold text-slate-400">kW</span>
          </span>
          <span className="text-[11px] text-slate-400">{omProjects.length} Managed Plants</span>
        </div>

        {/* Site Activities Logged */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 block">Site Activities Logged</span>
          <span className="text-2xl font-black text-blue-500 mt-1 block">
            {omActivities.length}
          </span>
          <span className="text-[11px] text-slate-400">Field Visits & Services</span>
        </div>

        {/* Active AMC Contracts */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 block">Active AMC Contracts</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
            {omProjects.filter((p) => p.status === 'active').length}
          </span>
          <span className="text-[11px] text-emerald-500 font-semibold">100% Up-time Target</span>
        </div>
      </div>

      {/* View Switcher: AMC Contracts vs Site Worker Activities */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveSubTab('contracts')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeSubTab === 'contracts'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            AMC Contracts & Costs ({omProjects.length})
          </button>
          <button
            onClick={() => setActiveSubTab('activities')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeSubTab === 'activities'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Site Worker Activities ({omActivities.length})
          </button>
        </div>

        {activeSubTab === 'activities' && (
          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            <Download className="w-3.5 h-3.5 text-emerald-500" />
            <span>Export CSV</span>
          </button>
        )}
      </div>

      {/* SubTab 1: AMC Contracts List */}
      {activeSubTab === 'contracts' && (
        <>
          {omProjects.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
              <Wrench className="w-12 h-12 text-slate-400 mx-auto mb-3 opacity-40" />
              <h3 className="font-bold text-slate-800 dark:text-slate-200 text-base">
                No AMC Contracts Found
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                No Annual Maintenance Contracts (AMC) have been registered yet. Click "+ New AMC Contract" above to create a new contract.
              </p>
              {isBoss && (
                <button
                  onClick={openCreateOMModal}
                  className="mt-4 inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all shadow-md"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>+ Create AMC Contract</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {omProjects.map((project) => (
                <div
                  key={project.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:border-emerald-500/50 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            project.status === 'active'
                              ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                              : project.status === 'renewal_due'
                              ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30 animate-pulse'
                              : 'bg-rose-500/20 text-rose-500'
                          }`}
                        >
                          {project.status.replace('_', ' ')}
                        </span>
                        <span className="text-xs font-bold text-slate-400 capitalize">
                          {project.visitFrequency.replace('_', ' ')}
                        </span>
                      </div>

                      {/* Delete AMC Contract Option */}
                      {isBoss && (
                        <button
                          onClick={() => handleDeleteContract(project)}
                          disabled={deletingId === project.id}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                          title="Delete AMC Contract"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <h3 className="font-bold text-base text-slate-900 dark:text-white mt-2">
                      {project.siteName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Client: <strong className="text-slate-700 dark:text-slate-300">{project.clientName}</strong>
                    </p>

                    <p className="text-xs text-slate-500 flex items-center space-x-1 mt-2">
                      <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{project.location}</span>
                    </p>

                    {/* Annual Maintenance Cost Box */}
                    <div className="mt-4 p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block">
                          Annual Maintenance Cost (AMC)
                        </span>
                        <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                          ₹{project.annualCost.toLocaleString('en-IN')} <span className="text-xs font-normal text-slate-500">/ yr</span>
                        </span>
                      </div>
                      <span className="text-xs font-bold px-2 py-1 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-xs">
                        ⚡ {project.capacityKw} kW
                      </span>
                    </div>

                    {/* Visits Progress */}
                    <div className="mt-3 text-xs text-slate-500 space-y-1">
                      <div className="flex justify-between">
                        <span>Visits Scheduled:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {project.completedVisits} / {project.totalVisitsPerYear} Completed
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-emerald-500 h-1.5 rounded-full"
                          style={{
                            width: `${Math.min(100, (project.completedVisits / project.totalVisitsPerYear) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Footer info */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 space-y-1">
                    <div className="flex justify-between">
                      <span>Assigned Crew:</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {project.assignedWorkerNames?.join(', ') || 'Technicians'}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Contract Valid:</span>
                      <span>{project.startDate} to {project.endDate}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* SubTab 2: Date & Site-Wise Worker Activities (kon se site pe worker activities & konse task diye the aur kitne kiye) */}
      {activeSubTab === 'activities' && (
        <div className="space-y-4">
          {/* Filters for Activities */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Date:</span>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
              />
              {dateFilter && (
                <button
                  onClick={() => setDateFilter('')}
                  className="text-xs text-rose-500 hover:underline"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <Building className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Site:</span>
              <select
                value={selectedSiteFilter}
                onChange={(e) => setSelectedSiteFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
              >
                <option value="all">All O&M Sites</option>
                {omProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.siteName}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <HardHat className="w-4 h-4 text-blue-500" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Worker:</span>
              <select
                value={selectedWorkerFilter}
                onChange={(e) => setSelectedWorkerFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
              >
                <option value="all">All Workers (4 Crew)</option>
                {workers.map((w) => (
                  <option key={w.uid} value={w.uid}>
                    {w.displayName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Activities List Cards */}
          {filteredActivities.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
              <Wrench className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-50" />
              <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm">
                No O&M Activities Match Filter
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Log a site visit using the "+ Log Site Activity" button above.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredActivities.map((act) => {
                const assignedList = act.tasksAssigned || [];
                const completedList = act.tasksCompleted || [];

                return (
                  <div
                    key={act.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3"
                  >
                    {/* Header: Date, Site Name, Worker Name */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wide bg-emerald-500/10 px-2 py-0.5 rounded">
                            {act.activityType.replace(/_/g, ' ')}
                          </span>
                          <span className="text-xs text-slate-400">•</span>
                          <span className="text-xs font-bold text-slate-500 flex items-center space-x-1">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Date: {act.activityDate}</span>
                          </span>
                        </div>
                        <h3 className="font-extrabold text-base text-slate-900 dark:text-white mt-1">
                          Site: {act.siteName}
                        </h3>
                      </div>

                      <div className="flex items-center space-x-3 text-xs">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold border border-amber-500/20">
                          Worker: {act.workerName}
                        </span>
                        {act.hoursSpent && (
                          <span className="text-slate-500 font-medium">
                            ⏱ {act.hoursSpent} Hours Logged
                          </span>
                        )}
                        {isBoss && (
                          <button
                            onClick={() => handleDeleteActivity(act)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                            title="Delete Activity Log"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* "Sab worker ko konse task diye the aur unhone kitne kiye" Display */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 text-xs">
                      <div>
                        <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5 mb-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-500" />
                          <span>Tasks Assigned (Konse Task Diye The):</span>
                        </span>
                        <ul className="space-y-1 text-slate-600 dark:text-slate-400 pl-4 list-disc">
                          {assignedList.map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1.5 mb-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Tasks Completed (Kitne Kiye):</span>
                        </span>
                        <ul className="space-y-1 text-slate-700 dark:text-slate-300 pl-4 list-disc">
                          {completedList.map((t, i) => (
                            <li key={i} className="font-medium text-emerald-700 dark:text-emerald-300">
                              {t} ✓
                            </li>
                          ))}
                          {completedList.length === 0 && (
                            <li className="text-slate-400 italic">No tasks completed yet</li>
                          )}
                        </ul>
                      </div>
                    </div>

                    {/* Work Summary */}
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                      <span className="font-bold text-slate-900 dark:text-white">Summary: </span>
                      "{act.workSummary}"
                    </p>

                    {/* Issues Observed & Action Taken */}
                    {(act.issuesObserved || act.actionTaken) && (
                      <div className="text-xs p-3 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 text-amber-900 dark:text-amber-300 space-y-1">
                        {act.issuesObserved && (
                          <div>
                            <strong>Issue Found: </strong> {act.issuesObserved}
                          </div>
                        )}
                        {act.actionTaken && (
                          <div>
                            <strong>Action Taken: </strong> {act.actionTaken}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
