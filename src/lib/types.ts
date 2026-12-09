/** The account type of a user, as the auth service stores it (a role's `accountType` is ADMIN or USER). */
export type AccountType = 'ADMIN' | 'USER';
export type Role = 'SUPERADMIN' | 'STAFF' | AccountType;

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
  /** The role they hold: a role id, or SUPERADMIN. */
  role: string;
  /** Everything they may do: the role's permissions plus their own (permission keys). */
  permissions: string[];
  /** Invited and waiting for them to choose a password from the emailed link. */
  pending: boolean;
  /** The ones the user was narrowed to; null means all of their role's. */
  ownPermissions: string[] | null;
}

export interface CustomerSummary {
  customer: string;
  description: string | null;
  /** Minutes a session (and a login token) lasts. */
  sessionTokenTimeout: number;
  /** Minutes a password-reset link works. */
  verificationTokenTimeout: number;
  /** The role new sign-ups get. */
  defaultUserRole: string;
  /** Whether it is listed in the auth service's CUSTOMERS setting. */
  configured: boolean;
  /** Whether people can authenticate against this customer. */
  enabled: boolean;
  admins: number;
  users: number;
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
