import React, { useMemo } from 'react';
import {
  Sun,
  Zap,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FolderKanban,
  Users,
  TrendingUp,
  Calendar,
  ArrowUpRight,
  HardHat,
  ChevronRight,
  PlusCircle,
  FileSpreadsheet,
  Activity,
  Layers,
} from 'lucide-react';
import { Project, Task, UserProfile, ActivityLog, WorkUpdate } from '../../types';

interface BossDashboardProps {
  projects: Project[];
  tasks: Task[];
  workers: UserProfile[];
  activityLogs: ActivityLog[];
  workUpdates: WorkUpdate[];
  onSelectProject: (projectId: string) => void;
  openCreateProject: () => void;
  onNavigateTab: (tab: string) => void;
}

export const BossDashboard: React.FC<BossDashboardProps> = ({
  projects,
  tasks,
  workers,
  activityLogs,
  workUpdates,
  onSelectProject,
  openCreateProject,
  onNavigateTab,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Metric Computations
  const totalProjects = projects.length;
  const activeProjects = projects.filter((p) => p.status === 'in_progress' || p.status === 'planning');
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter((t) => t.status === 'completed').length;
  const inProgressTasksCount = tasks.filter((t) => t.status === 'in_progress').length;
  const pendingTasksCount = tasks.filter((t) => t.status === 'pending').length;

  const overdueTasks = useMemo(() => {
    return tasks.filter((t) => t.status !== 'completed' && t.dueDate < todayStr);
  }, [tasks, todayStr]);

  const tasksDueToday = useMemo(() => {
    return tasks.filter((t) => t.status !== 'completed' && t.dueDate === todayStr);
  }, [tasks, todayStr]);

  // Overall Weighted Progress across active projects
  const overallWeightedProgress = useMemo(() => {
    if (projects.length === 0) return 0;
    const sum = projects.reduce((acc, p) => acc + (p.weightedProgress || 0), 0);
    return Math.round((sum / projects.length) * 10) / 10;
  }, [projects]);

  // Total solar capacity under management
  const totalCapacityKw = useMemo(() => {
    return projects.reduce((acc, p) => acc + (p.capacityKw || 0), 0);
  }, [projects]);

  // Worker task assignment summaries
  const workerStats = useMemo(() => {
    return workers.map((worker) => {
      const assigned = tasks.filter((t) => t.assignedWorkerIds?.includes(worker.uid));
      const completed = assigned.filter((t) => t.status === 'completed').length;
      const inProgress = assigned.filter((t) => t.status === 'in_progress').length;
      const pending = assigned.filter((t) => t.status === 'pending').length;
      const workerUpdates = workUpdates.filter((u) => u.workerId === worker.uid);
      const totalHours = workerUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);

      return {
        worker,
        totalAssigned: assigned.length,
        completed,
        inProgress,
        pending,
        totalHours: Math.round(totalHours * 10) / 10,
        updatesCount: workerUpdates.length,
      };
    });
  }, [workers, tasks, workUpdates]);

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Top Banner & Quick Actions */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-6 rounded-2xl border border-slate-700/60 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Real-Time Cloud Synchronization</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Solar Installation Operations Control
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Track project milestones, 4-worker crew assignments, percentage task completion weights, and daily field inspection logs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigateTab('reports')}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold border border-slate-600 transition-colors shadow-sm"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Daily Work Reports</span>
            </button>
            <button
              onClick={openCreateProject}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold shadow-lg shadow-emerald-500/20 transition-all transform hover:-translate-y-0.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Create Project</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main KPI Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Overall Progress */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Avg. Project Progress
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {overallWeightedProgress}%
            </span>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              Weighted Avg
            </span>
          </div>
          <div className="mt-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-2 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${overallWeightedProgress}%` }}
            />
          </div>
        </div>

        {/* Total Capacity kW */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total PV Capacity
            </span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <Zap className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {totalCapacityKw} <span className="text-lg font-bold text-slate-500">kW</span>
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Across {totalProjects} registered installation site{totalProjects !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Task Completion Counts */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Tasks Completed
            </span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {completedTasksCount}
            </span>
            <span className="text-xs text-slate-500">/ {totalTasksCount} total</span>
          </div>
          <div className="mt-2 flex items-center space-x-3 text-xs">
            <span className="text-amber-500 font-medium">{inProgressTasksCount} In-Process</span>
            <span className="text-slate-400 font-medium">{pendingTasksCount} Pending</span>
          </div>
        </div>

        {/* Tasks Due Today & Overdue */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Due Today & Alerts
            </span>
            <div className={`p-2 rounded-xl ${overdueTasks.length > 0 ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {tasksDueToday.length}
            </span>
            <span className="text-xs text-amber-500 font-semibold">Due Today</span>
          </div>
          <p className="mt-2 text-xs font-medium">
            {overdueTasks.length > 0 ? (
              <span className="text-rose-500 font-bold">{overdueTasks.length} task(s) overdue!</span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">Zero overdue tasks</span>
            )}
          </p>
        </div>
      </div>

      {/* Main Grid: Projects Status + 4 Workers Crew Board */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Project-Wise Progress */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <FolderKanban className="w-5 h-5 text-emerald-500" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Project Installation Progress
                </h2>
              </div>
              <button
                onClick={() => onNavigateTab('projects')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center space-x-1"
              >
                <span>View All Projects</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {projects.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <Sun className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-600 dark:text-slate-300 font-semibold">No Solar Projects Yet</p>
                <p className="text-xs text-slate-400 mt-1">Create your first solar installation project to begin.</p>
                <button
                  onClick={openCreateProject}
                  className="mt-4 px-4 py-2 bg-emerald-500 text-slate-950 rounded-lg text-xs font-bold"
                >
                  + Add Project
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {projects.map((proj) => {
                  const projTasks = tasks.filter((t) => t.projectId === proj.id);
                  const completed = projTasks.filter((t) => t.status === 'completed').length;
                  const inProg = projTasks.filter((t) => t.status === 'in_progress').length;

                  return (
                    <div
                      key={proj.id}
                      onClick={() => onSelectProject(proj.id)}
                      className="group p-5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 transition-all cursor-pointer shadow-sm hover:shadow-md"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center space-x-2">
                            <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-emerald-500 transition-colors">
                              {proj.projectName}
                            </h3>
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                proj.status === 'completed'
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  : proj.status === 'in_progress'
                                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                  : 'bg-slate-500/20 text-slate-400'
                              }`}
                            >
                              {proj.status.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Client: <span className="text-slate-700 dark:text-slate-300 font-medium">{proj.clientName}</span> • Location: {proj.location}
                          </p>
                        </div>

                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <span className="text-lg font-black text-slate-900 dark:text-white">
                              {proj.weightedProgress}%
                            </span>
                            <p className="text-[10px] text-slate-400">Weighted Progress</p>
                          </div>
                          <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-emerald-400 transition-colors" />
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-3 w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                        <div
                          className="h-2.5 rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
                          style={{ width: `${proj.weightedProgress}%` }}
                        />
                      </div>

                      {/* Footer Info */}
                      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
                        <div className="flex items-center space-x-3">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            ⚡ {proj.capacityKw} kW System
                          </span>
                          <span>•</span>
                          <span>{projTasks.length} Tasks ({completed} Completed, {inProg} In-Process)</span>
                        </div>
                        <div className="flex items-center space-x-1.5 text-slate-600 dark:text-slate-400">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>Deadline: {proj.deadline}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tasks Due Today / Immediate Attention */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-amber-500" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Field Tasks Due Today
                </h2>
                <span className="text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold">
                  {tasksDueToday.length}
                </span>
              </div>
            </div>

            {tasksDueToday.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
                No tasks due today. All active tasks have future deadlines.
              </p>
            ) : (
              <div className="space-y-3">
                {tasksDueToday.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => onSelectProject(task.projectId)}
                    className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/10 transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {task.title}
                        </span>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-mono font-semibold">
                          {task.weight}% Weight
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Assigned to: <span className="font-semibold text-slate-700 dark:text-slate-200">{task.assignedWorkerNames?.join(', ') || 'Worker Crew'}</span>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="inline-block px-2 py-1 rounded text-xs font-bold uppercase bg-amber-500/20 text-amber-400 border border-amber-500/40">
                        {task.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: 4 Workers Crew Summary & Live Activity Stream */}
        <div className="space-y-6">
          {/* Worker Crew Summary */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-emerald-500" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Worker Crew (4 Technicians)
                </h2>
              </div>
              <button
                onClick={() => onNavigateTab('workers')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Manage
              </button>
            </div>

            <div className="space-y-3">
              {workerStats.map((item) => (
                <div
                  key={item.worker.uid}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 flex items-center justify-center font-bold text-xs">
                        {item.worker.displayName[0]}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                          {item.worker.displayName}
                        </h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[150px]">
                          {item.worker.specialty || 'Solar Specialist'}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        {item.totalAssigned} Tasks
                      </span>
                      <p className="text-[10px] text-emerald-500 font-semibold">
                        {item.completed} Done
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{item.inProgress} In-Process</span>
                    <span>{item.totalHours} Hours Logged</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity Log */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Activity className="w-5 h-5 text-emerald-500" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Recent Activity Stream
                </h2>
              </div>
              <button
                onClick={() => onNavigateTab('activity')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                All Logs
              </button>
            </div>

            {activityLogs.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">No recent activity recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {activityLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="text-xs border-l-2 border-emerald-500 pl-3 py-1">
                    <p className="font-semibold text-slate-900 dark:text-slate-200">
                      {log.actorName}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                      {log.details}
                    </p>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
