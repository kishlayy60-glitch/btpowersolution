import React, { useState } from 'react';
import {
  X,
  CheckCircle,
  AlertCircle,
  Camera,
  Upload,
  Clock,
  Calendar,
  Percent,
  Trash2,
  Image as ImageIcon,
} from 'lucide-react';
import { Task, Project, WorkUpdate, TaskStatus } from '../../types';
import { submitWorkUpdate } from '../../services/workUpdateService';
import { useAuth } from '../../context/AuthContext';
import { compressImage } from '../../utils/imageCompressor';

interface WorkerTaskUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task;
  project?: Project;
  previousUpdates?: WorkUpdate[];
}

export const WorkerTaskUpdateModal: React.FC<WorkerTaskUpdateModalProps> = ({
  isOpen,
  onClose,
  task,
  project,
  previousUpdates = [],
}) => {
  const { profile } = useAuth();
  const [status, setStatus] = useState<TaskStatus>(task.status || 'in_progress');
  const [workDescription, setWorkDescription] = useState('');
  const [partialProgress, setPartialProgress] = useState(
    task.partialProgress !== undefined ? task.partialProgress.toString() : '50'
  );
  const [hoursWorked, setHoursWorked] = useState('4.0');
  const [workDate, setWorkDate] = useState(new Date().toISOString().split('T')[0]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [compressing, setCompressing] = useState(false);

  if (!isOpen) return null;

  // Handle local image file upload & convert to compressed base64 preview
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setCompressing(true);
    setErrorMessage('');

    try {
      const compressedList: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) continue;
        const compressedBase64 = await compressImage(file, 900, 900, 0.65);
        compressedList.push(compressedBase64);
      }
      setPhotos((prev) => [...prev, ...compressedList]);
    } catch (err) {
      console.error('Image compression error:', err);
      setErrorMessage('Could not process some images. Please select standard JPG or PNG images.');
    } finally {
      setCompressing(false);
      // Reset input value so same file can be re-selected if needed
      e.target.value = '';
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!workDescription.trim()) {
      setErrorMessage('Please provide a detailed work description of the installation performed.');
      return;
    }

    if (task.photoRequired && photos.length === 0 && status === 'completed') {
      setErrorMessage('Photo evidence is required to mark this task as Completed.');
      return;
    }

    setSubmitting(true);
    try {
      const numericPartial =
        status === 'completed'
          ? 100
          : status === 'pending'
          ? 0
          : parseFloat(partialProgress) || 50;

      await submitWorkUpdate({
        companyId: task.companyId,
        projectId: task.projectId,
        projectName: project?.projectName,
        taskId: task.id,
        taskTitle: task.title,
        workerId: profile?.uid || 'worker-current',
        workerName: profile?.displayName || 'Solar Worker',
        statusReported: status,
        workDescription: workDescription.trim(),
        completionPercentage: numericPartial,
        hoursWorked: hoursWorked ? parseFloat(hoursWorked) : 0,
        attachmentUrls: photos,
        workDate,
      });

      onClose();
    } catch (err: any) {
      console.error('Work update failed:', err);
      const msg = err?.message || 'Failed to submit work update. Please retry.';
      setErrorMessage(msg.length > 120 ? msg.substring(0, 120) + '...' : msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl animate-scaleUp my-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 p-5 text-white flex items-center justify-between border-b border-slate-700">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded">
                Weight: {task.weight}%
              </span>
              <span className="text-xs text-slate-300">
                {project?.projectName || 'Project Task'}
              </span>
            </div>
            <h3 className="font-bold text-base sm:text-lg mt-1">{task.title}</h3>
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

          {/* Task Instructions Reminder */}
          {task.instructions && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-bold text-slate-800 dark:text-slate-200 block mb-0.5">Instructions:</span>
              {task.instructions}
            </div>
          )}

          {/* Status Selection: Pending, Under Process, Completed */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Current Task Status *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'pending', label: 'Pending', color: 'slate' },
                { id: 'in_progress', label: 'Under Process', color: 'amber' },
                { id: 'completed', label: 'Completed', color: 'emerald' },
              ].map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setStatus(item.id as TaskStatus)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                    status === item.id
                      ? item.id === 'completed'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/20'
                        : item.id === 'in_progress'
                        ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                        : 'bg-slate-700 text-white border-slate-600'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Partial completion percentage slider if Under Process */}
          {status === 'in_progress' && (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Task Partial Progress (0–100%)</span>
                <span className="text-amber-500 font-bold">{partialProgress}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="95"
                step="5"
                value={partialProgress}
                onChange={(e) => setPartialProgress(e.target.value)}
                className="w-full accent-amber-500"
              />
              <p className="text-[11px] text-slate-500">
                Contributes {Math.round((parseFloat(partialProgress) / 100) * task.weight * 10) / 10}% towards the project's overall weighted progress.
              </p>
            </div>
          )}

          {/* Detailed Work Description */}
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
              Work Description & Progress Log *
            </label>
            <textarea
              rows={3}
              required
              placeholder="e.g. Installed 12 solar panels on the mounting structure. Four panels remain. Electrical connection will be completed tomorrow."
              value={workDescription}
              onChange={(e) => setWorkDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500 outline-none resize-none"
            />
          </div>

          {/* Date & Hours Worked */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Work Date
              </label>
              <input
                type="date"
                value={workDate}
                onChange={(e) => setWorkDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Time Spent (Hours)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="24"
                value={hoursWorked}
                onChange={(e) => setHoursWorked(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500 outline-none"
              />
            </div>
          </div>

          {/* Photo Evidence Upload */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
                <Camera className="w-3.5 h-3.5 text-amber-500" />
                <span>Upload Site Photos & Evidence</span>
                {task.photoRequired && (
                  <span className="text-[10px] text-amber-500 font-bold">(Mandatory for completion)</span>
                )}
              </label>
              <span className="text-xs text-slate-400">{photos.length} uploaded</span>
            </div>

            <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-4 text-center hover:border-amber-500 transition-colors">
              <input
                type="file"
                id="photoInput"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
              <label htmlFor="photoInput" className="cursor-pointer block">
                <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {compressing ? 'Processing & compressing photo...' : 'Click to take camera photo or upload image'}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">JPG, PNG supported (Optimized for fast mobile upload)</span>
              </label>
            </div>

            {/* Photo Previews */}
            {photos.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {photos.map((photo, i) => (
                  <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 group">
                    <img src={photo} alt="Upload preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(i)}
                      className="absolute top-1 right-1 p-0.5 bg-rose-600 text-white rounded-full opacity-80 hover:opacity-100"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Previous Updates History (Preserves history) */}
          {previousUpdates.length > 0 && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-500 block mb-2">
                Previous Submissions ({previousUpdates.length}):
              </span>
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {previousUpdates.map((u) => (
                  <div key={u.id} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-[11px] border border-slate-200 dark:border-slate-800">
                    <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                      <span>{u.workerName} ({u.statusReported})</span>
                      <span className="text-slate-400 font-normal">{u.workDate}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">"{u.workDescription}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Buttons */}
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
              className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-md shadow-amber-500/20"
            >
              {submitting ? (
                <span>Submitting...</span>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Submit Work Update</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
