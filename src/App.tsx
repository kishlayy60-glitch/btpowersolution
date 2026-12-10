import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { DailyTasklistView } from './components/daily-tasks/DailyTasklistView';
import { InstallationProjectsView } from './components/installation/InstallationProjectsView';
import { OMProjectsView } from './components/om/OMProjectsView';
import { DailyAttendanceView } from './components/attendance/DailyAttendanceView';
import { WorkersManagementView } from './components/boss/WorkersManagementView';
import { ProjectDetailsView } from './components/boss/ProjectDetailsView';
import { CreateProjectModal } from './components/boss/CreateProjectModal';
import { CreateOMModal } from './components/om/CreateOMModal';
import { LogOMActivityModal } from './components/om/LogOMActivityModal';
import { NotificationDrawer } from './components/common/NotificationDrawer';
import { LoginModal } from './components/auth/LoginModal';

import { subscribeToProjects } from './services/projectService';
import { subscribeToAllTasks } from './services/taskService';
import { subscribeToOMProjects, subscribeToOMActivities } from './services/omService';
import { subscribeToAttendance } from './services/attendanceService';
import { subscribeToWorkUpdates } from './services/workUpdateService';
import { subscribeToActivityLogs } from './services/activityLogService';
import { subscribeToNotifications } from './services/notificationService';
import { purgeDemoEntriesOnce } from './services/cleanupDemoData';

import {
  Project,
  Task,
  OMProject,
  OMActivityRecord,
  AttendanceRecord,
  WorkUpdate,
  ActivityLog,
  AppNotification,
} from './types';

function MainApp() {
  const { profile, isBoss, allWorkers, isLoginModalOpen, closeLoginModal, switchRoleDirect } = useAuth();

  // Purge legacy demo entries once on boot
  useEffect(() => {
    purgeDemoEntriesOnce();
  }, []);

  // Core navigation tabs
  const [currentTab, setCurrentTab] = useState<string>('daily-tasklist');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Modal triggers
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const [isCreateOMOpen, setIsCreateOMOpen] = useState(false);
  const [isLogOMActivityOpen, setIsLogOMActivityOpen] = useState(false);
  const [isNotifDrawerOpen, setIsNotifDrawerOpen] = useState(false);

  // Real-time Database State
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [omProjects, setOMProjects] = useState<OMProject[]>([]);
  const [omActivities, setOMActivities] = useState<OMActivityRecord[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [workUpdates, setWorkUpdates] = useState<WorkUpdate[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Subscriptions to live collections
  useEffect(() => {
    const unsubProjects = subscribeToProjects(profile?.companyId, setProjects);
    const unsubTasks = subscribeToAllTasks(profile?.companyId, setTasks);
    const unsubOM = subscribeToOMProjects(profile?.companyId, setOMProjects);
    const unsubOMAct = subscribeToOMActivities(profile?.companyId, setOMActivities);
    const unsubAtt = subscribeToAttendance(profile?.companyId, setAttendanceRecords);
    const unsubUpdates = subscribeToWorkUpdates(undefined, setWorkUpdates, profile?.companyId);
    const unsubLogs = subscribeToActivityLogs(undefined, setActivityLogs, profile?.companyId);

    return () => {
      unsubProjects();
      unsubTasks();
      unsubOM();
      unsubOMAct();
      unsubAtt();
      unsubUpdates();
      unsubLogs();
    };
  }, [profile?.companyId]);

  // User notifications
  useEffect(() => {
    if (!profile?.uid) return;
    const unsubNotifs = subscribeToNotifications(profile.uid, setNotifications);
    return () => unsubNotifs();
  }, [profile?.uid]);

  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId);
  };

  const selectedProject = projects.find((p) => p.id === selectedProjectId);
  const selectedProjectTasks = tasks.filter((t) => t.projectId === selectedProjectId);
  const selectedProjectUpdates = workUpdates.filter((u) => u.projectId === selectedProjectId);
  const selectedProjectLogs = activityLogs.filter((l) => l.projectId === selectedProjectId);

  const renderContent = () => {
    // If drilling down into a specific installation project:
    if (selectedProjectId && selectedProject) {
      return (
        <ProjectDetailsView
          project={selectedProject}
          tasks={selectedProjectTasks}
          workers={allWorkers}
          workUpdates={selectedProjectUpdates}
          activityLogs={selectedProjectLogs}
          onBack={() => setSelectedProjectId(null)}
          openCreateTask={() => {}}
        />
      );
    }

    switch (currentTab) {
      case 'daily-tasklist':
        return (
          <DailyTasklistView
            tasks={tasks}
            projects={projects}
            workers={allWorkers}
            workUpdates={workUpdates}
            onSelectProject={handleSelectProject}
          />
        );

      case 'installation-projects':
        return (
          <InstallationProjectsView
            projects={projects}
            tasks={tasks}
            onSelectProject={handleSelectProject}
            openCreateProject={() => setIsCreateProjectOpen(true)}
          />
        );

      case 'om-projects':
        return (
          <OMProjectsView
            omProjects={omProjects}
            omActivities={omActivities}
            workers={allWorkers}
            openCreateOMModal={() => setIsCreateOMOpen(true)}
            openLogActivityModal={() => setIsLogOMActivityOpen(true)}
          />
        );

      case 'attendance':
        return (
          <DailyAttendanceView
            workers={allWorkers}
            attendanceRecords={attendanceRecords}
          />
        );

      case 'workers-management':
        return (
          <WorkersManagementView
            workers={allWorkers}
            tasks={tasks}
            workUpdates={workUpdates}
            onSwitchToWorker={(workerId) => {
              switchRoleDirect('worker', workerId);
              setCurrentTab('daily-tasklist');
            }}
          />
        );

      default:
        return (
          <DailyTasklistView
            tasks={tasks}
            projects={projects}
            workers={allWorkers}
            workUpdates={workUpdates}
            onSelectProject={handleSelectProject}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Top Navbar with BTpowersolution brand & 4 core tabs + Crew management */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setSelectedProjectId(null);
          setCurrentTab(tab);
        }}
        openCreateProject={() => setIsCreateProjectOpen(true)}
        openCreateOMModal={() => setIsCreateOMOpen(true)}
        unreadNotifsCount={unreadNotifsCount}
        openNotifDrawer={() => setIsNotifDrawerOpen(true)}
      />

      {/* Main Tab Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {renderContent()}
      </main>

      {/* Modals */}
      <CreateProjectModal
        isOpen={isCreateProjectOpen}
        onClose={() => setIsCreateProjectOpen(false)}
        onSuccess={(newProjId) => {
          setSelectedProjectId(newProjId);
        }}
      />

      <CreateOMModal
        isOpen={isCreateOMOpen}
        onClose={() => setIsCreateOMOpen(false)}
        workers={allWorkers}
      />

      <LogOMActivityModal
        isOpen={isLogOMActivityOpen}
        onClose={() => setIsLogOMActivityOpen(false)}
        omProjects={omProjects}
        workers={allWorkers}
      />

      <NotificationDrawer
        isOpen={isNotifDrawerOpen}
        onClose={() => setIsNotifDrawerOpen(false)}
        notifications={notifications}
      />

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={closeLoginModal}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
