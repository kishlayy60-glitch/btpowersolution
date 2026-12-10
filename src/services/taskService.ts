import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { db, DEFAULT_COMPANY_ID, sanitizeFirestoreData } from '../lib/firebase';
import { Task, TaskStatus } from '../types';
import { recalculateAndSaveProjectProgress } from './projectService';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';

import { INITIAL_TASKS } from '../data/initialData';

export const subscribeToProjectTasks = (
  projectId: string,
  callback: (tasks: Task[]) => void,
  onError?: (err: Error) => void
) => {
  const q = query(collection(db, 'tasks'), where('projectId', '==', projectId));

  return onSnapshot(
    q,
    (snapshot) => {
      const tasks: Task[] = [];
      snapshot.forEach((docSnap) => {
        tasks.push({ id: docSnap.id, ...(docSnap.data() as Omit<Task, 'id'>) });
      });
      tasks.sort((a, b) => (a.order || 0) - (b.order || 0));
      callback(tasks);
    },
    (error) => {
      console.warn('Project tasks subscription notice:', error.message);
      if (onError) onError(error);
      callback([]);
    }
  );
};

export const subscribeToWorkerTasks = (
  workerId: string,
  callback: (tasks: Task[]) => void,
  onError?: (err: Error) => void
) => {
  const q = query(
    collection(db, 'tasks'),
    where('assignedWorkerIds', 'array-contains', workerId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const tasks: Task[] = [];
      snapshot.forEach((docSnap) => {
        tasks.push({ id: docSnap.id, ...(docSnap.data() as Omit<Task, 'id'>) });
      });
      tasks.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
      callback(tasks);
    },
    (error) => {
      console.warn('Worker tasks subscription notice:', error.message);
      if (onError) onError(error);
      callback([]);
    }
  );
};

export const subscribeToAllTasks = (
  companyId: string = DEFAULT_COMPANY_ID,
  callback: (tasks: Task[]) => void,
  onError?: (err: Error) => void
) => {
  const q = query(collection(db, 'tasks'), where('companyId', '==', companyId));

  return onSnapshot(
    q,
    (snapshot) => {
      const tasks: Task[] = [];
      snapshot.forEach((docSnap) => {
        tasks.push({ id: docSnap.id, ...(docSnap.data() as Omit<Task, 'id'>) });
      });
      callback(tasks);
    },
    (error) => {
      console.warn('All tasks subscription notice:', error.message);
      if (onError) onError(error);
      callback([]);
    }
  );
};

export const createTask = async (
  taskData: Omit<Task, 'id' | 'updatedAt'>,
  userId: string
): Promise<string> => {
  const taskId = `task-${Date.now()}`;
  const newTask: Task = {
    ...taskData,
    id: taskId,
    companyId: taskData.companyId || DEFAULT_COMPANY_ID,
    createdBy: userId,
    updatedAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'tasks', taskId), sanitizeFirestoreData(newTask));
    // Recalculate project progress
    await recalculateAndSaveProjectProgress(taskData.projectId);
    return taskId;
  } catch (error) {
    console.error('Task creation error:', error);
    try {
      handleFirestoreError(error, OperationType.CREATE, `tasks/${taskId}`);
    } catch {
      // Ignored to avoid breaking UI flow
    }
    return taskId;
  }
};

export const updateTask = async (
  taskId: string,
  projectId: string,
  updates: Partial<Task>
): Promise<void> => {
  try {
    const taskRef = doc(db, 'tasks', taskId);
    // Use setDoc with merge: true so update succeeds safely even if record was pending sync
    await setDoc(
      taskRef,
      sanitizeFirestoreData({
        ...updates,
        updatedAt: new Date().toISOString(),
      }),
      { merge: true }
    );
    // Recalculate project progress if status, weight, or partialProgress changed
    if (
      updates.status !== undefined ||
      updates.weight !== undefined ||
      updates.partialProgress !== undefined
    ) {
      await recalculateAndSaveProjectProgress(projectId);
    }
  } catch (error) {
    console.error('Error updating task:', error);
    try {
      handleFirestoreError(error, OperationType.UPDATE, `tasks/${taskId}`);
    } catch {
      // don't break UI flow
    }
  }
};

export const deleteTask = async (taskId: string, projectId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'tasks', taskId));
    await recalculateAndSaveProjectProgress(projectId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `tasks/${taskId}`);
  }
};

export const reopenTask = async (taskId: string, projectId: string): Promise<void> => {
  try {
    const taskRef = doc(db, 'tasks', taskId);
    await setDoc(
      taskRef,
      {
        status: 'in_progress',
        partialProgress: 80,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
    await recalculateAndSaveProjectProgress(projectId);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `tasks/${taskId}`);
  }
};

export const getProjectTasksTotalWeight = async (projectId: string): Promise<number> => {
  try {
    const q = query(collection(db, 'tasks'), where('projectId', '==', projectId));
    const snap = await getDocs(q);
    let total = 0;
    snap.forEach((d) => {
      const data = d.data();
      total += Number(data.weight) || 0;
    });
    return total;
  } catch (err) {
    console.error('Error calculating total weight:', err);
    return 0;
  }
};
