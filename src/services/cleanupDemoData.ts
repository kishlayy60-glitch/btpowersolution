import { doc, deleteDoc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

const DEMO_PROJECT_IDS = ['proj-site-a-vapi'];
const DEMO_OM_IDS = [
  'om-torrent-pharma-100kw',
  'om-navsari-cold-storage-40kw',
  'om-vapi-textile-75kw',
];
const DEMO_ACTIVITY_IDS = ['om-act-1', 'om-act-2', 'om-act-3', 'om-act-4'];
const DEMO_TASK_IDS = Array.from({ length: 10 }, (_, i) => `task-site-a-${i + 1}`);

/**
 * Purges all demo entries from Firestore so user has a 100% pristine environment
 * to create, assign, and test with their own live data.
 */
export const purgeDemoEntriesOnce = async (): Promise<void> => {
  const purgeKey = 'btpower_purged_demo_v2';
  try {
    // Also clean any demo worker session from localStorage
    const savedProfile = localStorage.getItem('btpower_auth_profile');
    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile);
        if (parsed.uid?.includes('worker-') || parsed.displayName?.toLowerCase().includes('ramesh')) {
          localStorage.removeItem('btpower_auth_profile');
        }
      } catch {
        // ignore
      }
    }

    if (sessionStorage.getItem(purgeKey)) return;
    sessionStorage.setItem(purgeKey, 'true');

    // 1. Delete Demo Installation Projects
    for (const pid of DEMO_PROJECT_IDS) {
      try {
        const pRef = doc(db, 'projects', pid);
        const snap = await getDoc(pRef);
        if (snap.exists()) {
          await deleteDoc(pRef);
        }
      } catch {
        // ignore
      }
    }

    // 2. Delete Demo Tasks
    for (const tid of DEMO_TASK_IDS) {
      try {
        const tRef = doc(db, 'tasks', tid);
        const snap = await getDoc(tRef);
        if (snap.exists()) {
          await deleteDoc(tRef);
        }
      } catch {
        // ignore
      }
    }

    // 3. Delete Demo O&M AMC Projects
    for (const omId of DEMO_OM_IDS) {
      try {
        const omRef = doc(db, 'omProjects', omId);
        const snap = await getDoc(omRef);
        if (snap.exists()) {
          await deleteDoc(omRef);
        }
      } catch {
        // ignore
      }
    }

    // 4. Delete Demo O&M Activities
    for (const actId of DEMO_ACTIVITY_IDS) {
      try {
        const actRef = doc(db, 'omActivities', actId);
        const snap = await getDoc(actRef);
        if (snap.exists()) {
          await deleteDoc(actRef);
        }
      } catch {
        // ignore
      }
    }
  } catch (err) {
    console.warn('Demo purge notice:', err);
  }
};
