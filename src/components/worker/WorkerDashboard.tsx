import React, { useState, useMemo } from 'react';
import {
  HardHat,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FolderKanban,
  Calendar,
  Camera,
  ArrowRight,
  TrendingUp,
  FileText,
  MapPin,
  Sun,
  ShieldCheck,
} from 'lucide-react';
import { Project, Task, WorkUpdate, UserProfile } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { WorkerTaskUpdateModal } from './WorkerTaskUpdateModal';

interface WorkerDashboardProps {
  projects: Project[];
  tasks: Task[];
  workUpdates: WorkUpdate[];
  onSelectProject: (projectId: string) => void;
}

export const WorkerDashboard: React.FC<WorkerDashboardProps> = ({
  projects,
  tasks,
  workUpdates,
  onSelectProject,
}) => {
  const { profile } = useAuth();
  const [selectedTaskForUpdate, setSelectedTaskForUpdate] = useState<Task | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'dueToday' | 'inProgress' | 'completed'>('all');

  const todayStr = new Date().toISOString().split('T')[0];

  // Filter tasks assigned to current worker
  const myAssignedTasks = useMemo(() => {
    if (!profile) return [];
    return tasks.filter((t) => t.assignedWorkerIds?.includes(profile.uid));
  }, [tasks, profile]);

  // Tasks due today
  const myTasksDueToday = useMemo(() => {
    return myAssignedTasks.filter((t) => t.status !== 'completed' && t.dueDate === todayStr);
  }, [myAssignedTasks, todayStr]);

  // Overdue tasks
  const myOverdueTasks = useMemo(() => {
    return myAssignedTasks.filter((t) => t.status !== 'completed' && t.dueDate < todayStr);
  }, [myAssignedTasks, todayStr]);

  // In-progress tasks
  const myInProgressTasks = useMemo(() => {
    return myAssignedTasks.filter((t) => t.status === 'in_progress');
  }, [myAssignedTasks]);

  // Completed tasks
  const myCompletedTasks = useMemo(() => {
    return myAssignedTasks.filter((t) => t.status === 'completed');
  }, [myAssignedTasks]);

  // Projects where this worker has at least 1 task
  const myProjects = useMemo(() => {
    const projectIds = new Set(myAssignedTasks.map((t) => t.projectId));
    return projects.filter((p) => projectIds.has(p.id));
  }, [projects, myAssignedTasks]);

  // Displayed tasks according to filter
  const displayedTasks = useMemo(() => {
    if (filterMode === 'dueToday') return myTasksDueToday;
    if (filterMode === 'inProgress') return myInProgressTasks;
    if (filterMode === 'completed') return myCompletedTasks;
    return myAssignedTasks;
  }, [filterMode, myAssignedTasks, myTasksDueToday, myInProgressTasks, myCompletedTasks]);

  // Worker recent submitted updates
  const myRecentUpdates = useMemo(() => {
    if (!profile) return [];
    return workUpdates.filter((u) => u.workerId === profile.uid).slice(0, 5);
  }, [workUpdates, profile]);

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 p-6 rounded-2xl border border-slate-700/60 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold text-lg">
              <HardHat className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Technician Field Portal
              </span>
              <h1 className="text-2xl font-black text-white">
                {profile?.displayName}
              </h1>
              <p className="text-xs text-slate-300 mt-0.5">
                Specialty: <span className="text-amber-300 font-semibold">{profile?.specialty || 'Solar Field Installation'}</span>
              </p>
            </div>
          </div>

          <div className="text-right sm:border-l sm:border-slate-700 sm:pl-6">
            <div className="text-xs text-slate-400">Active Tasks</div>
            <div className="text-2xl font-black text-white">
              {myInProgressTasks.length + (myAssignedTasks.filter(t => t.status === 'pending').length)}
            </div>
            <div className="text-[11px] text-emerald-400 font-medium">
              {myCompletedTasks.length} Completed
            </div>
          </div>
        </div>
      </div>

      {/* Urgent Alerts: Overdue or Due Today */}
      {myOverdueTasks.length > 0 && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-500 flex-shrink-0 animate-bounce" />
            <div>
              <h4 className="text-xs font-bold text-rose-500">
                Attention: You have {myOverdueTasks.length} overdue task(s)!
              </h4>
              <p className="text-[11px] text-slate-400">
                Please submit your daily progress or mark completion immediately.
              </p>
            </div>
          </div>
          <button
            onClick={() => setFilterMode('dueToday')}
            className="px-3 py-1.5 rounded-lg bg-rose-500 text-white text-xs font-bold"
          >
            Review Overdue
          </button>
        </div>
      )}

      {/* Quick KPI Stat Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <button
          onClick={() => setFilterMode('all')}
          className={`p-4 rounded-xl border text-left transition-all ${
            filterMode === 'all'
              ? 'border-emerald-500 bg-white dark:bg-slate-900 shadow-md ring-2 ring-emerald-500/20'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
          }`}
        >
          <span className="text-xs text-slate-500 block">Total Assigned</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
            {myAssignedTasks.length}
          </span>
          <span className="text-[11px] text-slate-400">All Project Tasks</span>
        </button>

        <button
          onClick={() => setFilterMode('dueToday')}
          className={`p-4 rounded-xl border text-left transition-all ${
            filterMode === 'dueToday'
              ? 'border-amber-500 bg-white dark:bg-slate-900 shadow-md ring-2 ring-amber-500/20'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
          }`}
        >
          <span className="text-xs text-slate-500 block">Due Today</span>
          <span className="text-2xl font-black text-amber-500 mt-1 block">
            {myTasksDueToday.length}
          </span>
          <span className="text-[11px] text-slate-400">Priority for today</span>
        </button>

        <button
          onClick={() => setFilterMode('inProgress')}
          className={`p-4 rounded-xl border text-left transition-all ${
            filterMode === 'inProgress'
              ? 'border-blue-500 bg-white dark:bg-slate-900 shadow-md ring-2 ring-blue-500/20'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
          }`}
        >
          <span className="text-xs text-slate-500 block">Under Process</span>
          <span className="text-2xl font-black text-blue-500 mt-1 block">
            {myInProgressTasks.length}
          </span>
          <span className="text-[11px] text-slate-400">Work in motion</span>
        </button>

        <button
          onClick={() => setFilterMode('completed')}
          className={`p-4 rounded-xl border text-left transition-all ${
            filterMode === 'completed'
              ? 'border-emerald-500 bg-white dark:bg-slate-900 shadow-md ring-2 ring-emerald-500/20'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
          }`}
        >
          <span className="text-xs text-slate-500 block">Completed</span>
          <span className="text-2xl font-black text-emerald-500 mt-1 block">
            {myCompletedTasks.length}
          </span>
          <span className="text-[11px] text-slate-400">Verified Finished</span>
        </button>
      </div>

      {/* Section 1: My Authorized Projects */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FolderKanban className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              My Assigned Installation Sites
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            {myProjects.length} Active Site{myProjects.length !== 1 ? 's' : ''}
          </span>
        </div>

        {myProjects.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            You do not currently have tasks assigned on any projects.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myProjects.map((project) => {
              const myTasksInProj = myAssignedTasks.filter((t) => t.projectId === project.id);
              const doneCount = myTasksInProj.filter((t) => t.status === 'completed').length;
              const inProgCount = myTasksInProj.filter((t) => t.status === 'in_progress').length;
              const pendingCount = myTasksInProj.filter((t) => t.status === 'pending').length;

              return (
                <div
                  key={project.id}
                  onClick={() => onSelectProject(project.id)}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-amber-500/50 transition-all cursor-pointer shadow-sm hover:shadow-md"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                        {project.projectName}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center space-x-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{project.location}</span>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-black text-emerald-500">
                        {project.weightedProgress}%
                      </span>
                      <p className="text-[10px] text-slate-400">Site Progress</p>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 mt-3 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${project.weightedProgress}%` }}
                    />
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      {myTasksInProj.length} of your tasks ({doneCount} done, {inProgCount} active, {pendingCount} pending)
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Due: {project.deadline}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: My Assigned Tasks List */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              My Task Worklist
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Showing: <strong className="capitalize">{filterMode}</strong> ({displayedTasks.length})
          </span>
        </div>

        {displayedTasks.length === 0 ? (
          <div className="text-center py-10">
            <CheckCircle2 className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No tasks in this view</p>
            <p className="text-xs text-slate-400 mt-0.5">Check other tabs or celebrate completing your assigned work!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedTasks.map((task) => {
              const proj = projects.find((p) => p.id === task.projectId);
              const taskUpdates = workUpdates.filter((u) => u.taskId === task.id);
              const latestUpdate = taskUpdates[0];
              const isOverdue = task.status !== 'completed' && task.dueDate < todayStr;
              const isDueToday = task.status !== 'completed' && task.dueDate === todayStr;

              return (
                <div
                  key={task.id}
                  className={`p-4 rounded-xl border transition-all ${
                    task.status === 'completed'
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : isOverdue
                      ? 'border-rose-500/40 bg-rose-500/5'
                      : isDueToday
                      ? 'border-amber-500/40 bg-amber-500/5'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {task.title}
                        </span>
                        <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-500 border border-amber-500/30 px-1.5 py-0.5 rounded">
                          {task.weight}% Weight
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            task.status === 'completed'
                              ? 'bg-emerald-500/20 text-emerald-500'
                              : task.status === 'in_progress'
                              ? 'bg-blue-500/20 text-blue-500'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                          }`}
                        >
                          {task.status.replace('_', ' ')}
                        </span>
                        {task.photoRequired && (
                          <span className="text-[10px] text-blue-500 font-semibold bg-blue-500/10 px-1.5 py-0.5 rounded">
                            📷 Photo Required
                          </span>
                        )}
                        {isDueToday && (
                          <span className="text-[10px] bg-amber-500/20 text-amber-500 font-bold px-2 py-0.5 rounded-full">
                            Due Today
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-500">
                        Project: <strong className="text-slate-700 dark:text-slate-300">{proj?.projectName || 'Solar Project'}</strong> • Location: {proj?.location}
                      </p>

                      {task.instructions && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                          {task.instructions}
                        </p>
                      )}

                      {/* Latest Work Description Log */}
                      {latestUpdate && (
                        <div className="text-[11px] text-slate-500 pt-1">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">Latest Log:</span> "{latestUpdate.workDescription}"
                        </div>
                      )}
                    </div>

                    {/* Action Button: Update Task */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                      <span className="text-xs text-slate-500">Due: {task.dueDate}</span>
                      <button
                        onClick={() => setSelectedTaskForUpdate(task)}
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-amber-500/20 flex items-center space-x-1.5"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Update Progress</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Task Update Modal */}
      {selectedTaskForUpdate && (
        <WorkerTaskUpdateModal
          isOpen={true}
          onClose={() => setSelectedTaskForUpdate(null)}
          task={selectedTaskForUpdate}
          project={projects.find((p) => p.id === selectedTaskForUpdate.projectId)}
          previousUpdates={workUpdates.filter((u) => u.taskId === selectedTaskForUpdate.id)}
        />
      )}
    </div>
  );
};
