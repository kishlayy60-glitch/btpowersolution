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
import { Project, Task } from '../types';
import { INITIAL_PROJECT, INITIAL_TASKS } from '../data/initialData';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';

export const calculateProjectProgress = (tasks: Task[]): number => {
  if (!tasks || tasks.length === 0) return 0;

  let totalWeightedContribution = 0;

  for (const task of tasks) {
    const taskWeight = Number(task.weight) || 0;
    let completionFraction = 0;

    if (task.status === 'completed') {
      completionFraction = 1.0;
    } else if (task.status === 'in_progress') {
      // Support optional partial progress reporting (0-100%)
      if (typeof task.partialProgress === 'number' && task.partialProgress > 0) {
        completionFraction = Math.min(1.0, Math.max(0, task.partialProgress / 100));
      } else {
        completionFraction = 0.0;
      }
    } else {
      completionFraction = 0.0;
    }

    totalWeightedContribution += taskWeight * completionFraction;
  }

  return Math.min(100, Math.round(totalWeightedContribution * 10) / 10);
};

export const subscribeToProjects = (
  companyId: string = DEFAULT_COMPANY_ID,
  callback: (projects: Project[]) => void,
  onError?: (err: Error) => void
) => {
  const q = query(
    collection(db, 'projects'),
    where('companyId', '==', companyId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const projects: Project[] = [];
      snapshot.forEach((docSnap) => {
        projects.push({ id: docSnap.id, ...(docSnap.data() as Omit<Project, 'id'>) });
      });

      // Sort by creation date descending
      projects.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(projects);
    },
    (error) => {
      console.warn('Projects subscription notice:', error.message);
      if (onError) onError(error);
      callback([]);
    }
  );
};

export const createProject = async (
  projectData: Omit<Project, 'id' | 'createdAt' | 'weightedProgress' | 'createdBy'>,
  userId: string
): Promise<string> => {
  const projectId = `proj-${Date.now()}`;
  const newProject: Project = {
    ...projectData,
    id: projectId,
    companyId: projectData.companyId || DEFAULT_COMPANY_ID,
    weightedProgress: 0,
    createdBy: userId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'projects', projectId), sanitizeFirestoreData(newProject));
    return projectId;
  } catch (error) {
    console.error('Project creation error:', error);
    try {
      handleFirestoreError(error, OperationType.CREATE, `projects/${projectId}`);
    } catch {
      // Ignored to avoid breaking UI flow
    }
    return projectId;
  }
};

export const updateProject = async (
  projectId: string,
  updates: Partial<Project>
): Promise<void> => {
  try {
    const projectRef = doc(db, 'projects', projectId);
    await updateDoc(projectRef, sanitizeFirestoreData({
      ...updates,
      updatedAt: new Date().toISOString(),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `projects/${projectId}`);
  }
};

export const recalculateAndSaveProjectProgress = async (projectId: string): Promise<number> => {
  try {
    const tasksQuery = query(collection(db, 'tasks'), where('projectId', '==', projectId));
    const tasksSnap = await getDocs(tasksQuery);
    const tasks: Task[] = [];
    tasksSnap.forEach((d) => tasks.push({ id: d.id, ...(d.data() as Omit<Task, 'id'>) }));

    const newProgress = calculateProjectProgress(tasks);
    const projectRef = doc(db, 'projects', projectId);
    await updateDoc(projectRef, {
      weightedProgress: newProgress,
      status: newProgress >= 100 ? 'completed' : 'in_progress',
      updatedAt: new Date().toISOString(),
    });
    return newProgress;
  } catch (error) {
    console.error('Recalculate project progress error:', error);
    return 0;
  }
};

export const archiveProject = async (projectId: string): Promise<void> => {
  try {
    await updateDoc(doc(db, 'projects', projectId), {
      status: 'archived',
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `projects/${projectId}`);
  }
};

export const deleteProject = async (projectId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${projectId}`);
  }
};
