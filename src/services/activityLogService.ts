import {
  collection,
  doc,
  setDoc,
  onSnapshot,
  query,
  where,
  limit,
} from 'firebase/firestore';
import { db, DEFAULT_COMPANY_ID } from '../lib/firebase';
import { ActivityLog } from '../types';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';

export const logActivity = async (
  entry: Omit<ActivityLog, 'id' | 'createdAt'>
): Promise<string> => {
  const logId = `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const activity: ActivityLog = {
    ...entry,
    id: logId,
    companyId: entry.companyId || DEFAULT_COMPANY_ID,
    createdAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'activityLogs', logId), activity);
    return logId;
  } catch (error) {
    console.warn('Activity log error:', error);
    return logId;
  }
};

export const subscribeToActivityLogs = (
  projectId?: string,
  callback?: (logs: ActivityLog[]) => void,
  companyId: string = DEFAULT_COMPANY_ID
) => {
  let q;
  if (projectId) {
    q = query(
      collection(db, 'activityLogs'),
      where('projectId', '==', projectId),
      limit(50)
    );
  } else {
    q = query(
      collection(db, 'activityLogs'),
      where('companyId', '==', companyId),
      limit(50)
    );
  }

  return onSnapshot(
    q,
    (snapshot) => {
      const logs: ActivityLog[] = [];
      snapshot.forEach((docSnap) => {
        logs.push({ id: docSnap.id, ...(docSnap.data() as Omit<ActivityLog, 'id'>) });
      });
      logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      if (callback) callback(logs);
    },
    (error) => {
      console.warn('Activity logs listener notice:', error);
    }
  );
};
