/** The account type of a user, as the auth service stores it (a role's `accountType` is ADMIN or USER). */
export type AccountType = 'ADMIN' | 'USER';
export type Role = 'SUPERADMIN' | 'STAFF' | AccountType;
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

/** The signed-in superadmin. */
export interface User {
  id: string;
  username: string;
  email: string;
  displayName: string;
  role: Role;
}

export interface AuthResponse {
  accessToken: string;
  expiresIn: number;
  user: User;
}

/** An account in one of the projects, as the superadmin API returns it. */
export interface ManagedUser {
  username: string;
  email: string;
  firstname: string | null;
  lastname: string | null;
  phone: string | null;
  activeProfile: Role;
  active: boolean;
  status: ApprovalStatus;
  /** The role they hold; null for accounts that predate roles. */
  roleId: string | null;
  roleName: string | null;
  /** What the role gives them (permission keys). */
  permissions: string[];
}

export interface CustomerSummary {
  customer: string;
  description: string | null;
  /** Session length in hours. */
  session: number;
  /** Whether it is listed in the auth service's CUSTOMERS setting. */
  configured: boolean;
  /** Whether people can authenticate against this customer. */
  enabled: boolean;
  admins: number;
  users: number;
  pending: number;
}

export interface ProjectUser {
  customer: string;
  user: ManagedUser;
}

export interface ProjectUserPage {
  items: ProjectUser[];
  total: number;
  page: number;
  size: number;
}

export interface PendingAdmin {
  customer: string;
  user: ManagedUser;
}

export interface UserPage {
  items: ManagedUser[];
  total: number;
  page: number;
  size: number;
}

/** A permission. Its id is its name; `projects` is `['ALL']` or the projects whose roles may link it. */
export interface PermissionItem {
  id: string;
  description: string | null;
  builtIn: boolean;
  projects: string[];
  createdBy: string;
  createdAt: string;
}

export interface PermissionPage {
  items: PermissionItem[];
  total: number;
  page: number;
  size: number;
}

/** "Admin", "Simple User", "Guest"...: links permissions, and is held by users. */
export interface RoleItem {
  id: string;
  name: string;
  description: string | null;
  accountType: AccountType;
  permissionKeys: string[];
  /** A default role is shared by every project. */
  isDefault: boolean;
  /** Admin and User ship with the service: they can't be deleted, renamed or change account type. */
  builtIn: boolean;
  /** Users holding it (every project, for a default role). */
  userCount: number;
  createdBy: string;
  createdAt: string;
}

export interface ScopedRole {
  /** Null for a default role. */
  customer: string | null;
  role: RoleItem;
}

export interface ScopedRolePage {
  items: ScopedRole[];
  total: number;
  page: number;
  size: number;
}

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  customer: string;
  target: string;
  before: string | null;
  after: string | null;
}
