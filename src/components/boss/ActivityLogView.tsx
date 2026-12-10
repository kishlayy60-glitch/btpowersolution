import React from 'react';
import { History, ShieldCheck, HardHat, Clock, Search } from 'lucide-react';
import { ActivityLog } from '../../types';

interface ActivityLogViewProps {
  activityLogs: ActivityLog[];
}

export const ActivityLogView: React.FC<ActivityLogViewProps> = ({ activityLogs }) => {
  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center space-x-2">
          <span>Audit Trail & Activity Log</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Immutable audit record of all project creation, task assignments, percentage weight modifications, and worker submissions.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        {activityLogs.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <History className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm font-semibold">No Activity Logs Yet</p>
            <p className="text-xs mt-1">Actions performed across the system will be permanently recorded here.</p>
          </div>
        ) : (
          <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 space-y-6">
            {activityLogs.map((log) => (
              <div key={log.id} className="relative pl-6">
                {/* Node icon */}
                <div className="absolute -left-[17px] top-0.5 w-8 h-8 rounded-full bg-slate-900 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 shadow-sm">
                  {log.actorRole === 'boss' ? (
                    <ShieldCheck className="w-4 h-4" />
                  ) : (
                    <HardHat className="w-4 h-4 text-amber-400" />
                  )}
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700/60 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {log.actorName}
                      </span>
                      <span
                        className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded ${
                          log.actorRole === 'boss'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {log.actorRole}
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                        {log.action}
                      </span>
                    </div>

                    <span className="text-[10px] text-slate-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 pt-1">
                    {log.details}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
