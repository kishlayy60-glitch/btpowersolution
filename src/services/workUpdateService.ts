import {
  collection,
  doc,
  setDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db, DEFAULT_COMPANY_ID, sanitizeFirestoreData } from '../lib/firebase';
import { WorkUpdate, TaskStatus } from '../types';
import { updateTask } from './taskService';
import { logActivity } from './activityLogService';
import { createNotification } from './notificationService';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';

export const submitWorkUpdate = async (params: {
  companyId?: string;
  projectId: string;
  projectName?: string;
  taskId: string;
  taskTitle?: string;
  workerId: string;
  workerName: string;
  statusReported: TaskStatus;
  workDescription: string;
  completionPercentage?: number;
  hoursWorked?: number;
  attachmentUrls?: string[];
  workDate?: string;
}): Promise<string> => {
  const updateId = `upd-${Date.now()}`;
  const now = new Date();
  const todayStr = params.workDate || now.toISOString().split('T')[0];

  const workUpdate: WorkUpdate = {
    id: updateId,
    companyId: params.companyId || DEFAULT_COMPANY_ID,
    projectId: params.projectId,
    projectName: params.projectName,
    taskId: params.taskId,
    taskTitle: params.taskTitle,
    workerId: params.workerId,
    workerName: params.workerName,
    statusReported: params.statusReported,
    workDescription: params.workDescription,
    completionPercentage: params.completionPercentage ?? (params.statusReported === 'completed' ? 100 : 0),
    hoursWorked: params.hoursWorked ?? 0,
    attachmentUrls: params.attachmentUrls || [],
    workDate: todayStr,
    createdAt: now.toISOString(),
  };

  try {
    // 1. Record the immutable work update log in Firestore
    await setDoc(doc(db, 'workUpdates', updateId), sanitizeFirestoreData(workUpdate));

    // 2. Update task status and partial progress
    try {
      const taskUpdates: Record<string, any> = {
        status: params.statusReported,
        updatedAt: now.toISOString(),
      };
      if (params.completionPercentage !== undefined) {
        taskUpdates.partialProgress = params.completionPercentage;
      } else if (params.statusReported === 'completed') {
        taskUpdates.partialProgress = 100;
      }
      await updateTask(params.taskId, params.projectId, taskUpdates);
    } catch (taskErr) {
      console.warn('Task status update warning:', taskErr);
    }

    // 3. Log activity (non-critical)
    try {
      await logActivity({
        companyId: workUpdate.companyId,
        projectId: params.projectId,
        taskId: params.taskId,
        actorId: params.workerId,
        actorName: params.workerName,
        actorRole: 'worker',
        action: 'submit_work_update',
        details: `${params.workerName} updated "${params.taskTitle || 'Task'}" to ${params.statusReported.toUpperCase()}: "${params.workDescription.substring(0, 80)}..."`,
      });
    } catch (actErr) {
      console.warn('Activity log notice:', actErr);
    }

    // 4. Notify boss (non-critical)
    try {
      await createNotification({
        companyId: workUpdate.companyId,
        userId: 'boss-kishlay',
        title: `Daily Update: ${params.taskTitle || 'Task'}`,
        message: `${params.workerName} submitted report (${params.statusReported}) with ${params.attachmentUrls?.length || 0} photos.`,
        type: 'update_submitted',
        link: `/projects/${params.projectId}`,
      });
    } catch (notifErr) {
      console.warn('Notification notice:', notifErr);
    }

    return updateId;
  } catch (error: any) {
    console.error('Work update submission error:', error);
    try {
      handleFirestoreError(error, OperationType.WRITE, `workUpdates/${updateId}`);
    } catch {
      // Re-throw with message so caller can display it
      throw new Error(error?.message || 'Failed to write work update to Firestore');
    }
    return updateId;
  }
};

export const subscribeToWorkUpdates = (
  projectId?: string,
  callback?: (updates: WorkUpdate[]) => void,
  companyId: string = DEFAULT_COMPANY_ID
) => {
  let q;
  if (projectId) {
    q = query(collection(db, 'workUpdates'), where('projectId', '==', projectId));
  } else {
    q = query(collection(db, 'workUpdates'), where('companyId', '==', companyId));
  }

  return onSnapshot(
    q,
    (snapshot) => {
      const updates: WorkUpdate[] = [];
      snapshot.forEach((docSnap) => {
        updates.push({ id: docSnap.id, ...(docSnap.data() as Omit<WorkUpdate, 'id'>) });
      });
      updates.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      if (callback) callback(updates);
    },
    (error) => {
      console.warn('Work updates subscription notice:', error.message);
      if (callback) callback([]);
    }
  );
};
