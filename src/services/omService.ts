import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { db, DEFAULT_COMPANY_ID, sanitizeFirestoreData } from '../lib/firebase';
import { OMProject, OMActivityRecord } from '../types';

export const subscribeToOMProjects = (
  companyId: string = DEFAULT_COMPANY_ID,
  callback: (projects: OMProject[]) => void,
  onError?: (err: Error) => void
) => {
  const q = query(collection(db, 'omProjects'), where('companyId', '==', companyId));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: OMProject[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...(d.data() as Omit<OMProject, 'id'>) });
      });
      list.sort((a, b) => b.capacityKw - a.capacityKw);
      callback(list);
    },
    (error) => {
      console.warn('OM projects subscription notice:', error.message);
      if (onError) onError(error);
      callback([]);
    }
  );
};

export const createOMProject = async (
  project: Omit<OMProject, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  const projectId = `om-${Date.now()}`;
  const newProject: OMProject = {
    ...project,
    id: projectId,
    companyId: project.companyId || DEFAULT_COMPANY_ID,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'omProjects', projectId), sanitizeFirestoreData(newProject));
    return projectId;
  } catch (err) {
    console.error('Failed to create OM project:', err);
    return projectId;
  }
};

export const updateOMProject = async (
  id: string,
  updates: Partial<OMProject>
): Promise<void> => {
  try {
    await updateDoc(doc(db, 'omProjects', id), sanitizeFirestoreData({
      ...updates,
      updatedAt: new Date().toISOString(),
    }));
  } catch (err) {
    console.error('Failed to update OM project:', err);
  }
};

export const deleteOMProject = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'omProjects', id));
  } catch (err) {
    console.error('Failed to delete OM project:', err);
    throw err;
  }
};

export const subscribeToOMActivities = (
  companyId: string = DEFAULT_COMPANY_ID,
  callback: (activities: OMActivityRecord[]) => void,
  onError?: (err: Error) => void
) => {
  const q = query(collection(db, 'omActivities'), where('companyId', '==', companyId));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: OMActivityRecord[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...(d.data() as Omit<OMActivityRecord, 'id'>) });
      });
      list.sort((a, b) => b.activityDate.localeCompare(a.activityDate));
      callback(list);
    },
    (error) => {
      console.warn('OM activities subscription notice:', error.message);
      if (onError) onError(error);
      callback([]);
    }
  );
};

export const logOMActivity = async (
  activity: Omit<OMActivityRecord, 'id' | 'createdAt'>
): Promise<string> => {
  const actId = `om-act-${Date.now()}`;
  const newRecord: OMActivityRecord = {
    ...activity,
    id: actId,
    companyId: activity.companyId || DEFAULT_COMPANY_ID,
    createdAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'omActivities', actId), sanitizeFirestoreData(newRecord));
    return actId;
  } catch (err) {
    console.error('Failed to log OM activity:', err);
    return actId;
  }
};

export const deleteOMActivity = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'omActivities', id));
  } catch (err) {
    console.error('Failed to delete OM activity:', err);
    throw err;
  }
};
