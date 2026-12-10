import React, { useState, useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, Users, Calendar, Percent, Plus, Trash2 } from 'lucide-react';
import { Task, UserProfile, PriorityLevel, TaskStatus } from '../../types';
import { createTask, updateTask } from '../../services/taskService';
import { useAuth } from '../../context/AuthContext';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  taskToEdit?: Task | null;
  existingTasks: Task[];
  workers: UserProfile[];
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  projectId,
  taskToEdit,
  existingTasks,
  workers,
}) => {
  const { profile } = useAuth();
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [weight, setWeight] = useState('10');
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0]
  );
  const [priority, setPriority] = useState<PriorityLevel>('high');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [photoRequired, setPhotoRequired] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Calculate current project total weights
  const currentOtherWeights = existingTasks
    .filter((t) => t.id !== taskToEdit?.id)
    .reduce((sum, t) => sum + (Number(t.weight) || 0), 0);

  const numericWeight = parseFloat(weight) || 0;
  const projectedTotalWeight = currentOtherWeights + numericWeight;

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setInstructions(taskToEdit.instructions || '');
      setWeight(taskToEdit.weight.toString());
      setSelectedWorkerIds(taskToEdit.assignedWorkerIds || []);
      setDueDate(taskToEdit.dueDate || new Date().toISOString().split('T')[0]);
      setPriority(taskToEdit.priority || 'medium');
      setStatus(taskToEdit.status || 'pending');
      setPhotoRequired(taskToEdit.photoRequired ?? true);
    } else {
      // Calculate suggested weight to reach exactly 100%
      const remainingWeight = Math.max(0, 100 - currentOtherWeights);
      setTitle('');
      setInstructions('');
      setWeight(remainingWeight > 0 ? remainingWeight.toString() : '10');
      setSelectedWorkerIds(workers.length > 0 ? [workers[0].uid] : []);
      setDueDate(new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0]);
      setPriority('high');
      setStatus('pending');
      setPhotoRequired(true);
    }
  }, [taskToEdit, isOpen, currentOtherWeights, workers]);

  if (!isOpen) return null;

  const toggleWorkerSelection = (workerId: string) => {
    setSelectedWorkerIds((prev) =>
      prev.includes(workerId) ? prev.filter((id) => id !== workerId) : [...prev, workerId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!title.trim()) {
      setErrorMessage('Please enter a task title.');
      return;
    }

    if (numericWeight <= 0 || numericWeight > 100) {
      setErrorMessage('Weight must be between 1% and 100%.');
      return;
    }

    if (selectedWorkerIds.length === 0) {
      setErrorMessage('Please assign at least one worker to this task.');
      return;
    }

    setSubmitting(true);
    try {
      const assignedNames = workers
        .filter((w) => selectedWorkerIds.includes(w.uid))
        .map((w) => w.displayName);

      if (taskToEdit) {
        await updateTask(taskToEdit.id, projectId, {
          title: title.trim(),
          instructions: instructions.trim(),
          weight: numericWeight,
          assignedWorkerIds: selectedWorkerIds,
          assignedWorkerNames: assignedNames,
          dueDate,
          priority,
          status,
          photoRequired,
          updatedAt: new Date().toISOString(),
        });
      } else {
        await createTask(
          {
            companyId: profile?.companyId || 'solar-corp-india',
            projectId,
            title: title.trim(),
            instructions: instructions.trim(),
            weight: numericWeight,
            assignedWorkerIds: selectedWorkerIds,
            assignedWorkerNames: assignedNames,
            dueDate,
            priority,
            status: 'pending',
            partialProgress: 0,
            photoRequired,
            order: existingTasks.length + 1,
            createdBy: profile?.uid || 'boss-admin',
          },
          profile?.uid || 'boss-admin'
        );
      }

      onClose();
    } catch (err) {
      console.error('Task save error:', err);
      setErrorMessage('Failed to save task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl animate-scaleUp my-8">
        <div className="bg-slate-900 p-5 text-white flex items-center justify-between border-b border-slate-800">
          <div>
            <h3 className="font-bold text-lg">
              {taskToEdit ? 'Edit Solar Installation Task' : 'Add New Task to Project'}
            </h3>
            <p className="text-xs text-slate-400">Configure percentage completion weight and assign crew</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs">
              {errorMessage}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Task Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 5. DC Electrical Wiring & MC4 Crimping"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Installation Instructions
            </label>
            <textarea
              rows={3}
              placeholder="Provide exact technical procedures, torque specs, safety checks..."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
            />
          </div>

          {/* Weight Percentage Input & Total Weight Visualizer */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
                <Percent className="w-3.5 h-3.5 text-emerald-500" />
                <span>Task Completion Weight Percentage (0-100%)</span>
              </label>
              <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                {numericWeight}%
              </span>
            </div>

            <input
              type="range"
              min="1"
              max="100"
              step="1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full accent-emerald-500"
            />

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-slate-500">Other Tasks Weight: {currentOtherWeights}%</span>
              <span
                className={`font-bold ${
                  projectedTotalWeight === 100
                    ? 'text-emerald-500'
                    : projectedTotalWeight > 100
                    ? 'text-rose-500'
                    : 'text-amber-500'
                }`}
              >
                Project Total: {projectedTotalWeight}%
                {projectedTotalWeight === 100 && ' (Exact 100% Target Met ✓)'}
                {projectedTotalWeight < 100 && ` (${100 - projectedTotalWeight}% remaining)`}
                {projectedTotalWeight > 100 && ` (${projectedTotalWeight - 100}% over 100%!)`}
              </span>
            </div>
          </div>

          {/* Assigned Workers (Multi-select) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Assign to Field Workers *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {workers.map((worker) => {
                const isSelected = selectedWorkerIds.includes(worker.uid);
                return (
                  <button
                    type="button"
                    key={worker.uid}
                    onClick={() => toggleWorkerSelection(worker.uid)}
                    className={`p-2.5 rounded-xl border text-left flex items-center space-x-2.5 transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold ${
                        isSelected
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {worker.displayName[0]}
                    </div>
                    <div className="truncate flex-1">
                      <div className="text-xs font-bold truncate">{worker.displayName}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {worker.specialty}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="urgent">Urgent Priority</option>
              </select>
            </div>
          </div>

          {/* Photo Required Checkbox */}
          <div className="flex items-center space-x-2 pt-1">
            <input
              type="checkbox"
              id="photoReq"
              checked={photoRequired}
              onChange={(e) => setPhotoRequired(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <label htmlFor="photoReq" className="text-xs text-slate-700 dark:text-slate-300">
              Mandatory Photo Evidence Required for Task Completion
            </label>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-emerald-500/20"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{taskToEdit ? 'Save Task' : 'Add Task'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
