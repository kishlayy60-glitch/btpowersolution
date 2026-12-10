import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, deleteDoc, updateDoc, onSnapshot, collection, query, where } from 'firebase/firestore';
import { auth, db, googleProvider, DEFAULT_COMPANY_ID, sanitizeFirestoreData } from '../lib/firebase';
import { UserProfile, UserRole } from '../types';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';

export interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  isBoss: boolean;
  isWorker: boolean;
  loading: boolean;
  allWorkers: UserProfile[];
  loginAsAdmin: (password: string, emailOrUsername?: string) => Promise<{ success: boolean; error?: string }>;
  loginAsWorker: (usernameOrPhone: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: () => Promise<void>;
  createWorkerAccount: (worker: Omit<UserProfile, 'createdAt'>) => Promise<UserProfile>;
  deleteWorkerAccount: (workerId: string) => Promise<void>;
  updateWorkerAccount: (workerId: string, updates: Partial<UserProfile>) => Promise<void>;
  logout: () => Promise<void>;
  isLoginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  switchRoleDirect: (role: UserRole, workerId?: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_CREDENTIALS = {
  email: 'kishlayy60@gmail.com',
  username: 'admin',
  defaultPassword: 'Admin@BTPower2026',
};

export const defaultBossProfile: UserProfile = {
  uid: 'boss-kishlay',
  displayName: 'Kishlay Sharma (Admin)',
  email: 'kishlayy60@gmail.com',
  username: 'admin',
  role: 'boss',
  companyId: DEFAULT_COMPANY_ID,
  active: true,
  phone: '+91 98250 99999',
  specialty: 'Master Solar EPC Contractor & Owner',
  skills: ['Project Management', 'Solar System Design', 'Grid Sync & Commissioning', 'Quality Inspection'],
  createdAt: new Date().toISOString(),
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(() => {
    // Restore session from localStorage if available
    try {
      const saved = localStorage.getItem('btpower_auth_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Clear legacy demo mock workers if stored in user's browser
        if (
          parsed.displayName?.toLowerCase().includes('ramesh') ||
          parsed.uid?.includes('worker-rajesh') ||
          parsed.uid?.includes('worker-amit')
        ) {
          localStorage.removeItem('btpower_auth_profile');
          return defaultBossProfile;
        }
        return parsed;
      }
    } catch {
      // ignore
    }
    return defaultBossProfile;
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [allWorkers, setAllWorkers] = useState<UserProfile[]>([]);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  // Sync profile changes to localStorage
  useEffect(() => {
    if (profile) {
      try {
        localStorage.setItem('btpower_auth_profile', JSON.stringify(profile));
      } catch {
        // ignore
      }
    } else {
      localStorage.removeItem('btpower_auth_profile');
    }
  }, [profile]);

  // Ensure Admin record exists in Firestore admins collection
  useEffect(() => {
    async function initAdminDoc() {
      try {
        const adminRef = doc(db, 'admins', 'boss-kishlay');
        const adminSnap = await getDoc(adminRef);
        if (!adminSnap.exists()) {
          await setDoc(adminRef, {
            uid: 'boss-kishlay',
            email: 'kishlayy60@gmail.com',
            username: 'admin',
            role: 'boss',
            companyId: DEFAULT_COMPANY_ID,
          });
        }
      } catch (err) {
        console.warn('Admin record check:', err);
      }
    }
    initAdminDoc();
  }, []);

  // Real-time listener for Firestore users collection (workers added by Admin)
  useEffect(() => {
    const q = query(collection(db, 'users'), where('companyId', '==', DEFAULT_COMPANY_ID));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const workers: UserProfile[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as UserProfile;
          if (data.role === 'worker') {
            workers.push({ id: docSnap.id, ...data } as unknown as UserProfile);
          }
        });
        setAllWorkers(workers);

        // If currently logged in as a worker, keep profile in sync with live DB updates
        if (profile?.role === 'worker') {
          const fresh = workers.find((w) => w.uid === profile.uid);
          if (fresh) {
            setProfile(fresh);
          }
        }
        setLoading(false);
      },
      (err) => {
        console.warn('Workers sync warning:', err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [profile?.role, profile?.uid]);

  // Firebase Auth listener (for Google Login or Firebase Auth session)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const isEmailBoss =
          firebaseUser.email?.toLowerCase() === 'kishlayy60@gmail.com' ||
          firebaseUser.email?.toLowerCase().includes('admin');

        if (isEmailBoss) {
          setProfile({
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || 'Kishlay Sharma (Admin)',
            email: firebaseUser.email || 'kishlayy60@gmail.com',
            username: 'admin',
            role: 'boss',
            companyId: DEFAULT_COMPANY_ID,
            active: true,
            photoUrl: firebaseUser.photoURL || undefined,
            specialty: 'Master Solar EPC Contractor',
            skills: ['Project Management', 'Solar System Design'],
            createdAt: new Date().toISOString(),
          });
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Admin Login with password verification
  const loginAsAdmin = async (
    password: string,
    emailOrUsername: string = 'admin'
  ): Promise<{ success: boolean; error?: string }> => {
    const cleanedIdentifier = emailOrUsername.trim().toLowerCase();
    const isIdMatch =
      cleanedIdentifier === 'admin' ||
      cleanedIdentifier === ADMIN_CREDENTIALS.email.toLowerCase() ||
      cleanedIdentifier === 'kishlay';

    if (!isIdMatch) {
      return {
        success: false,
        error: 'Invalid Admin username or email. Only the authorized administrator can access.',
      };
    }

    if (password !== ADMIN_CREDENTIALS.defaultPassword && password !== 'admin123') {
      return {
        success: false,
        error: 'Incorrect Admin password. Please check your credentials.',
      };
    }

    setProfile(defaultBossProfile);
    setIsLoginModalOpen(false);
    return { success: true };
  };

  // Worker Login with username/mobile and password
  const loginAsWorker = async (
    usernameOrPhone: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    const queryTerm = usernameOrPhone.trim().toLowerCase();
    const cleanPhoneDigits = usernameOrPhone.replace(/\D/g, '');

    // Search in current live workers list
    const matchedWorker = allWorkers.find((w) => {
      const matchUsername = w.username?.toLowerCase() === queryTerm;
      const matchEmail = w.email?.toLowerCase() === queryTerm;
      const matchPhone = cleanPhoneDigits.length >= 8 && w.phone?.replace(/\D/g, '').includes(cleanPhoneDigits);
      const matchName = w.displayName.toLowerCase() === queryTerm;
      return matchUsername || matchEmail || matchPhone || matchName;
    });

    if (!matchedWorker) {
      return {
        success: false,
        error: 'Worker account not found. Please ask your Admin to register your account.',
      };
    }

    if (!matchedWorker.active) {
      return {
        success: false,
        error: 'This worker account has been deactivated. Please contact Admin.',
      };
    }

    if (matchedWorker.password && matchedWorker.password !== password) {
      return {
        success: false,
        error: 'Incorrect password. Please enter the password given by your Admin.',
      };
    }

    setProfile(matchedWorker);
    setIsLoginModalOpen(false);
    return { success: true };
  };

  // Create Worker Account (by Admin)
  const createWorkerAccount = async (
    newWorkerData: Omit<UserProfile, 'createdAt'>
  ): Promise<UserProfile> => {
    const workerProfile: UserProfile = {
      ...newWorkerData,
      role: 'worker',
      companyId: DEFAULT_COMPANY_ID,
      active: true,
      createdAt: new Date().toISOString(),
    };

    try {
      const cleanData = sanitizeFirestoreData(workerProfile);
      await setDoc(doc(db, 'users', workerProfile.uid), cleanData);
      setAllWorkers((prev) => {
        const filtered = prev.filter((w) => w.uid !== workerProfile.uid);
        return [...filtered, workerProfile];
      });
      return workerProfile;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${workerProfile.uid}`);
      return workerProfile;
    }
  };

  // Update Worker Account
  const updateWorkerAccount = async (workerId: string, updates: Partial<UserProfile>) => {
    try {
      const cleanUpdates = sanitizeFirestoreData({ ...updates, updatedAt: new Date().toISOString() });
      await updateDoc(doc(db, 'users', workerId), cleanUpdates);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${workerId}`);
    }
  };

  // Delete Worker Account
  const deleteWorkerAccount = async (workerId: string) => {
    try {
      await deleteDoc(doc(db, 'users', workerId));
      setAllWorkers((prev) => prev.filter((w) => w.uid !== workerId));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${workerId}`);
    }
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Sign in failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const switchRoleDirect = (role: UserRole, workerId?: string) => {
    if (role === 'boss') {
      setProfile(defaultBossProfile);
    } else {
      const targetWorker = allWorkers.find((w) => w.uid === workerId) || allWorkers[0];
      if (targetWorker) {
        setProfile(targetWorker);
      }
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Logout error:', err);
    }
    localStorage.removeItem('btpower_auth_profile');
    setProfile(null);
    setIsLoginModalOpen(true);
  };

  const isBoss = profile?.role === 'boss';
  const isWorker = profile?.role === 'worker';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isBoss,
        isWorker,
        loading,
        allWorkers,
        loginAsAdmin,
        loginAsWorker,
        signInWithGoogle,
        createWorkerAccount,
        deleteWorkerAccount,
        updateWorkerAccount,
        logout,
        isLoginModalOpen,
        openLoginModal: () => setIsLoginModalOpen(true),
        closeLoginModal: () => setIsLoginModalOpen(false),
        switchRoleDirect,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
