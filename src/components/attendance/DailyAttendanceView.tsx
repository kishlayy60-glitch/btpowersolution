import React, { useState, useMemo } from 'react';
import {
  CalendarCheck,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  UserCheck,
  Filter,
  Save,
  Download,
  AlertCircle,
  HardHat,
  Sparkles,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { AttendanceRecord, AttendanceStatus, UserProfile } from '../../types';
import { markAttendanceRecord, computeAttendanceSummary } from '../../services/attendanceService';
import { useAuth } from '../../context/AuthContext';

interface DailyAttendanceViewProps {
  workers: UserProfile[];
  attendanceRecords: AttendanceRecord[];
}

export const DailyAttendanceView: React.FC<DailyAttendanceViewProps> = ({
  workers,
  attendanceRecords,
}) => {
  const { profile, isBoss, isWorker } = useAuth();
  const todayStr = new Date().toISOString().split('T')[0];

  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedWorkerFilter, setSelectedWorkerFilter] = useState<string>('all');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);

  // Relevant workers for attendance:
  // If worker is logged in, ONLY their profile is relevant
  const authorizedWorkers = useMemo(() => {
    if (isWorker && profile) {
      return workers.filter((w) => w.uid === profile.uid);
    }
    return workers;
  }, [workers, isWorker, profile]);

  // Format current time as default (e.g. 09:00 AM)
  const defaultCheckInTime = useMemo(() => {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }, []);

  // Form attendance state
  const [formAttendance, setFormAttendance] = useState<{
    [workerId: string]: {
      status: AttendanceStatus;
      siteAssigned: string;
      notes: string;
      checkInTime: string;
      checkOutTime: string;
    };
  }>({});

  // Initialize or update form attendance state when workers or selected date changes
  React.useEffect(() => {
    const initial: any = {};
    for (const w of authorizedWorkers) {
      const existing = attendanceRecords.find(
        (r) => r.workerId === w.uid && r.date === selectedDate
      );
      initial[w.uid] = {
        status: existing?.status || 'present',
        siteAssigned: existing?.siteAssigned || 'Solar Installation Site A',
        notes: existing?.notes || 'Regular full day shift',
        checkInTime: existing?.checkInTime || defaultCheckInTime,
        checkOutTime: existing?.checkOutTime || '05:30 PM',
      };
    }
    setFormAttendance(initial);
  }, [authorizedWorkers, selectedDate, defaultCheckInTime, attendanceRecords]);

  const handleStatusChange = (workerId: string, status: AttendanceStatus) => {
    setFormAttendance((prev) => ({
      ...prev,
      [workerId]: {
        ...prev[workerId],
        status,
        checkInTime: status === 'present' || status === 'half_day' ? (prev[workerId]?.checkInTime || defaultCheckInTime) : '',
        checkOutTime: status === 'present' ? (prev[workerId]?.checkOutTime || '05:30 PM') : '',
      },
    }));
  };

  const handleFieldChange = (workerId: string, field: string, value: string) => {
    setFormAttendance((prev) => ({
      ...prev,
      [workerId]: {
        ...prev[workerId],
        [field]: value,
      },
    }));
  };

  const markAllPresent = () => {
    const updated = { ...formAttendance };
    for (const w of authorizedWorkers) {
      updated[w.uid] = {
        ...updated[w.uid],
        status: 'present',
        notes: 'Marked present on full shift',
      };
    }
    setFormAttendance(updated);
  };

  const handleSaveAttendance = async () => {
    setSaving(true);
    setSaveSuccessMsg('');
    try {
      for (const worker of authorizedWorkers) {
        const data = formAttendance[worker.uid];
        if (data) {
          await markAttendanceRecord({
            companyId: profile?.companyId || 'solar-corp-india',
            workerId: worker.uid,
            workerName: worker.displayName,
            date: selectedDate,
            status: data.status,
            siteAssigned: data.siteAssigned || '',
            checkInTime: data.status === 'present' || data.status === 'half_day' ? (data.checkInTime || defaultCheckInTime) : '',
            checkOutTime: data.status === 'present' ? (data.checkOutTime || '05:30 PM') : '',
            notes: data.notes || '',
            markedBy: profile?.displayName || 'User',
          });
        }
      }
      setSaveSuccessMsg(`Attendance for ${selectedDate} saved successfully!`);
      setTimeout(() => setSaveSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Save attendance error:', err);
    } finally {
      setSaving(false);
    }
  };

  // "Kitne din aaye kitne din nahi aaye" Attendance Summary calculations
  const attendanceSummaries = useMemo(() => {
    return computeAttendanceSummary(authorizedWorkers, attendanceRecords);
  }, [authorizedWorkers, attendanceRecords]);

  // Today's attendance counts
  const todayRecords = useMemo(() => {
    return attendanceRecords.filter((r) => r.date === selectedDate && (isBoss || r.workerId === profile?.uid));
  }, [attendanceRecords, selectedDate, isBoss, profile?.uid]);

  const presentCount = todayRecords.filter((r) => r.status === 'present').length;
  const absentCount = todayRecords.filter((r) => r.status === 'absent').length;
  const halfDayCount = todayRecords.filter((r) => r.status === 'half_day').length;
  const leaveCount = todayRecords.filter((r) => r.status === 'leave').length;

  // Filter historical records (Strictly personal if worker)
  const filteredHistory = useMemo(() => {
    return attendanceRecords.filter((r) => {
      if (isWorker && r.workerId !== profile?.uid) {
        return false;
      }
      if (isBoss && selectedWorkerFilter !== 'all' && r.workerId !== selectedWorkerFilter) {
        return false;
      }
      return true;
    });
  }, [attendanceRecords, isWorker, isBoss, profile?.uid, selectedWorkerFilter]);

  // Export Attendance to CSV
  const handleExportCSV = () => {
    const headers = [
      'Date',
      'Worker Name',
      'Status',
      'Site Assigned',
      'Check In Time',
      'Check Out Time',
      'Notes',
    ];
    const rows = filteredHistory.map((r) => [
      r.date,
      `"${r.workerName.replace(/"/g, '""')}"`,
      r.status.toUpperCase(),
      `"${(r.siteAssigned || '').replace(/"/g, '""')}"`,
      r.checkInTime || '',
      r.checkOutTime || '',
      `"${(r.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `BTpowersolution_Attendance_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-6 rounded-2xl border border-slate-700/60 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
              <CalendarCheck className="w-4 h-4" />
              <span>BTpowersolution Field Operations</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {isWorker ? `Daily Attendance — ${profile?.displayName}` : 'Daily Worker Attendance & Shift Log'}
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
              {isWorker
                ? 'Check in for your daily site shift, record your site location and log work hours.'
                : 'Track daily attendance, shift check-ins, site locations, and kitne din aaye / nahi aaye statistics.'}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 transition-colors flex items-center space-x-1.5 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* "Kitne Din Aaye / Kitne Din Nahi Aaye" Summary Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <UserCheck className="w-5 h-5 text-emerald-500" />
              <span>Worker Attendance Statistics (Kitne Din Aaye / Kitne Din Nahi Aaye)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isWorker
                ? 'Your personal attendance record and working days breakdown.'
                : 'Monthly attendance breakdown for each field technician.'}
            </p>
          </div>
        </div>

        {authorizedWorkers.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-center text-slate-400 text-xs">
            No technicians registered in the system yet. Please add workers in the Crew & Workers tab.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {attendanceSummaries.map((summary) => (
              <div
                key={summary.workerId}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-emerald-500 p-0.5 shadow-sm">
                      <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center font-bold text-white text-xs">
                        {summary.workerName[0] || 'W'}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white">{summary.workerName}</h4>
                      <p className="text-[10px] text-slate-400">Solar Technician</p>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-black px-2 py-0.5 rounded-lg ${
                      summary.attendancePercent >= 85
                        ? 'bg-emerald-500/20 text-emerald-500'
                        : summary.attendancePercent >= 70
                        ? 'bg-amber-500/20 text-amber-500'
                        : 'bg-rose-500/20 text-rose-500'
                    }`}
                  >
                    {summary.attendancePercent}%
                  </span>
                </div>

                {/* Kitne din aaye / nahi aaye statistics */}
                <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-100 dark:border-slate-800">
                  <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 text-center">
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold block">
                      Kitne Din Aaye (Present)
                    </span>
                    <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                      {summary.daysPresent} Din
                    </span>
                  </div>

                  <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-center">
                    <span className="text-[10px] text-rose-700 dark:text-rose-400 font-semibold block">
                      Nahi Aaye (Absent)
                    </span>
                    <span className="text-base font-black text-rose-600 dark:text-rose-400">
                      {summary.daysAbsent} Din
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1">
                  <span>Half Days: <strong className="text-amber-500">{summary.halfDays}</strong></span>
                  <span>Approved Leaves: <strong className="text-blue-500">{summary.leaveDays}</strong></span>
                  <span>Total: <strong>{summary.totalDays}</strong></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Date Selector & Daily Attendance Form */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <Calendar className="w-5 h-5 text-amber-500" />
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {isWorker ? 'Check-in Shift for Date' : 'Mark Daily Attendance'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select date and submit attendance status & assigned site.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {isBoss && authorizedWorkers.length > 0 && (
              <button
                type="button"
                onClick={markAllPresent}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors"
              >
                Mark All Present
              </button>
            )}
          </div>
        </div>

        {saveSuccessMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center space-x-2">
            <Check className="w-4 h-4" />
            <span>{saveSuccessMsg}</span>
          </div>
        )}

        {/* Worker Row Cards */}
        {authorizedWorkers.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-xs">
            No technicians available. Please register workers first.
          </div>
        ) : (
          <div className="space-y-4">
            {authorizedWorkers.map((worker) => {
              const current = formAttendance[worker.uid] || {
                status: 'present',
                siteAssigned: 'Solar Installation Site A',
                notes: 'Full day shift',
                checkInTime: defaultCheckInTime,
                checkOutTime: '05:30 PM',
              };

              return (
                <div
                  key={worker.uid}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-emerald-500 p-0.5 shadow-sm">
                        <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center font-bold text-white text-xs">
                          {worker.displayName[0] || 'W'}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">{worker.displayName}</h4>
                        <p className="text-xs text-amber-500 font-medium">{worker.specialty || 'Technician'}</p>
                      </div>
                    </div>

                    {/* Status Buttons */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(['present', 'half_day', 'leave', 'absent'] as AttendanceStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleStatusChange(worker.uid, st)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                            current.status === st
                              ? st === 'present'
                                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                                : st === 'half_day'
                                ? 'bg-amber-500 text-slate-950 shadow-sm'
                                : st === 'leave'
                                ? 'bg-blue-500 text-white shadow-sm'
                                : 'bg-rose-500 text-white shadow-sm'
                              : 'bg-white dark:bg-slate-900 text-slate-500 hover:text-white border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {st.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Inputs for Site & Notes */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Site Location / Project
                      </label>
                      <input
                        type="text"
                        value={current.siteAssigned}
                        onChange={(e) => handleFieldChange(worker.uid, 'siteAssigned', e.target.value)}
                        placeholder="e.g. Torrent Pharma Site / Site A"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Check In Time
                      </label>
                      <input
                        type="text"
                        value={current.checkInTime}
                        onChange={(e) => handleFieldChange(worker.uid, 'checkInTime', e.target.value)}
                        placeholder="08:45 AM"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Work Shift Notes
                      </label>
                      <input
                        type="text"
                        value={current.notes}
                        onChange={(e) => handleFieldChange(worker.uid, 'notes', e.target.value)}
                        placeholder="Tasks accomplished during shift"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-none"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-end pt-3">
          <button
            onClick={handleSaveAttendance}
            disabled={saving || authorizedWorkers.length === 0}
            className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-bold text-xs flex items-center space-x-2 transition-all shadow-md shadow-emerald-500/20 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : `Save Attendance for ${selectedDate}`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
