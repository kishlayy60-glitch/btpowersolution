import { UserProfile, Project, Task, OMProject, OMActivityRecord, AttendanceRecord } from '../types';

export const INITIAL_WORKERS: UserProfile[] = [];

export const INITIAL_PROJECT: Project | null = null;

export const INITIAL_TASKS: Omit<Task, 'id'>[] = [];

export const INITIAL_OM_PROJECTS: OMProject[] = [];

export const INITIAL_OM_ACTIVITIES: OMActivityRecord[] = [];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [];
