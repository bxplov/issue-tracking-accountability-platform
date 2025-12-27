import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'user' | 'admin';

export interface UserProfile {
  uid: string;
  email: string | null;
  role: UserRole;
  createdAt: Timestamp;
}

export const issueCategories = ['Infrastructure', 'IT', 'Maintenance', 'Other'] as const;
export type IssueCategory = typeof issueCategories[number];

export const issueStatuses = ['Reported', 'In Progress', 'Resolved', 'Closed'] as const;
export type IssueStatus = typeof issueStatuses[number];

export const issuePriorities = ['Low', 'Medium', 'High'] as const;
export type IssuePriority = typeof issuePriorities[number];

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  location: string;
  status: IssueStatus;
  priority: IssuePriority;
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  creatorEmail?: string; // Denormalized for display
}
