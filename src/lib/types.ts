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
  /** Minutes a session (and a login token) lasts. */
  sessionTokenTimeout: number;
  /** Minutes an email verification link works. */
  verificationTokenTimeout: number;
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

/** A permission. Its id is its name; `customers` is `['ALL']` or the customers whose roles may link it. */
export interface PermissionItem {
  id: string;
  description: string | null;
  builtIn: boolean;
  customers: string[];
  createdBy: string;
  createdAt: string;
}

export interface PermissionPage {
  items: PermissionItem[];
  total: number;
  page: number;
  size: number;
}

/** A role. Its id is its name; `customers` is `['ALL']` or the customers that can assign it. */
export interface RoleItem {
  id: string;
  description: string | null;
  builtIn: boolean;
  customers: string[];
  /** Permission names, or `['ALL']` on the built-in ADMIN. */
  permissions: string[];
  /** Derived by the server from the permissions. */
  accountType: AccountType;
  createdBy: string;
  createdAt: string;
}

export interface RolePage {
  items: RoleItem[];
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
