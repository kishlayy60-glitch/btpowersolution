import React, { useState } from 'react';
import { X, CheckCircle, AlertCircle, Plus, Trash2, Camera, Calendar, Wrench } from 'lucide-react';
import { OMProject, OMActivityRecord, OMActivityType, UserProfile } from '../../types';
import { logOMActivity, updateOMProject } from '../../services/omService';
import { useAuth } from '../../context/AuthContext';

interface LogOMActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  omProjects: OMProject[];
  workers: UserProfile[];
}

export const LogOMActivityModal: React.FC<LogOMActivityModalProps> = ({
  isOpen,
  onClose,
  omProjects,
  workers,
}) => {
  const { profile, isWorker } = useAuth();
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    omProjects[0]?.id || ''
  );
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>(
    isWorker && profile ? profile.uid : workers[0]?.uid || ''
  );
  const [activityDate, setActivityDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [activityType, setActivityType] = useState<OMActivityType>('panel_cleaning');
  const [hoursSpent, setHoursSpent] = useState('4.0');

  // Tasks assigned vs tasks completed:
  // "Isme sab worker ko konse task diye the aur unhone kitne kiye"
  const [tasksAssigned, setTasksAssigned] = useState<string[]>([
    'Water jet cleaning of all PV modules',
    'Inverter DC/AC terminals thermal scan',
    'Chemical earth pits resistance check',
  ]);
  const [newTaskInput, setNewTaskInput] = useState('');
  const [tasksCompleted, setTasksCompleted] = useState<string[]>([
    'Water jet cleaning of all PV modules',
    'Inverter DC/AC terminals thermal scan',
  ]);

  const [workSummary, setWorkSummary] = useState('');
  const [issuesObserved, setIssuesObserved] = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const [status, setStatus] = useState<'completed' | 'in_progress' | 'follow_up_needed'>('completed');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const currentProject = omProjects.find((p) => p.id === selectedProjectId);
  const currentWorker = workers.find((w) => w.uid === selectedWorkerId);

  const addTaskAssigned = () => {
    if (!newTaskInput.trim()) return;
    setTasksAssigned((prev) => [...prev, newTaskInput.trim()]);
    setNewTaskInput('');
  };

  const removeTaskAssigned = (index: number) => {
    const item = tasksAssigned[index];
    setTasksAssigned((prev) => prev.filter((_, i) => i !== index));
    setTasksCompleted((prev) => prev.filter((t) => t !== item));
  };

  const toggleTaskCompleted = (taskText: string) => {
    setTasksCompleted((prev) =>
      prev.includes(taskText) ? prev.filter((t) => t !== taskText) : [...prev, taskText]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !selectedWorkerId) {
      setErrorMessage('Please select a site and technician.');
      return;
    }
    if (!workSummary.trim()) {
      setErrorMessage('Please enter a brief work summary of the activities performed.');
      return;
    }

    setSubmitting(true);
    try {
      await logOMActivity({
        companyId: profile?.companyId || 'solar-corp-india',
        omProjectId: selectedProjectId,
        siteName: currentProject?.siteName || 'Solar AMC Site',
        workerId: selectedWorkerId,
        workerName: currentWorker?.displayName || 'Technician',
        activityDate,
        activityType,
        tasksAssigned,
        tasksCompleted,
        workSummary: workSummary.trim(),
        hoursSpent: parseFloat(hoursSpent) || 0,
        issuesObserved: issuesObserved.trim() || '',
        actionTaken: actionTaken.trim() || '',
        status,
      });

      // Increment completed visits on project
      if (currentProject) {
        await updateOMProject(currentProject.id, {
          completedVisits: (currentProject.completedVisits || 0) + 1,
          lastVisitDate: activityDate,
        });
      }

      onClose();
    } catch (err) {
      console.error('Failed to log OM activity:', err);
      setErrorMessage('Failed to submit O&M activity.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl animate-scaleUp my-8">
        <div className="bg-slate-900 p-5 text-white flex items-center justify-between border-b border-slate-800">
          <div>
            <h3 className="font-bold text-lg">Log O&M Site Visit & Worker Activity</h3>
            <p className="text-xs text-slate-400">Record site maintenance tasks assigned vs completed</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Site selection & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Select Site (Kon Se Site Pe) *
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none font-semibold"
              >
                {omProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.siteName} ({p.capacityKw} kW)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Activity Date *
              </label>
              <input
                type="date"
                value={activityDate}
                onChange={(e) => setActivityDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Assigned Worker *
              </label>
              <select
                value={selectedWorkerId}
                onChange={(e) => setSelectedWorkerId(e.target.value)}
                disabled={isWorker}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none font-semibold disabled:opacity-80"
              >
                {workers.length === 0 ? (
                  <option value="">No workers registered yet</option>
                ) : (
                  workers.map((w) => (
                    <option key={w.uid} value={w.uid}>
                      {w.displayName} ({w.specialty || 'Technician'})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Activity Category
              </label>
              <select
                value={activityType}
                onChange={(e) => setActivityType(e.target.value as OMActivityType)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                <option value="panel_cleaning">Solar Panel Cleaning & Washing</option>
                <option value="inverter_health_check">Inverter Health Check & Diagnostics</option>
                <option value="earthing_resistance_check">Earthing Resistance Measurement</option>
                <option value="thermal_imaging_scan">Thermal Imaging Hotspot Scan</option>
                <option value="breakdown_rectification">Breakdown Repair / Fault Rectification</option>
                <option value="routine_inspection">Preventive Routine Inspection</option>
              </select>
            </div>
          </div>

          {/* Tasks Given vs Tasks Completed: "Isme sab worker ko konse task diye the aur unhone kitne kiye" */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white block">
                Tasks Assigned (Worker Ko Konse Task Diye The) & Completed (Kitne Kiye):
              </span>
              <p className="text-[11px] text-slate-500">
                Check the boxes for the tasks completed by the worker during this site visit.
              </p>
            </div>

            {/* Tasks list with checkboxes */}
            <div className="space-y-2">
              {tasksAssigned.map((taskText, idx) => {
                const isDone = tasksCompleted.includes(taskText);
                return (
                  <div
                    key={idx}
                    className={`flex items-center justify-between p-2 rounded-lg border text-xs transition-colors ${
                      isDone
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-300'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <label className="flex items-center space-x-2.5 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => toggleTaskCompleted(taskText)}
                        className="rounded text-emerald-500 focus:ring-emerald-500 w-4 h-4"
                      />
                      <span className={isDone ? 'line-through opacity-80' : 'font-medium'}>
                        {taskText}
                      </span>
                    </label>

                    <button
                      type="button"
                      onClick={() => removeTaskAssigned(idx)}
                      className="p-1 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Add new task input */}
            <div className="flex items-center space-x-2 pt-1">
              <input
                type="text"
                placeholder="Add another assigned task for this site visit..."
                value={newTaskInput}
                onChange={(e) => setNewTaskInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTaskAssigned();
                  }
                }}
                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none"
              />
              <button
                type="button"
                onClick={addTaskAssigned}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
              >
                + Add Task
              </button>
            </div>

            <div className="text-[11px] text-right text-emerald-600 dark:text-emerald-400 font-bold">
              {tasksCompleted.length} of {tasksAssigned.length} tasks completed ({tasksAssigned.length > 0 ? Math.round((tasksCompleted.length / tasksAssigned.length) * 100) : 0}%)
            </div>
          </div>

          {/* Work Summary & Hours */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Detailed Work Summary *
            </label>
            <textarea
              rows={3}
              required
              placeholder="e.g. Cleaned 220 modules with pressurized spray. Inverter parameters in normal range. Earthing pits watered."
              value={workSummary}
              onChange={(e) => setWorkSummary(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Hours Spent on Site
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={hoursSpent}
                onChange={(e) => setHoursSpent(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Visit Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none font-semibold"
              >
                <option value="completed">Completed Successfully</option>
                <option value="in_progress">Work In Progress</option>
                <option value="follow_up_needed">Follow-up Required</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 border rounded-xl text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs shadow-md"
            >
              {submitting ? 'Saving...' : 'Save Site Activity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
