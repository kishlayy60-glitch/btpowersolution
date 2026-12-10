import React, { useState, useMemo } from 'react';
import {
  FolderKanban,
  Search,
  PlusCircle,
  Zap,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import { Project, Task } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface InstallationProjectsViewProps {
  projects: Project[];
  tasks: Task[];
  onSelectProject: (projectId: string) => void;
  openCreateProject: () => void;
}

export const InstallationProjectsView: React.FC<InstallationProjectsViewProps> = ({
  projects,
  tasks,
  onSelectProject,
  openCreateProject,
}) => {
  const { isBoss } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchSearch =
        p.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.location.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchSearch) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      return true;
    });
  }, [projects, searchTerm, statusFilter]);

  const totalCapacity = projects.reduce((sum, p) => sum + (p.capacityKw || 0), 0);
  const activeCount = projects.filter((p) => p.status === 'in_progress' || p.status === 'planning').length;

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-emerald-500 text-xs font-bold uppercase tracking-wider mb-0.5">
            <Zap className="w-4 h-4" />
            <span>Solar EPC Projects</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Installation Projects
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Create and track turnkey rooftop & commercial solar installations with 100% percentage-weighted milestone tasks.
          </p>
        </div>

        {isBoss && (
          <button
            onClick={openCreateProject}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-emerald-500/20"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ New Installation Project</span>
          </button>
        )}
      </div>

      {/* Capacity & Project Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 block">Total Active Projects</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
            {activeCount}
          </span>
          <span className="text-[11px] text-slate-400">In EPC Execution</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs text-slate-500 block">Total Solar PV Capacity</span>
          <span className="text-2xl font-black text-amber-500 mt-1 block">
            {totalCapacity} <span className="text-sm font-semibold text-slate-400">kW</span>
          </span>
          <span className="text-[11px] text-slate-400">Combined system power</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm col-span-2 sm:col-span-1">
          <span className="text-xs text-slate-500 block">Total Sites</span>
          <span className="text-2xl font-black text-emerald-500 mt-1 block">
            {projects.length}
          </span>
          <span className="text-[11px] text-slate-400">Gujarat & Western Region</span>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search site name, client, or location (e.g. Vapi, Gujarat)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="planning">Planning</option>
          </select>
        </div>
      </div>

      {/* Projects Cards List */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <FolderKanban className="w-12 h-12 text-slate-400 mx-auto mb-3 opacity-40" />
          <h3 className="font-bold text-slate-800 dark:text-slate-200 text-base">
            No Installation Projects Found
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            No installation projects have been created yet. Click "+ New Installation Project" above to create a new rooftop or commercial solar EPC project.
          </p>
          {isBoss && (
            <button
              onClick={openCreateProject}
              className="mt-4 inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all shadow-md"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Create Project</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredProjects.map((project) => {
            const projTasks = tasks.filter((t) => t.projectId === project.id);
            const doneTasks = projTasks.filter((t) => t.status === 'completed').length;
            const inProgressTasks = projTasks.filter((t) => t.status === 'in_progress').length;

            return (
              <div
                key={project.id}
                onClick={() => onSelectProject(project.id)}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:border-emerald-500/50 transition-all cursor-pointer flex flex-col justify-between group"
              >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        project.status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : project.status === 'in_progress'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                      }`}
                    >
                      {project.status.replace('_', ' ')}
                    </span>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white mt-1.5 group-hover:text-emerald-500 transition-colors">
                      {project.projectName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Client: <strong className="text-slate-700 dark:text-slate-200">{project.clientName}</strong>
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-2xl font-black text-slate-900 dark:text-white">
                      {project.weightedProgress}%
                    </span>
                    <p className="text-[10px] text-slate-400">Weighted Progress</p>
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 flex items-center space-x-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{project.location}</span>
                </p>

                {/* Progress bar */}
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mt-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-amber-500 to-emerald-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${project.weightedProgress}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    ⚡ {project.capacityKw} kW System
                  </span>
                  <span>•</span>
                  <span>{projTasks.length} Tasks ({doneTasks} Done, {inProgressTasks} In-Proc)</span>
                </div>

                <div className="flex items-center space-x-1 text-emerald-500 font-semibold group-hover:underline">
                  <span>View Details</span>
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
};
