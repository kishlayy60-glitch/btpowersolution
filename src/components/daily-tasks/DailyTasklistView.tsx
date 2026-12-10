import React, { useState, useMemo } from 'react';
import {
  CheckSquare,
  Clock,
  CheckCircle2,
  AlertTriangle,
  HardHat,
  Filter,
  PlusCircle,
  Calendar,
  Layers,
  ChevronRight,
  TrendingUp,
  MapPin,
  Camera,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Task, Project, UserProfile, WorkUpdate } from '../../types';
import { WorkerTaskUpdateModal } from '../worker/WorkerTaskUpdateModal';
import { useAuth } from '../../context/AuthContext';

interface DailyTasklistViewProps {
  tasks: Task[];
  projects: Project[];
  workers: UserProfile[];
  workUpdates: WorkUpdate[];
  onSelectProject: (projectId: string) => void;
  openCreateTaskModal?: () => void;
}

export const DailyTasklistView: React.FC<DailyTasklistViewProps> = ({
  tasks,
  projects,
  workers,
  workUpdates,
  onSelectProject,
}) => {
  const { profile, isBoss, isWorker } = useAuth();
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedTaskForUpdate, setSelectedTaskForUpdate] = useState<Task | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  // Base tasks for current user:
  // If Worker: STRICT ISOLATION -> ONLY tasks assigned to this worker.
  // If Boss: All company tasks.
  const authorizedTasks = useMemo(() => {
    if (isWorker && profile) {
      return tasks.filter((t) => t.assignedWorkerIds?.includes(profile.uid));
    }
    return tasks;
  }, [tasks, isWorker, profile]);

  // Worker-wise assigned vs completed breakdown (Only for Admin):
  // "Isme sab worker ko konse task diye the aur unhone kitne kiye"
  const workerTaskBreakdown = useMemo(() => {
    return workers.map((worker) => {
      const assigned = tasks.filter((t) => t.assignedWorkerIds?.includes(worker.uid));
      const completed = assigned.filter((t) => t.status === 'completed');
      const inProgress = assigned.filter((t) => t.status === 'in_progress');
      const pending = assigned.filter((t) => t.status === 'pending');
      const dueToday = assigned.filter((t) => t.dueDate === todayStr && t.status !== 'completed');

      return {
        worker,
        assignedCount: assigned.length,
        completedCount: completed.length,
        inProgressCount: inProgress.length,
        pendingCount: pending.length,
        dueTodayCount: dueToday.length,
        completionRate: assigned.length > 0 ? Math.round((completed.length / assigned.length) * 100) : 0,
      };
    });
  }, [workers, tasks, todayStr]);

  // Filtered tasks based on status and worker filter
  const filteredTasks = useMemo(() => {
    return authorizedTasks.filter((task) => {
      if (isBoss && selectedWorkerId !== 'all' && !task.assignedWorkerIds?.includes(selectedWorkerId)) {
        return false;
      }
      if (selectedStatus === 'due_today') {
        return task.status !== 'completed' && task.dueDate === todayStr;
      }
      if (selectedStatus === 'overdue') {
        return task.status !== 'completed' && task.dueDate < todayStr;
      }
      if (selectedStatus !== 'all' && task.status !== selectedStatus) {
        return false;
      }
      return true;
    });
  }, [authorizedTasks, isBoss, selectedWorkerId, selectedStatus, todayStr]);

  const totalTasksCount = authorizedTasks.length;
  const completedTasksCount = authorizedTasks.filter((t) => t.status === 'completed').length;
  const inProgressCount = authorizedTasks.filter((t) => t.status === 'in_progress').length;
  const dueTodayCount = authorizedTasks.filter((t) => t.dueDate === todayStr && t.status !== 'completed').length;
  const overdueCount = authorizedTasks.filter((t) => t.dueDate < todayStr && t.status !== 'completed').length;

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-6 rounded-2xl border border-slate-700/60 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>BTpowersolution Field Operations</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {isWorker ? `My Daily Tasks — ${profile?.displayName}` : 'Daily Field Tasklist & Crew Monitoring'}
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
              {isWorker
                ? 'Your assigned solar installation tasks, site checklists, and daily progress reporting.'
                : 'Real-time task tracking across your installation technicians. Monitor tasks assigned vs completed and daily progress.'}
            </p>
          </div>

          <div className="flex items-center space-x-2 text-right">
            <div className="bg-slate-800/80 border border-slate-700 px-4 py-2.5 rounded-xl">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Today's Focus</span>
              <span className="text-xl font-black text-amber-400">{dueTodayCount} Due Today</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 block">
            {isWorker ? 'My Assigned Tasks' : 'Total Field Tasks'}
          </span>
          <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
            {totalTasksCount}
          </span>
          <span className="text-[11px] text-slate-400">
            {isWorker ? 'Assigned directly to you' : 'Across installation sites'}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 block">Completed</span>
          <span className="text-2xl font-black text-emerald-500 mt-1 block">
            {completedTasksCount}
          </span>
          <span className="text-[11px] text-emerald-600 font-semibold">
            {totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0}% done
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 block">In Progress</span>
          <span className="text-2xl font-black text-amber-500 mt-1 block">
            {inProgressCount}
          </span>
          <span className="text-[11px] text-slate-400">Active on field</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 block">Overdue</span>
          <span className={`text-2xl font-black mt-1 block ${overdueCount > 0 ? 'text-rose-500' : 'text-slate-400'}`}>
            {overdueCount}
          </span>
          <span className="text-[11px] text-slate-400">
            {overdueCount > 0 ? 'Requires attention' : 'On schedule'}
          </span>
        </div>
      </div>

      {/* ADMIN ONLY: "Kon se worker ko konse task diye the aur unhone kitne kiye" Breakdown Cards */}
      {isBoss && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <HardHat className="w-5 h-5 text-amber-500" />
                <span>Worker Tasks Summary: Assigned vs Completed</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Breakdown of how many tasks were assigned to each worker and how many have been completed.
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-500">{workers.length} Registered Technicians</span>
          </div>

          {workers.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-2">
              No workers registered yet. Go to Crew & Workers tab to add workers and assign tasks.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
              {workerTaskBreakdown.map((item) => (
                <div
                  key={item.worker.uid}
                  onClick={() => setSelectedWorkerId(selectedWorkerId === item.worker.uid ? 'all' : item.worker.uid)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    selectedWorkerId === item.worker.uid
                      ? 'border-emerald-500 bg-emerald-500/10 shadow-md ring-2 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 flex items-center justify-center font-bold text-sm">
                      {item.worker.displayName[0] || 'W'}
                    </div>
                    <div className="truncate">
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white truncate">
                        {item.worker.displayName}
                      </h4>
                      <p className="text-[10px] text-slate-400 truncate">{item.worker.specialty}</p>
                    </div>
                  </div>

                  {/* Assigned vs Completed Stats */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-700/60 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Tasks Given (Diye The):</span>
                      <span className="font-bold text-slate-900 dark:text-white">{item.assignedCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Completed (Kitne Kiye):</span>
                      <span className="font-bold text-emerald-500">{item.completedCount} Done</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">In Progress:</span>
                      <span className="font-bold text-amber-500">{item.inProgressCount}</span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-3 w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-1.5 rounded-full"
                      style={{ width: `${item.completionRate}%` }}
                    />
                  </div>
                  <div className="mt-1 text-right text-[10px] text-slate-400 font-semibold">
                    {item.completionRate}% Done
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Task Filters Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 flex items-center space-x-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </span>

          <button
            onClick={() => setSelectedStatus('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedStatus === 'all'
                ? 'bg-emerald-500 text-slate-950 font-bold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-white'
            }`}
          >
            All Tasks ({authorizedTasks.length})
          </button>

          <button
            onClick={() => setSelectedStatus('due_today')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedStatus === 'due_today'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-white'
            }`}
          >
            Due Today ({dueTodayCount})
          </button>

          <button
            onClick={() => setSelectedStatus('in_progress')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedStatus === 'in_progress'
                ? 'bg-blue-500 text-white font-bold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-white'
            }`}
          >
            In Progress ({inProgressCount})
          </button>

          <button
            onClick={() => setSelectedStatus('completed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedStatus === 'completed'
                ? 'bg-emerald-600 text-white font-bold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-white'
            }`}
          >
            Completed ({completedTasksCount})
          </button>
        </div>

        {/* Worker filter dropdown: ONLY FOR ADMIN */}
        {isBoss && workers.length > 0 && (
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400">Worker:</span>
            <select
              value={selectedWorkerId}
              onChange={(e) => setSelectedWorkerId(e.target.value)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 outline-none"
            >
              <option value="all">All Workers ({workers.length})</option>
              {workers.map((w) => (
                <option key={w.uid} value={w.uid}>
                  {w.displayName}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400">
            <CheckSquare className="w-10 h-10 mx-auto text-slate-500 mb-2" />
            <p className="text-sm font-semibold">No tasks found for the selected filter.</p>
            {isWorker && (
              <p className="text-xs text-slate-500 mt-1">
                You have no pending tasks assigned at this moment. Contact Admin if you expect a new assignment.
              </p>
            )}
          </div>
        ) : (
          filteredTasks.map((task) => {
            const project = projects.find((p) => p.id === task.projectId);
            const isCompleted = task.status === 'completed';
            const isInProgress = task.status === 'in_progress';
            const isDueToday = task.dueDate === todayStr;

            return (
              <div
                key={task.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                        isCompleted
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : isInProgress
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                      }`}
                    >
                      {task.status.replace('_', ' ')}
                    </span>

                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      Weight: {task.weight}%
                    </span>

                    {isDueToday && !isCompleted && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center space-x-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Due Today</span>
                      </span>
                    )}

                    {project && (
                      <span
                        onClick={() => onSelectProject(project.id)}
                        className="text-[11px] font-medium text-emerald-500 hover:underline cursor-pointer flex items-center space-x-1"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>{project.projectName}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {task.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {task.instructions}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Due: {task.dueDate}</span>
                    </span>

                    {/* Assigned Workers badges */}
                    <div className="flex items-center space-x-1">
                      <HardHat className="w-3.5 h-3.5 text-amber-400" />
                      <span>Assigned to:</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {task.assignedWorkerNames?.join(', ') || 'Technician'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Action: Update daily progress */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 dark:border-slate-800">
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block">Progress</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {isCompleted ? '100%' : `${task.partialProgress || 0}%`}
                    </span>
                  </div>

                  <button
                    onClick={() => setSelectedTaskForUpdate(task)}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center space-x-1.5 transition-all shadow-md shadow-emerald-500/20"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Report Daily Update</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Task Update Modal */}
      {selectedTaskForUpdate && (
        <WorkerTaskUpdateModal
          task={selectedTaskForUpdate}
          project={projects.find((p) => p.id === selectedTaskForUpdate.projectId)}
          previousUpdates={workUpdates.filter((u) => u.taskId === selectedTaskForUpdate.id)}
          isOpen={!!selectedTaskForUpdate}
          onClose={() => setSelectedTaskForUpdate(null)}
        />
      )}
    </div>
  );
};
