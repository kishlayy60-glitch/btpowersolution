export type UserRole = 'boss' | 'worker';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  username?: string;
  password?: string;
  role: UserRole;
  companyId: string;
  active: boolean;
  phone?: string;
  photoUrl?: string;
  specialty?: string;
  skills?: string[];
  createdAt?: string;
}

export type ProjectStatus = 'planning' | 'in_progress' | 'completed' | 'on_hold' | 'archived';
export type PriorityLevel = 'low' | 'medium' | 'high' | 'urgent';

// Solar EPC Installation Project
export interface Project {
  id: string;
  companyId: string;
  projectName: string;
  clientName: string;
  clientPhone?: string;
  location: string;
  capacityKw: number;
  description: string;
  startDate: string;
  deadline: string;
  budget?: number;
  priority: PriorityLevel;
  status: ProjectStatus;
  weightedProgress: number; // 0 - 100 %
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
}

export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

// Percentage-based task inside an installation project
export interface Task {
  id: string;
  companyId: string;
  projectId: string;
  projectType?: 'installation' | 'om';
  siteName?: string;
  title: string;
  instructions: string;
  assignedWorkerIds: string[];
  assignedWorkerNames?: string[];
  weight: number; // 0 - 100 %
  status: TaskStatus;
  partialProgress?: number; // 0 - 100 %
  startDate?: string;
  dueDate: string;
  priority: PriorityLevel;
  photoRequired?: boolean;
  checklist?: ChecklistItem[];
  order?: number;
  createdBy: string;
  updatedAt?: string;
}

// O&M / AMC Project Model (Annual Maintenance Contract)
export type AMCContractType = 'comprehensive_amc' | 'non_comprehensive' | 'preventive_only';
export type AMCStatus = 'active' | 'renewal_due' | 'expired';
export type VisitFrequency = 'monthly' | 'bi_monthly' | 'quarterly';

export interface OMProject {
  id: string;
  companyId: string;
  siteName: string;
  clientName: string;
  clientPhone?: string;
  location: string;
  capacityKw: number;
  contractType: AMCContractType;
  annualCost: number; // AMC Annual Maintenance Cost in INR (₹)
  startDate: string;
  endDate: string;
  status: AMCStatus;
  visitFrequency: VisitFrequency;
  totalVisitsPerYear: number;
  completedVisits: number;
  assignedWorkerIds: string[];
  assignedWorkerNames?: string[];
  inverterSpecs?: string;
  panelCount?: number;
  lastVisitDate?: string;
  nextVisitDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

// O&M Site Worker Activity Record (Date, Site, Worker, Tasks given vs completed)
export type OMActivityType =
  | 'panel_cleaning'
  | 'inverter_health_check'
  | 'breakdown_rectification'
  | 'earthing_resistance_check'
  | 'thermal_imaging_scan'
  | 'routine_inspection';

export interface OMActivityRecord {
  id: string;
  companyId: string;
  omProjectId: string;
  siteName: string;
  workerId: string;
  workerName: string;
  activityDate: string; // YYYY-MM-DD
  activityType: OMActivityType;
  tasksAssigned: string[]; // List of tasks given to worker
  tasksCompleted: string[]; // List of tasks completed by worker
  workSummary: string;
  hoursSpent: number;
  issuesObserved?: string;
  actionTaken?: string;
  attachmentUrls?: string[];
  status: 'completed' | 'in_progress' | 'follow_up_needed';
  createdAt: string;
}

// Daily Attendance System
export type AttendanceStatus = 'present' | 'absent' | 'half_day' | 'leave';

export interface AttendanceRecord {
  id: string;
  companyId: string;
  workerId: string;
  workerName: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  siteAssigned?: string;
  checkInTime?: string;
  checkOutTime?: string;
  notes?: string;
  markedBy?: string;
  updatedAt?: string;
}

// Field Work Daily Report
export interface WorkUpdate {
  id: string;
  companyId: string;
  projectId: string;
  taskId: string;
  taskTitle?: string;
  projectName?: string;
  workerId: string;
  workerName: string;
  statusReported: TaskStatus;
  workDescription: string;
  completionPercentage?: number;
  hoursWorked?: number;
  attachmentUrls?: string[];
  workDate: string; // YYYY-MM-DD
  createdAt: string; // ISO
}

export type NotificationType =
  | 'task_assigned'
  | 'status_change'
  | 'deadline'
  | 'overdue'
  | 'update_submitted'
  | 'project_change';

export interface AppNotification {
  id: string;
  companyId: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  companyId: string;
  projectId?: string;
  taskId?: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  details: string;
  createdAt: string;
}
