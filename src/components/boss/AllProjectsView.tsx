import React, { useState, useMemo } from 'react';
import {
  FolderKanban,
  Search,
  Filter,
  Calendar,
  Zap,
  MapPin,
  CheckCircle2,
  Clock,
  Archive,
  ArrowUpRight,
  PlusCircle,
  FileSpreadsheet,
} from 'lucide-react';
import { Project, Task, ProjectStatus } from '../../types';
import { archiveProject } from '../../services/projectService';

interface AllProjectsViewProps {
  projects: Project[];
  tasks: Task[];
  onSelectProject: (projectId: string) => void;
  openCreateProject: () => void;
  onNavigateTab: (tab: string) => void;
}

export const AllProjectsView: React.FC<AllProjectsViewProps> = ({
  projects,
  tasks,
  onSelectProject,
  openCreateProject,
  onNavigateTab,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [onlyOverdue, setOnlyOverdue] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      // Search
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        project.projectName.toLowerCase().includes(searchLower) ||
        project.clientName.toLowerCase().includes(searchLower) ||
        project.location.toLowerCase().includes(searchLower);

      if (!matchesSearch) return false;

      // Status filter
      if (statusFilter !== 'all' && project.status !== statusFilter) {
        return false;
      }

      // Overdue filter
      if (onlyOverdue) {
        const isOverdue = project.status !== 'completed' && project.deadline < todayStr;
        if (!isOverdue) return false;
      }

      return true;
    });
  }, [projects, searchTerm, statusFilter, onlyOverdue, todayStr]);

  const handleArchive = async (e: React.MouseEvent, projectId: string) => {
    e.stopPropagation();
    if (confirm('Archive this solar installation project?')) {
      await archiveProject(projectId);
    }
  };

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            All Solar Projects
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Monitor all active, completed, and archived rooftop & commercial solar installations.
          </p>
        </div>

        <button
          onClick={openCreateProject}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-emerald-500/20"
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ Create New Project</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by project name, client, or site location (e.g. Vapi, Gujarat)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="planning">Planning</option>
            <option value="archived">Archived</option>
          </select>

          <label className="flex items-center space-x-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyOverdue}
              onChange={(e) => setOnlyOverdue(e.target.checked)}
              className="rounded text-emerald-500 focus:ring-emerald-500"
            />
            <span>Overdue Only</span>
          </label>
        </div>
      </div>

      {/* Projects Table / Card List */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <FolderKanban className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <h3 className="font-bold text-slate-700 dark:text-slate-300">No Projects Found</h3>
          <p className="text-xs text-slate-400 mt-1">Try adjusting your search criteria or create a new project.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredProjects.map((project) => {
            const projTasks = tasks.filter((t) => t.projectId === project.id);
            const done = projTasks.filter((t) => t.status === 'completed').length;
            const inProg = projTasks.filter((t) => t.status === 'in_progress').length;
            const pending = projTasks.filter((t) => t.status === 'pending').length;
            const isOverdue = project.status !== 'completed' && project.deadline < todayStr;

            return (
              <div
                key={project.id}
                onClick={() => onSelectProject(project.id)}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            project.status === 'completed'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : project.status === 'in_progress'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                          }`}
                        >
                          {project.status.replace('_', ' ')}
                        </span>
                        {isOverdue && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-500 animate-pulse">
                            Overdue
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-base text-slate-900 dark:text-white mt-1.5 group-hover:text-emerald-500 transition-colors">
                        {project.projectName}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Client: <strong className="text-slate-700 dark:text-slate-200">{project.clientName}</strong>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-xl font-black text-slate-900 dark:text-white">
                        {project.weightedProgress}%
                      </span>
                      <p className="text-[10px] text-slate-400">Progress</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span className="truncate">{project.location}</span>
                  </p>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mt-3 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${project.weightedProgress}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      ⚡ {project.capacityKw} kW
                    </span>
                    <span>•</span>
                    <span>{projTasks.length} Tasks ({done} done, {inProg} in-proc)</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={(e) => handleArchive(e, project.id)}
                      className="p-1 hover:text-amber-500 transition-colors"
                      title="Archive Project"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 transition-colors" />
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
