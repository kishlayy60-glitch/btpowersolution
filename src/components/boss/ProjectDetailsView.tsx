import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Sun,
  Zap,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  PlusCircle,
  FileSpreadsheet,
  Users,
  Image as ImageIcon,
  RotateCcw,
  Edit2,
  Trash2,
  TrendingUp,
  Download,
  Info,
  Layers,
} from 'lucide-react';
import { Project, Task, UserProfile, WorkUpdate, ActivityLog } from '../../types';
import { updateTask, deleteTask, reopenTask } from '../../services/taskService';
import { updateProject, recalculateAndSaveProjectProgress, deleteProject } from '../../services/projectService';
import { TaskModal } from './TaskModal';
import { useAuth } from '../../context/AuthContext';

interface ProjectDetailsViewProps {
  project: Project;
  tasks: Task[];
  workers: UserProfile[];
  workUpdates: WorkUpdate[];
  activityLogs: ActivityLog[];
  onBack: () => void;
  openCreateTask: () => void;
}

export const ProjectDetailsView: React.FC<ProjectDetailsViewProps> = ({
  project,
  tasks,
  workers,
  workUpdates,
  activityLogs,
  onBack,
  openCreateTask,
}) => {
  const { isBoss, isWorker, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'workers' | 'reports' | 'activity'>('tasks');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedTaskHistory, setSelectedTaskHistory] = useState<Task | null>(null);

  // For worker, only show tasks assigned to them; for boss, show all project tasks
  const visibleTasks = isWorker && profile
    ? tasks.filter((t) => t.assignedWorkerIds?.includes(profile.uid))
    : tasks;

  // Compute total task weight in this project
  const totalWeight = tasks.reduce((sum, t) => sum + (Number(t.weight) || 0), 0);
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress');
  const pendingTasks = tasks.filter((t) => t.status === 'pending');

  const todayStr = new Date().toISOString().split('T')[0];

  const handleReopen = async (task: Task) => {
    if (confirm(`Are you sure you want to reopen completed task "${task.title}"?`)) {
      await reopenTask(task.id, project.id);
    }
  };

  const handleDeleteTask = async (task: Task) => {
    if (confirm(`Are you sure you want to delete task "${task.title}"? This will recalculate project progress.`)) {
      await deleteTask(task.id, project.id);
    }
  };

  const handleDeleteProject = async () => {
    if (window.confirm(`Are you sure you want to delete project "${project.projectName}"? All tasks inside will also be removed.`)) {
      try {
        await deleteProject(project.id);
        onBack();
      } catch (err) {
        console.error('Failed to delete project:', err);
        alert('Failed to delete project.');
      }
    }
  };

  // Export Project Report as CSV
  const handleExportCSV = () => {
    const headers = ['Task Title', 'Weight %', 'Status', 'Assigned Workers', 'Due Date', 'Partial Progress'];
    const rows = tasks.map((t) => [
      `"${t.title.replace(/"/g, '""')}"`,
      `${t.weight}%`,
      t.status.toUpperCase(),
      `"${t.assignedWorkerNames?.join(', ') || ''}"`,
      t.dueDate,
      `${t.partialProgress || 0}%`,
    ]);

    const csvContent = [
      `Project: ${project.projectName}`,
      `Client: ${project.clientName}`,
      `Location: ${project.location}`,
      `Capacity: ${project.capacityKw} kW`,
      `Progress: ${project.weightedProgress}%`,
      '',
      headers.join(','),
      ...rows.map((r) => r.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${project.projectName.replace(/\s+/g, '_')}_Report.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-emerald-500 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Projects</span>
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-500" />
            <span>Export CSV</span>
          </button>
          {isBoss && (
            <>
              <button
                onClick={() => {
                  setEditingTask(null);
                  setIsTaskModalOpen(true);
                }}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-emerald-500/20"
              >
                <PlusCircle className="w-4 h-4" />
                <span>+ Add Task</span>
              </button>
              <button
                onClick={handleDeleteProject}
                className="flex items-center space-x-1 px-3 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold transition-colors"
                title="Delete this project"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Project</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Project Banner Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-500 border border-emerald-500/30">
                {project.status.replace('_', ' ')}
              </span>
              <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-500 border border-amber-500/30">
                {project.priority} Priority
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Created: {new Date(project.createdAt).toLocaleDateString()}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {project.projectName}
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {project.description || 'Solar rooftop engineering, procurement, and construction.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-2">
              <div className="flex items-center space-x-1.5">
                <Users className="w-4 h-4 text-emerald-500" />
                <span>Client: <strong className="text-slate-700 dark:text-slate-200">{project.clientName}</strong></span>
              </div>
              <div className="flex items-center space-x-1.5">
                <MapPin className="w-4 h-4 text-emerald-500" />
                <span>{project.location}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Zap className="w-4 h-4 text-amber-500" />
                <span className="font-semibold text-slate-700 dark:text-slate-200">{project.capacityKw} kW System</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Calendar className="w-4 h-4 text-blue-500" />
                <span>Deadline: {project.deadline}</span>
              </div>
            </div>
          </div>

          {/* Progress Circular/KPI Block */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 min-w-[240px] text-center">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Weighted Completion
            </div>
            <div className="text-4xl font-black text-slate-900 dark:text-white mt-1">
              {project.weightedProgress}%
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 mt-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-500 to-emerald-500 h-2.5 rounded-full transition-all duration-700"
                style={{ width: `${project.weightedProgress}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>{completedTasks.length} Completed</span>
              <span>{inProgressTasks.length} In-Process</span>
              <span>{pendingTasks.length} Pending</span>
            </div>
          </div>
        </div>

        {/* Total Weight Verification Banner */}
        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-emerald-500" />
            <span className="text-slate-600 dark:text-slate-300 font-medium">
              Task Weight Rule: All tasks should sum to 100%.
            </span>
            <span
              className={`font-black px-2 py-0.5 rounded text-xs ${
                totalWeight === 100
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
              }`}
            >
              Current Total: {totalWeight}%
              {totalWeight === 100 ? ' (Complete 100% Target Met ✓)' : ` (${100 - totalWeight}% remaining)`}
            </span>
          </div>

          {totalWeight !== 100 && (
            <div className="text-amber-500 font-medium flex items-center space-x-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Ensure tasks add up to 100% for mathematically calibrated progress.</span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        {[
          { id: 'tasks', label: `Tasks (${tasks.length})` },
          { id: 'overview', label: 'Overview & Specs' },
          { id: 'workers', label: 'Crew Breakdown' },
          { id: 'reports', label: `Daily Reports (${workUpdates.length})` },
          { id: 'activity', label: 'Activity Log' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === tab.id
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Tasks List */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Project Installation Task Breakdown
            </h3>
            <span className="text-xs text-slate-500">
              Click any task to inspect its daily report timeline & photo evidence.
            </span>
          </div>

          <div className="space-y-3">
            {visibleTasks.map((task) => {
              const taskUpdates = workUpdates.filter((u) => u.taskId === task.id);
              const isOverdue = task.status !== 'completed' && task.dueDate < todayStr;

              return (
                <div
                  key={task.id}
                  className={`p-4 rounded-xl border transition-all ${
                    task.status === 'completed'
                      ? 'border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-950/10'
                      : isOverdue
                      ? 'border-rose-500/40 bg-rose-500/5 dark:bg-rose-950/10'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white text-sm">
                          {task.title}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                          {task.weight}% Weight
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            task.status === 'completed'
                              ? 'bg-emerald-500/20 text-emerald-500'
                              : task.status === 'in_progress'
                              ? 'bg-amber-500/20 text-amber-500'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                          }`}
                        >
                          {task.status.replace('_', ' ')}
                        </span>
                        {task.photoRequired && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500 font-medium">
                            📷 Photos Req.
                          </span>
                        )}
                        {isOverdue && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-500 font-bold animate-pulse">
                            Overdue!
                          </span>
                        )}
                      </div>

                      {task.instructions && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                          {task.instructions}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 pt-1">
                        <span>
                          Assigned: <strong className="text-slate-700 dark:text-slate-200">{task.assignedWorkerNames?.join(', ') || 'Crew'}</strong>
                        </span>
                        <span>•</span>
                        <span>Due: {task.dueDate}</span>
                        {task.partialProgress !== undefined && task.partialProgress > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-emerald-500 font-semibold">
                              Partial Progress: {task.partialProgress}%
                            </span>
                          </>
                        )}
                        {taskUpdates.length > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-blue-500 font-medium">
                              {taskUpdates.length} update(s) submitted
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Actions: View History (All), Edit/Delete/Reopen (Boss only) */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedTaskHistory(task)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
                        title="View Submission History"
                      >
                        History ({taskUpdates.length})
                      </button>

                      {isBoss && (
                        <>
                          {task.status === 'completed' && (
                            <button
                              onClick={() => handleReopen(task)}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-500 text-xs font-bold flex items-center space-x-1"
                              title="Reopen completed task"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Reopen</span>
                            </button>
                          )}

                          <button
                            onClick={() => {
                              setEditingTask(task);
                              setIsTaskModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-white"
                            title="Edit Task"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDeleteTask(task)}
                            className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400"
                            title="Delete Task"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Overview & Specs */}
      {activeTab === 'overview' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6">
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            System Specifications & Engineering Parameters
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <span className="text-xs text-slate-400 block">System Capacity</span>
              <span className="text-xl font-black text-slate-900 dark:text-white mt-1 block">
                {project.capacityKw} kW Peak
              </span>
              <span className="text-xs text-slate-500 mt-1 block">Estimated ~20 units / day generation</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <span className="text-xs text-slate-400 block">Installation Address</span>
              <span className="text-sm font-bold text-slate-900 dark:text-white mt-1 block">
                {project.location}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <span className="text-xs text-slate-400 block">Client Contact</span>
              <span className="text-sm font-bold text-slate-900 dark:text-white mt-1 block">
                {project.clientName}
              </span>
              <span className="text-xs text-emerald-500 mt-0.5 block">{project.clientPhone || 'No phone recorded'}</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <span className="text-xs text-slate-400 block">Project Start & Target Date</span>
              <span className="text-sm font-bold text-slate-900 dark:text-white mt-1 block">
                {project.startDate} → {project.deadline}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <span className="text-xs text-slate-400 block">Contract Budget</span>
              <span className="text-xl font-black text-slate-900 dark:text-white mt-1 block">
                ₹{project.budget ? project.budget.toLocaleString() : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Crew Breakdown */}
      {activeTab === 'workers' && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            Assigned Solar Crew Technicians
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {workers.map((worker) => {
              const assignedToWorker = tasks.filter((t) => t.assignedWorkerIds?.includes(worker.uid));
              const done = assignedToWorker.filter((t) => t.status === 'completed').length;
              return (
                <div
                  key={worker.uid}
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 flex items-center justify-center font-bold text-sm mb-3">
                    {worker.displayName[0]}
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                    {worker.displayName}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {worker.specialty}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between text-xs">
                    <span className="text-slate-500">Assigned Tasks:</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {done}/{assignedToWorker.length} Done
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Daily Reports for this project */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            Field Reports & Photo Evidence
          </h3>

          {workUpdates.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <FileSpreadsheet className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">No Daily Reports Yet</p>
              <p className="text-xs text-slate-400 mt-1">When workers submit task updates, their descriptions and photos will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {workUpdates.map((update) => (
                <div
                  key={update.id}
                  className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                    <div>
                      <span className="text-xs font-bold text-emerald-500">
                        {update.workerName}
                      </span>
                      <span className="text-xs text-slate-400 mx-2">•</span>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Task: {update.taskTitle || 'Installation Step'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-slate-500">
                      <span>Date: {update.workDate}</span>
                      {update.hoursWorked && <span>• {update.hoursWorked} hrs</span>}
                      <span className="px-2 py-0.5 rounded font-bold uppercase bg-slate-100 dark:bg-slate-800 text-[10px]">
                        {update.statusReported}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                    "{update.workDescription}"
                  </p>

                  {/* Photo Evidence attachments */}
                  {update.attachmentUrls && update.attachmentUrls.length > 0 && (
                    <div>
                      <span className="text-xs font-semibold text-slate-500 block mb-1.5">
                        Photo Evidence ({update.attachmentUrls.length}):
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {update.attachmentUrls.map((url, idx) => (
                          <a
                            key={idx}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="w-20 h-20 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 block relative group"
                          >
                            <img src={url} alt={`Evidence ${idx + 1}`} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-bold transition-opacity">
                              View
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Activity Log */}
      {activeTab === 'activity' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            Project Audit History
          </h3>
          <div className="space-y-3">
            {activityLogs.map((log) => (
              <div key={log.id} className="border-l-2 border-emerald-500 pl-4 py-1 text-xs">
                <span className="font-bold text-slate-900 dark:text-white">{log.actorName}</span>
                <span className="text-slate-400 mx-2">•</span>
                <span className="text-slate-600 dark:text-slate-300">{log.details}</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Task Modal for Create/Edit */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        projectId={project.id}
        taskToEdit={editingTask}
        existingTasks={tasks}
        workers={workers}
      />

      {/* Task Submission History Modal */}
      {selectedTaskHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl animate-scaleUp p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-base">
                  Update History: {selectedTaskHistory.title}
                </h4>
                <p className="text-xs text-slate-500">Every daily report and photo submission log</p>
              </div>
              <button
                onClick={() => setSelectedTaskHistory(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto space-y-3">
              {workUpdates.filter((u) => u.taskId === selectedTaskHistory.id).length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No reports submitted for this task yet.</p>
              ) : (
                workUpdates
                  .filter((u) => u.taskId === selectedTaskHistory.id)
                  .map((upd) => (
                    <div key={upd.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                      <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                        <span>{upd.workerName}</span>
                        <span className="text-slate-400 font-normal">{new Date(upd.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300">"{upd.workDescription}"</p>
                      {upd.attachmentUrls && upd.attachmentUrls.length > 0 && (
                        <div className="flex gap-2 pt-1">
                          {upd.attachmentUrls.map((url, i) => (
                            <img key={i} src={url} alt="Proof" className="w-14 h-14 object-cover rounded-md border border-slate-300" />
                          ))}
                        </div>
                      )}
                    </div>
                  ))
              )}
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setSelectedTaskHistory(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
