/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'ADMIN' | 'SUPERVISOR' | 'TECHNICIAN';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  createdAt: string;
}

export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type TaskType = 'PREVENTIVE' | 'CORRECTIVE';

export interface MaintenanceTask {
  id: string;
  title: string;
  description: string;
  type: TaskType;
  status: TaskStatus;
  priority: TaskPriority;
  location: string;
  assignedTo?: string; // User ID
  createdBy: string; // User ID
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  type: string;
  stockQuantity: number;
  unit: string;
  minStockLevel: number;
  lastRestockedAt?: string;
}

export interface TaskMaterial {
  taskId: string;
  materialId: string;
  quantityUsed: number;
}

export interface IncidentReport {
  id: string;
  title: string;
  description: string;
  location: string;
  reporterName: string;
  status: 'OPEN' | 'RESOLVED' | 'DISMISSED';
  createdAt: string;
  relatedTaskId?: string;
}
