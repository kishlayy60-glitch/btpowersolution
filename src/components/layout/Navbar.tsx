import React from 'react';
import {
  Bell,
  PlusCircle,
  FolderKanban,
  CheckSquare,
  Wrench,
  CalendarCheck,
  Zap,
  LogIn,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  openCreateProject: () => void;
  openCreateOMModal: () => void;
  unreadNotifsCount: number;
  openNotifDrawer: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  openCreateProject,
  openCreateOMModal,
  unreadNotifsCount,
  openNotifDrawer,
}) => {
  const { isBoss, openLoginModal } = useAuth();

  // Core navigation tabs
  const baseNavTabs = [
    { id: 'daily-tasklist', label: 'Daily Tasklist', icon: CheckSquare },
    { id: 'installation-projects', label: 'Installation Projects', icon: FolderKanban },
    { id: 'om-projects', label: 'O&M Projects (AMC)', icon: Wrench },
    { id: 'attendance', label: 'Daily Attendance', icon: CalendarCheck },
  ];

  // Admin also gets the "Crew & Workers" tab to manage team and credentials
  const navTabs = isBoss
    ? [...baseNavTabs, { id: 'workers-management', label: 'Crew & Workers', icon: Users }]
    : baseNavTabs;

  return (
    <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name: BTpowersolution */}
          <div
            className="flex items-center space-x-3 cursor-pointer select-none"
            onClick={() => setCurrentTab('daily-tasklist')}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-emerald-500 p-0.5 shadow-md shadow-emerald-900/30 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Zap className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-amber-200 to-emerald-400 bg-clip-text text-transparent">
                BTpowersolution
              </span>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Projects, Maintenance & Crew Operations
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navTabs.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Quick Action for Boss: Add Project or Add AMC */}
            {isBoss && (
              <div className="hidden sm:flex items-center space-x-2">
                <button
                  onClick={openCreateProject}
                  className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors shadow-sm"
                  title="Create new Solar Installation Project"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>+ Installation</span>
                </button>
                <button
                  onClick={openCreateOMModal}
                  className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors shadow-sm"
                  title="Create new Annual Maintenance Contract (AMC)"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>+ AMC</span>
                </button>
              </div>
            )}

            {/* Notification Bell */}
            <button
              onClick={openNotifDrawer}
              className="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifsCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {unreadNotifsCount}
                </span>
              )}
            </button>

            {/* Login Button for Admin & Worker */}
            <button
              onClick={openLoginModal}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-amber-500 hover:from-emerald-400 hover:to-amber-400 text-slate-950 text-xs font-black transition-all shadow-md shadow-emerald-950/40"
              title="Admin & Worker Login"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Login</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Tabs */}
        <div className="lg:hidden flex items-center space-x-1 overflow-x-auto py-2 border-t border-slate-800 scrollbar-none">
          {navTabs.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};