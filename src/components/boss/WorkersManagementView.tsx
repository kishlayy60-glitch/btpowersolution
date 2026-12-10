import React, { useState } from 'react';
import {
  Users,
  HardHat,
  Phone,
  Mail,
  PlusCircle,
  X,
  ShieldCheck,
  Key,
  Copy,
  Check,
  Share2,
  Trash2,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ExternalLink,
  Wrench,
} from 'lucide-react';
import { UserProfile, Task, WorkUpdate } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface WorkersManagementViewProps {
  workers: UserProfile[];
  tasks: Task[];
  workUpdates: WorkUpdate[];
  onSwitchToWorker: (workerId: string) => void;
}

export const WorkersManagementView: React.FC<WorkersManagementViewProps> = ({
  workers,
  tasks,
  workUpdates,
  onSwitchToWorker,
}) => {
  const { createWorkerAccount, deleteWorkerAccount } = useAuth();

  // Create Worker Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [skillsInput, setSkillsInput] = useState('Solar Inverter Specialist, DC Wiring & Crimping');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Share Credentials Modal state
  const [createdWorkerCreds, setCreatedWorkerCreds] = useState<UserProfile | null>(null);
  const [copied, setCopied] = useState(false);

  // Password visibility map for worker cards
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});

  const togglePasswordVisibility = (uid: string) => {
    setVisiblePasswords((prev) => ({ ...prev, [uid]: !prev[uid] }));
  };

  // Helper to suggest username when typing name
  const handleNameChange = (val: string) => {
    setName(val);
    if (!username) {
      const slug = val
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '_')
        .replace(/_+/g, '_')
        .slice(0, 15);
      if (slug) {
        setUsername(`${slug}_solar`);
      }
    }
  };

  // Generate random safe password
  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let pass = 'BT@';
    for (let i = 0; i < 6; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(pass);
  };

  const handleCreateWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter worker full name.');
      return;
    }
    if (!username.trim()) {
      setErrorMsg('Please specify a login username for the worker.');
      return;
    }
    if (!password.trim() || password.length < 4) {
      setErrorMsg('Please set a password with at least 4 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const skillsArray = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const newUid = `worker-${Date.now()}`;
      const newWorker: Omit<UserProfile, 'createdAt'> = {
        uid: newUid,
        displayName: name.trim(),
        email: username.includes('@') ? username.trim() : `${username.trim()}@btpowersolution.local`,
        username: username.trim().toLowerCase(),
        password: password.trim(),
        role: 'worker',
        companyId: 'solar-corp-india',
        active: true,
        phone: phone.trim(),
        specialty: skillsInput.trim() || 'Solar Field Technician',
        skills: skillsArray.length > 0 ? skillsArray : ['Solar Installation', 'Electrical Wiring'],
      };

      const created = await createWorkerAccount(newWorker);
      setIsModalOpen(false);

      // Open the credential share dialog
      setCreatedWorkerCreds(created);

      // Reset form
      setName('');
      setPhone('+91 ');
      setUsername('');
      setPassword('');
      setSkillsInput('Solar Inverter Specialist, DC Wiring & Crimping');
    } catch (err) {
      console.error('Failed to create worker profile:', err);
      setErrorMsg('Error creating worker. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatShareMessage = (w: UserProfile) => {
    const currentOrigin = window.location.origin;
    return `⚡ *BTpowersolution Field Worker Login Access* ⚡\n\nHello *${w.displayName}*,\nHere are your login credentials for the BTpowersolution Field Operations portal:\n\n👤 *Username:* ${w.username || w.email}\n🔑 *Password:* ${w.password || 'N/A'}\n📱 *Mobile:* ${w.phone || 'N/A'}\n🛠️ *Skills:* ${w.skills?.join(', ') || w.specialty}\n\n🌐 *Portal URL:* ${currentOrigin}\n\nPlease login using the Worker Login tab to view your assigned daily tasks and punch your daily attendance.\n— BTpowersolution Admin`;
  };

  const handleCopyCredentials = (w: UserProfile) => {
    const text = formatShareMessage(w);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleWhatsAppShare = (w: UserProfile) => {
    const text = encodeURIComponent(formatShareMessage(w));
    const cleanPhone = (w.phone || '').replace(/\D/g, '');
    const url = cleanPhone.length >= 10
      ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${text}`
      : `https://api.whatsapp.com/send?text=${text}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 p-6 rounded-2xl border border-slate-700/60 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Control Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Field Worker & Crew Management
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
              Register your solar field technicians, set their login username and password, assign skills, and share access credentials securely.
            </p>
          </div>

          <button
            onClick={() => {
              generateRandomPassword();
              setIsModalOpen(true);
            }}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-emerald-500/20 shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Add Field Worker</span>
          </button>
        </div>
      </div>

      {/* Workers Grid or Empty State */}
      {workers.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-400 mx-auto flex items-center justify-center mb-4">
            <HardHat className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Field Workers Registered Yet</h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1 mb-6">
            Click "+ Add Field Worker" above to create technician accounts with custom usernames and passwords, assign skills, and share credentials directly via WhatsApp.
          </p>
          <button
            onClick={() => {
              generateRandomPassword();
              setIsModalOpen(true);
            }}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center space-x-2 shadow-md shadow-amber-500/20"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add First Worker Now</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {workers.map((worker) => {
            const assigned = tasks.filter((t) => t.assignedWorkerIds?.includes(worker.uid));
            const completed = assigned.filter((t) => t.status === 'completed').length;
            const inProgress = assigned.filter((t) => t.status === 'in_progress').length;
            const updates = workUpdates.filter((u) => u.workerId === worker.uid);
            const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
            const completionRate =
              assigned.length > 0 ? Math.round((completed / assigned.length) * 100) : 0;
            const isPasswordVisible = visiblePasswords[worker.uid];

            return (
              <div
                key={worker.uid}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top card header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 to-emerald-500 p-0.5 shadow-md shadow-emerald-900/20">
                        <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center font-bold text-white text-base">
                          {worker.displayName[0] || 'W'}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-bold text-base text-slate-900 dark:text-white">
                            {worker.displayName}
                          </h3>
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30">
                            Active
                          </span>
                        </div>
                        <p className="text-xs text-amber-500 font-medium">
                          {worker.specialty || 'Solar EPC Field Specialist'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-black text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                        {completionRate}% Done
                      </span>
                      <button
                        onClick={() => deleteWorkerAccount(worker.uid)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Delete Worker"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Skills tags */}
                  {worker.skills && worker.skills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {worker.skills.map((skill, i) => (
                        <span
                          key={i}
                          className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md font-medium border border-slate-200 dark:border-slate-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Credentials Box */}
                  <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center space-x-1.5">
                        <Key className="w-3.5 h-3.5 text-amber-500" />
                        <span>Username:</span>
                      </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-white bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded">
                        {worker.username || worker.email}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center space-x-1.5">
                        <Lock className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Password:</span>
                      </span>
                      <div className="flex items-center space-x-1.5">
                        <span className="font-mono font-bold text-slate-900 dark:text-white bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded">
                          {isPasswordVisible ? worker.password || '••••' : '••••••••'}
                        </span>
                        <button
                          type="button"
                          onClick={() => togglePasswordVisibility(worker.uid)}
                          className="p-1 text-slate-400 hover:text-white"
                          title="Show/Hide Password"
                        >
                          {isPasswordVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>

                    {worker.phone && (
                      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200 dark:border-slate-800">
                        <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center space-x-1.5">
                          <Phone className="w-3.5 h-3.5 text-blue-500" />
                          <span>Mobile:</span>
                        </span>
                        <span className="text-slate-700 dark:text-slate-300">{worker.phone}</span>
                      </div>
                    )}
                  </div>

                  {/* Quick KPI stats */}
                  <div className="grid grid-cols-4 gap-2 mt-4 text-center">
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Assigned</span>
                      <span className="text-sm font-black text-slate-900 dark:text-white">{assigned.length}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Completed</span>
                      <span className="text-sm font-black text-emerald-500">{completed}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">In Progress</span>
                      <span className="text-sm font-black text-amber-500">{inProgress}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Hours</span>
                      <span className="text-sm font-black text-blue-500">{totalHours}</span>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => handleCopyCredentials(worker)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors flex items-center space-x-1"
                      title="Copy credentials text"
                    >
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      <span>Copy</span>
                    </button>
                    <button
                      onClick={() => handleWhatsAppShare(worker)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-colors flex items-center space-x-1"
                      title="Share directly via WhatsApp"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>
                  </div>

                  <button
                    onClick={() => onSwitchToWorker(worker.uid)}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-sm flex items-center space-x-1.5"
                  >
                    <HardHat className="w-3.5 h-3.5" />
                    <span>View As Worker</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Worker Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-scaleUp my-8">
            <div className="bg-slate-900 p-5 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <HardHat className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Add Field Worker</h3>
                  <p className="text-xs text-slate-400">Create technician account & assign login credentials</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateWorker} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Worker Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar Verma"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98251 XXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Login Username *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ramesh_solar"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500 outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Set Login Password *
                  </label>
                  <button
                    type="button"
                    onClick={generateRandomPassword}
                    className="text-[11px] text-amber-500 hover:underline font-semibold"
                  >
                    Generate Random
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh@2026"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500 outline-none font-mono"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Worker will use this username and password to log in. You can share this via WhatsApp after saving.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Worker Skills & Specialty (Comma separated)
                </label>
                <input
                  type="text"
                  placeholder="Inverter Health Check, PV Module Clamping, Cable Splicing, Earthing"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end space-x-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs shadow-md shadow-emerald-500/20 disabled:opacity-50"
                >
                  {submitting ? 'Creating Worker...' : 'Create Worker & Get Credentials'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Share Credentials Success Modal */}
      {createdWorkerCreds && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl text-white animate-scaleUp p-6">
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mx-auto flex items-center justify-center mb-3">
                <Check className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black">Worker Account Created!</h3>
              <p className="text-xs text-slate-400 mt-1">
                Share these login credentials with <span className="text-white font-bold">{createdWorkerCreds.displayName}</span>
              </p>
            </div>

            <div className="mt-5 p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5 font-mono text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <span className="text-slate-400 font-sans">Name:</span>
                <span className="font-bold text-white font-sans">{createdWorkerCreds.displayName}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <span className="text-slate-400 font-sans">Mobile:</span>
                <span className="text-white">{createdWorkerCreds.phone}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <span className="text-amber-400 font-sans font-bold">Username:</span>
                <span className="bg-slate-800 px-2 py-0.5 rounded text-amber-300 font-bold">
                  {createdWorkerCreds.username}
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <span className="text-emerald-400 font-sans font-bold">Password:</span>
                <span className="bg-slate-800 px-2 py-0.5 rounded text-emerald-300 font-bold">
                  {createdWorkerCreds.password}
                </span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400 font-sans">Skills:</span>
                <span className="text-slate-300 font-sans truncate max-w-[200px]">
                  {createdWorkerCreds.skills?.join(', ')}
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                onClick={() => handleCopyCredentials(createdWorkerCreds)}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-all border border-slate-700"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied to Clipboard!' : 'Copy Credentials Message'}</span>
              </button>

              <button
                onClick={() => handleWhatsAppShare(createdWorkerCreds)}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-md shadow-emerald-500/20"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Direct on WhatsApp</span>
              </button>

              <button
                onClick={() => setCreatedWorkerCreds(null)}
                className="w-full py-2 text-slate-400 hover:text-white text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
