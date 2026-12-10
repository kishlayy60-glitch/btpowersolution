import React, { useState } from 'react';
import {
  ShieldCheck,
  HardHat,
  Eye,
  EyeOff,
  Zap,
  Lock,
  User,
  ArrowRight,
  AlertCircle,
  X,
  Phone,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  canDismiss?: boolean;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, canDismiss = true }) => {
  const { loginAsAdmin, loginAsWorker, profile, allWorkers } = useAuth();

  const [activeTab, setActiveTab] = useState<'admin' | 'worker'>('admin');

  // Admin form state
  const [adminIdentifier, setAdminIdentifier] = useState('kishlayy60@gmail.com');
  const [adminPassword, setAdminPassword] = useState('Admin@BTPower2026');
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  // Worker form state
  const [workerIdentifier, setWorkerIdentifier] = useState('');
  const [workerPassword, setWorkerPassword] = useState('');
  const [showWorkerPassword, setShowWorkerPassword] = useState(false);

  // UI state
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    try {
      const res = await loginAsAdmin(adminPassword, adminIdentifier);
      if (!res.success) {
        setErrorMessage(res.error || 'Admin login failed.');
      } else {
        onClose();
      }
    } catch {
      setErrorMessage('Unexpected login error. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWorkerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!workerIdentifier.trim() || !workerPassword.trim()) {
      setErrorMessage('Please enter both username/mobile and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await loginAsWorker(workerIdentifier, workerPassword);
      if (!res.success) {
        setErrorMessage(res.error || 'Worker login failed.');
      } else {
        onClose();
      }
    } catch {
      setErrorMessage('Unexpected login error. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl text-white relative animate-scaleUp">
        {/* Close Button if user is already logged in */}
        {canDismiss && profile && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors z-10"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Top Header Branding */}
        <div className="p-6 bg-gradient-to-b from-slate-800/90 to-slate-900 border-b border-slate-800 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-emerald-500 p-0.5 shadow-lg shadow-emerald-950/50 mb-3">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Zap className="w-7 h-7 text-amber-400" />
            </div>
          </div>
          <h2 className="text-2xl font-black tracking-tight bg-gradient-to-r from-white via-amber-200 to-emerald-400 bg-clip-text text-transparent">
            BTpowersolution
          </h2>
          <p className="text-xs text-slate-400 mt-1">Solar Installation EPC & AMC Management Portal</p>

          {/* Role Tabs */}
          <div className="grid grid-cols-2 gap-2 mt-6 p-1.5 bg-slate-950/80 rounded-2xl border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setActiveTab('admin');
                setErrorMessage('');
              }}
              className={`flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'admin'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Login</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('worker');
                setErrorMessage('');
              }}
              className={`flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'worker'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <HardHat className="w-4 h-4" />
              <span>Worker Login</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {errorMessage && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {activeTab === 'admin' ? (
            /* ADMIN LOGIN FORM */
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Admin Email / Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={adminIdentifier}
                    onChange={(e) => setAdminIdentifier(e.target.value)}
                    placeholder="kishlayy60@gmail.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs text-white placeholder-slate-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Admin Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showAdminPassword ? 'text' : 'password'}
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs text-white placeholder-slate-500 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPassword(!showAdminPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
                  >
                    {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-400">
                <p className="font-semibold text-emerald-400 mb-0.5">Admin Security:</p>
                Admin has full permissions to create projects, set percentage tasks, register workers, and view daily site reports.
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
              >
                <span>{submitting ? 'Verifying...' : 'Log In as Admin'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            /* WORKER LOGIN FORM */
            <form onSubmit={handleWorkerSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Worker Username / Mobile / Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={workerIdentifier}
                    onChange={(e) => setWorkerIdentifier(e.target.value)}
                    placeholder="e.g. amit_sharma or 9876543210"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs text-white placeholder-slate-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Worker Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showWorkerPassword ? 'text' : 'password'}
                    required
                    value={workerPassword}
                    onChange={(e) => setWorkerPassword(e.target.value)}
                    placeholder="Password provided by Admin"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs text-white placeholder-slate-500 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowWorkerPassword(!showWorkerPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
                  >
                    {showWorkerPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-400">
                <p className="font-semibold text-amber-400 mb-0.5">Technician Privacy:</p>
                When logged in as a worker, you only see the installation tasks & AMC sites assigned directly to you. Other workers' tasks and private company budgets are hidden.
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-slate-950 font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
              >
                <span>{submitting ? 'Verifying...' : 'Log In as Field Worker'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {allWorkers.length === 0 && (
                <p className="text-[11px] text-center text-slate-500 mt-2">
                  No workers registered yet. Please log in as Admin first to add workers and assign passwords.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
