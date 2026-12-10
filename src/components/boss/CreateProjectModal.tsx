import React, { useState } from 'react';
import { X, Sun, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { createProject } from '../../services/projectService';
import { createTask } from '../../services/taskService';
import { useAuth } from '../../context/AuthContext';
import { PriorityLevel } from '../../types';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (projectId: string) => void;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { profile, allWorkers } = useAuth();
  const [projectName, setProjectName] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [location, setLocation] = useState('');
  const [capacityKw, setCapacityKw] = useState('10.0');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [deadline, setDeadline] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  );
  const [budget, setBudget] = useState('450000');
  const [priority, setPriority] = useState<PriorityLevel>('high');
  const [autoGenerateTasks, setAutoGenerateTasks] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!projectName.trim() || !clientName.trim() || !location.trim()) {
      setErrorMessage('Please fill in project name, client name, and installation location.');
      return;
    }

    if (new Date(deadline) < new Date(startDate)) {
      setErrorMessage('Planned deadline cannot be before project start date.');
      return;
    }

    const capNum = parseFloat(capacityKw);
    if (isNaN(capNum) || capNum <= 0) {
      setErrorMessage('Please enter a valid system capacity in kW.');
      return;
    }

    setSubmitting(true);
    try {
      const createdId = await createProject(
        {
          projectName: projectName.trim(),
          clientName: clientName.trim(),
          clientPhone: clientPhone.trim() || '',
          location: location.trim(),
          capacityKw: capNum,
          description: description.trim(),
          startDate,
          deadline,
          budget: budget ? parseFloat(budget) : 0,
          priority,
          status: 'planning',
          companyId: profile?.companyId || 'solar-corp-india',
        },
        profile?.uid || 'boss-admin'
      );

      // If auto-generate standard 10 weighted solar installation tasks was checked:
      if (autoGenerateTasks && createdId) {
        const defaultTitles = [
          '1. Site Survey & Shadow Analysis',
          '2. Material Delivery & Inspection',
          '3. Structure Installation & Anchor Bolting',
          '4. Panel Mounting & Array Clamping',
          '5. DC Electrical Wiring & MC4 Crimping',
          '6. Inverter Setup & AC/DC DB Mounting',
          '7. Earthing Installation & Chemical Pits',
          '8. Cable Insulation & Continuity Testing',
          '9. System Commissioning & Grid Sync',
          '10. Final Inspection & Customer Handover',
        ];

        for (let i = 0; i < defaultTitles.length; i++) {
          const title = defaultTitles[i];
          const assignedWorker = allWorkers.length > 0 ? allWorkers[i % allWorkers.length] : null;
          const assignedWorkerIds = assignedWorker ? [assignedWorker.uid] : [];
          const assignedWorkerNames = assignedWorker ? [assignedWorker.displayName] : ['Technician'];
          const stepDueDate = new Date(
            new Date(startDate).getTime() + (i + 1) * 86400000 * 1.4
          )
            .toISOString()
            .split('T')[0];

          await createTask(
            {
              companyId: profile?.companyId || 'solar-corp-india',
              projectId: createdId,
              title,
              instructions: `Standard EPC execution for ${title}. Ensure high quality standards and safety gear compliance.`,
              assignedWorkerIds,
              assignedWorkerNames,
              weight: 10, // 10% each = 100% total
              status: 'pending',
              partialProgress: 0,
              dueDate: stepDueDate,
              priority: 'high',
              photoRequired: true,
              order: i + 1,
              createdBy: profile?.uid || 'boss-admin',
            },
            profile?.uid || 'boss-admin'
          );
        }
      }

      onSuccess(createdId);
      onClose();
    } catch (err) {
      console.error('Failed to create project:', err);
      setErrorMessage('Failed to create project. Please check network/Firebase rules.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-scaleUp my-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-5 text-white flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Create New Solar Project</h3>
              <p className="text-xs text-slate-300">Set up installation site specifications and crew tasks</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Project Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Commercial Rooftop Installation — Site B"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Client Name / Organization *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Patel Textiles Industries"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Client Phone
              </label>
              <input
                type="text"
                placeholder="+91 98250 12345"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Site Location & Address *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Plot 108, GIDC Phase 2, Vapi, Gujarat"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                System Capacity (kW) *
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                required
                value={capacityKw}
                onChange={(e) => setCapacityKw(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Planned Deadline
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Project Description & Scope
              </label>
              <textarea
                rows={2}
                placeholder="Rooftop solar PV installation details, panel models, inverter specs..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
              />
            </div>
          </div>

          {/* Auto-generate standard 10-task template option */}
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex items-start space-x-3">
            <input
              type="checkbox"
              id="autoTasks"
              checked={autoGenerateTasks}
              onChange={(e) => setAutoGenerateTasks(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <label htmlFor="autoTasks" className="text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <span className="font-bold text-slate-900 dark:text-white flex items-center space-x-1.5">
                <span>Auto-generate Standard 10-Task Solar EPC Sequence (10% each = 100%)</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              </span>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                Automatically creates the 10 percentage tasks (Site Survey, Delivery, Structure, Panels, Wiring, Inverter, Earthing, Testing, Commissioning, Handover) and assigns them across your 4 workers.
              </p>
            </label>
          </div>

          {/* Buttons */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold shadow-md shadow-emerald-500/20 transition-all flex items-center space-x-2"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Creating Project...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Create Project</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
