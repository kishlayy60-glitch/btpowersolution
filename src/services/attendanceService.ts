import {
  collection,
  doc,
  setDoc,
  onSnapshot,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { db, DEFAULT_COMPANY_ID, sanitizeFirestoreData } from '../lib/firebase';
import { AttendanceRecord, AttendanceStatus, UserProfile } from '../types';
import { INITIAL_ATTENDANCE } from '../data/initialData';

export const subscribeToAttendance = (
  companyId: string = DEFAULT_COMPANY_ID,
  callback: (records: AttendanceRecord[]) => void,
  onError?: (err: Error) => void
) => {
  const q = query(collection(db, 'attendance'), where('companyId', '==', companyId));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: AttendanceRecord[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) });
      });
      list.sort((a, b) => b.date.localeCompare(a.date));
      callback(list);
    },
    (error) => {
      console.warn('Attendance subscription notice:', error.message);
      if (onError) onError(error);
      callback([]);
    }
  );
};

export const markAttendanceRecord = async (
  record: Omit<AttendanceRecord, 'id' | 'updatedAt'>
): Promise<string> => {
  const recordId = `att-${record.workerId}-${record.date}`;
  const fullRecord: AttendanceRecord = {
    ...record,
    id: recordId,
    companyId: record.companyId || DEFAULT_COMPANY_ID,
    updatedAt: new Date().toISOString(),
  };

  try {
    const cleanPayload = sanitizeFirestoreData(fullRecord);
    await setDoc(doc(db, 'attendance', recordId), cleanPayload);
    return recordId;
  } catch (err) {
    console.error('Failed to mark attendance:', err);
    return recordId;
  }
};

export interface WorkerAttendanceSummary {
  workerId: string;
  workerName: string;
  totalDays: number;
  daysPresent: number;
  daysAbsent: number;
  halfDays: number;
  leaveDays: number;
  attendancePercent: number;
}

export const computeAttendanceSummary = (
  workers: UserProfile[],
  records: AttendanceRecord[],
  monthPrefix?: string // e.g. '2026-10'
): WorkerAttendanceSummary[] => {
  return workers.map((worker) => {
    const workerRecords = records.filter(
      (r) => r.workerId === worker.uid && (!monthPrefix || r.date.startsWith(monthPrefix))
    );

    let daysPresent = 0;
    let daysAbsent = 0;
    let halfDays = 0;
    let leaveDays = 0;

    for (const r of workerRecords) {
      if (r.status === 'present') daysPresent += 1;
      else if (r.status === 'absent') daysAbsent += 1;
      else if (r.status === 'half_day') halfDays += 1;
      else if (r.status === 'leave') leaveDays += 1;
    }

    const workingDaysCount = daysPresent + daysAbsent + halfDays + leaveDays;
    // Count half day as 0.5 attendance
    const effectiveDays = daysPresent + halfDays * 0.5;
    const attendancePercent =
      workingDaysCount > 0 ? Math.round((effectiveDays / (daysPresent + daysAbsent + halfDays)) * 100) : 0;

    return {
      workerId: worker.uid,
      workerName: worker.displayName,
      totalDays: workingDaysCount,
      daysPresent,
      daysAbsent,
      halfDays,
      leaveDays,
      attendancePercent: isNaN(attendancePercent) ? 0 : Math.min(100, attendancePercent),
    };
  });
};
