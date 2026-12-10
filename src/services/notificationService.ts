import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  limit,
} from 'firebase/firestore';
import { db, DEFAULT_COMPANY_ID } from '../lib/firebase';
import { AppNotification } from '../types';

export const createNotification = async (
  notification: Omit<AppNotification, 'id' | 'createdAt' | 'read'>
): Promise<string> => {
  const notifId = `notif-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
  const newNotif: AppNotification = {
    ...notification,
    id: notifId,
    companyId: notification.companyId || DEFAULT_COMPANY_ID,
    read: false,
    createdAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'notifications', notifId), newNotif);
    return notifId;
  } catch (error) {
    console.warn('Notification create notice:', error);
    return notifId;
  }
};

export const subscribeToNotifications = (
  userId: string,
  callback: (notifications: AppNotification[]) => void
) => {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    limit(30)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: AppNotification[] = [];
      snapshot.forEach((docSnap) => {
        items.push({ id: docSnap.id, ...(docSnap.data() as Omit<AppNotification, 'id'>) });
      });
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(items);
    },
    (error) => {
      console.warn('Notifications listener notice:', error);
    }
  );
};

export const markNotificationRead = async (notifId: string): Promise<void> => {
  try {
    await updateDoc(doc(db, 'notifications', notifId), {
      read: true,
    });
  } catch (error) {
    console.warn('Mark notification read notice:', error);
  }
};

export const dismissNotification = async (notifId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'notifications', notifId));
  } catch (error) {
    console.warn('Dismiss notification notice:', error);
  }
};
