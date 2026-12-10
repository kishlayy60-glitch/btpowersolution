import React, { useState } from 'react';
import { X, Wrench, CheckCircle, AlertCircle } from 'lucide-react';
import { OMProject, AMCContractType, VisitFrequency, UserProfile } from '../../types';
import { createOMProject } from '../../services/omService';
import { useAuth } from '../../context/AuthContext';

interface CreateOMModalProps {
  isOpen: boolean;
  onClose: () => void;
  workers: UserProfile[];
}

export const CreateOMModal: React.FC<CreateOMModalProps> = ({
  isOpen,
  onClose,
  workers,
}) => {
  const { profile } = useAuth();
  const [siteName, setSiteName] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [location, setLocation] = useState('');
  const [capacityKw, setCapacityKw] = useState('50.0');
  const [annualCost, setAnnualCost] = useState('75000');
  const [contractType, setContractType] = useState<AMCContractType>('comprehensive_amc');
  const [visitFrequency, setVisitFrequency] = useState<VisitFrequency>('monthly');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0]
  );
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<string[]>([]);
  const [inverterSpecs, setInverterSpecs] = useState('50kW String Inverter');
  const [panelCount, setPanelCount] = useState('110');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const toggleWorker = (id: string) => {
    setSelectedWorkerIds((prev) =>
      prev.includes(id) ? prev.filter((w) => w !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteName.trim() || !clientName.trim() || !location.trim()) {
      setErrorMessage('Please provide site name, client name, and installation location.');
      return;
    }

    const costNum = parseFloat(annualCost);
    if (isNaN(costNum) || costNum <= 0) {
      setErrorMessage('Please enter a valid Annual Maintenance Cost (₹).');
      return;
    }

    const totalVisits = visitFrequency === 'monthly' ? 12 : visitFrequency === 'bi_monthly' ? 6 : 4;
    const assignedNames = workers
      .filter((w) => selectedWorkerIds.includes(w.uid))
      .map((w) => w.displayName);

    setSubmitting(true);
    try {
      await createOMProject({
        companyId: profile?.companyId || 'solar-corp-india',
        siteName: siteName.trim(),
        clientName: clientName.trim(),
        clientPhone: clientPhone.trim() || '',
        location: location.trim(),
        capacityKw: parseFloat(capacityKw) || 10,
        contractType,
        annualCost: costNum,
        startDate,
        endDate,
        status: 'active',
        visitFrequency,
        totalVisitsPerYear: totalVisits,
        completedVisits: 0,
        assignedWorkerIds: selectedWorkerIds,
        assignedWorkerNames: assignedNames,
        inverterSpecs: inverterSpecs.trim() || '',
        panelCount: parseInt(panelCount) || 0,
        nextVisitDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        notes: notes.trim() || '',
      });

      onClose();
    } catch (err) {
      console.error('Failed to create AMC project:', err);
      setErrorMessage('Failed to create AMC contract.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl animate-scaleUp my-8">
        <div className="bg-slate-900 p-5 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg">New O&M AMC Contract</h3>
              <p className="text-xs text-slate-400">Add solar plant Annual Maintenance Contract (AMC)</p>
            </div>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Site / Plant Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Torrent Pharmaceuticals Plant — Site 1"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Client Name / Company *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Torrent Pharma Ltd"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Client Phone
              </label>
              <input
                type="text"
                placeholder="+91 98250 88771"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Plant Location / Address *
              </label>
              <input
                type="text"
                required
                placeholder="Plot 310, GIDC Sarigam, Gujarat"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Capacity (kW) *
              </label>
              <input
                type="number"
                step="0.5"
                required
                value={capacityKw}
                onChange={(e) => setCapacityKw(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Annual Maintenance Cost (₹ / Year) *
              </label>
              <input
                type="number"
                required
                placeholder="e.g. 75000"
                value={annualCost}
                onChange={(e) => setAnnualCost(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-emerald-600 dark:text-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                AMC Contract Type
              </label>
              <select
                value={contractType}
                onChange={(e) => setContractType(e.target.value as AMCContractType)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                <option value="comprehensive_amc">Comprehensive AMC (Parts + Labor)</option>
                <option value="non_comprehensive">Non-Comprehensive (Service Only)</option>
                <option value="preventive_only">Preventive Maintenance Only</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Maintenance Frequency
              </label>
              <select
                value={visitFrequency}
                onChange={(e) => setVisitFrequency(e.target.value as VisitFrequency)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                <option value="monthly">Monthly (12 visits / yr)</option>
                <option value="bi_monthly">Bi-Monthly (6 visits / yr)</option>
                <option value="quarterly">Quarterly (4 visits / yr)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                AMC Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                AMC Expiry / Renewal Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          {/* Assigned Technicians */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Assigned O&M Technicians
            </label>
            <div className="grid grid-cols-2 gap-2">
              {workers.length === 0 ? (
                <p className="text-xs text-slate-400 col-span-2 italic py-1">
                  No workers registered yet. You can assign technicians later.
                </p>
              ) : (
                workers.map((worker) => {
                  const isSelected = selectedWorkerIds.includes(worker.uid);
                  return (
                    <button
                      type="button"
                      key={worker.uid}
                      onClick={() => toggleWorker(worker.uid)}
                      className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold'
                          : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div>{worker.displayName}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{worker.specialty}</div>
                    </button>
                  );
                })
              )}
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
              {submitting ? 'Creating...' : 'Save AMC Contract'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
