import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import { toast } from '../components/toastStore';
import type {
  AuditEntry, ManagedUser, PermissionItem, CustomerSummary, ProjectUser, ProjectUserPage, RoleItem,
  PermissionPage, RolePage, UserPage,
} from './types';

export const useProjects = () => useQuery({ queryKey: ['projects'], queryFn: () => api<CustomerSummary[]>('/customers') });

/** Every administrator, or those of one customer; `q` searches name, username and email. */
export function useAdministrators(customer: string, q: string) {
  const params = new URLSearchParams();
  if (customer) params.set('customer', customer);
  if (q.trim()) params.set('q', q.trim());
  return useQuery({ queryKey: ['administrators', customer, q.trim()], queryFn: () => api<ProjectUser[]>(`/administrators?${params}`) });
}

export const useAudit = () => useQuery({ queryKey: ['audit'], queryFn: () => api<AuditEntry[]>('/audit?limit=100') });

export interface UserFilter {
  role: 'ADMIN' | 'USER';
  q: string;
  /** 1-based, like the Pagination component. */
  page: number;
  size: number;
}

export function useProjectUsers(customer: string, f: UserFilter) {
  const params = new URLSearchParams({ role: f.role, page: String(f.page - 1), size: String(f.size) });
  if (f.q.trim()) params.set('q', f.q.trim());
  return useQuery({
    queryKey: ['users', customer, f],
    queryFn: () => api<UserPage>(`/projects/${encodeURIComponent(customer)}/users?${params}`),
    placeholderData: keepPreviousData,
  });
}

export const useUser = (customer: string, username: string) =>
  useQuery({
    queryKey: ['users', 'one', customer, username],
    queryFn: () => api<ManagedUser>(`/projects/${encodeURIComponent(customer)}/users/${encodeURIComponent(username)}`),
    enabled: !!customer && !!username,
  });

export interface AllUsersFilter {
  /** Empty means every project. */
  customer: string;
  role: '' | 'ADMIN' | 'USER';
  q: string;
  /** 1-based, like the Pagination component. */
  page: number;
  size: number;
}

/** Users across projects (or one), project by project. */
export function useUsers(f: AllUsersFilter) {
  const params = new URLSearchParams({ page: String(f.page - 1), size: String(f.size) });
  if (f.customer) params.set('customer', f.customer);
  if (f.role) params.set('role', f.role);
  if (f.q.trim()) params.set('q', f.q.trim());
  return useQuery({
    queryKey: ['users', 'all', f],
    queryFn: () => api<ProjectUserPage>(`/users?${params}`),
    placeholderData: keepPreviousData,
  });
}

/** What a list shows. `customer`: what it can use (its own and the ALL ones). `only`: just those that name that customer. */
export interface CatalogFilter {
  customer: string;
  only?: string;
  q: string;
  /** 1-based, like the Pagination component. */
  page: number;
  size: number;
}

function catalogParams(f: CatalogFilter) {
  const params = new URLSearchParams({ page: String(f.page - 1), size: String(f.size) });
  if (f.customer) params.set('customer', f.customer);
  if (f.only) params.set('only', f.only);
  if (f.q.trim()) params.set('q', f.q.trim());
  return params;
}

export const useRoles = (f: CatalogFilter) =>
  useQuery({
    queryKey: ['roles', f],
    queryFn: () => api<RolePage>(`/roles?${catalogParams(f)}`),
    placeholderData: keepPreviousData,
  });

export const usePermissions = (f: CatalogFilter) =>
  useQuery({
    queryKey: ['permissions', f],
    queryFn: () => api<PermissionPage>(`/permissions?${catalogParams(f)}`),
    placeholderData: keepPreviousData,
  });

/** Roles, permissions, administrators and counts all depend on each other, so any change refreshes them all. */
function useMutate<T, R = unknown>(mutationFn: (v: T) => Promise<R>, done: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await Promise.all(['projects', 'users', 'administrators', 'roles', 'permissions', 'audit'].map((key) => qc.invalidateQueries({ queryKey: [key] })));
      toast.success(done);
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export const useAssignRole = () =>
  useMutate<{ customer: string; username: string; roleId: string }>(
    (v) => api<ManagedUser>(`/projects/${encodeURIComponent(v.customer)}/users/${encodeURIComponent(v.username)}/role`, {
      method: 'PATCH',
      json: { roleId: v.roleId },
    }),
    'Role updated',
  );

export const useSetActive = () =>
  useMutate<{ customer: string; username: string; active: boolean }>(
    (v) => api<ManagedUser>(`/projects/${encodeURIComponent(v.customer)}/users/${encodeURIComponent(v.username)}/active`, {
      method: 'PATCH',
      json: { active: v.active },
    }),
    'Saved',
  );

/** Replaces the permissions set on the user themselves; the role's come on top. */
/** Emails a new invitation to a user who hasn't chosen a password yet. */
export const useResendInvite = () =>
  useMutate<{ customer: string; username: string }>(
    (v) => api<ManagedUser>(`/projects/${encodeURIComponent(v.customer)}/users/${encodeURIComponent(v.username)}/invite`, { method: 'POST' }),
    'Invitation sent',
  );

export const useSetPermissions = () =>
  useMutate<{ customer: string; username: string; permissions: string[] }>(
    (v) => api<ManagedUser>(`/projects/${encodeURIComponent(v.customer)}/users/${encodeURIComponent(v.username)}/permissions`, {
      method: 'PATCH',
      json: { permissions: v.permissions },
    }),
    'Saved',
  );

export interface NewUser {
  customer: string;
  username: string;
  email: string;
  firstname: string;
  roleId: string;
}

export const useCreateUser = () =>
  useMutate<NewUser, ManagedUser>(
    ({ customer, ...body }) => api<ManagedUser>(`/projects/${encodeURIComponent(customer)}/users`, { method: 'POST', json: body }),
    'User created',
  );

/** Switching a project changes its row and the audit log. */
export interface CustomerInput {
  description: string;
  /** Minutes. */
  sessionTokenTimeout: number;
  /** Minutes. */
  verificationTokenTimeout: number;
  /** A role id; left out when adding, where the built-in USER applies. */
  defaultUserRole?: string;
}

export const useCreateCustomer = () =>
  useMutate<CustomerInput & { name: string }, CustomerSummary>(
    (body) => api<CustomerSummary>('/customers', { method: 'POST', json: body }),
    'Customer added',
  );

export const useUpdateCustomer = () =>
  useMutate<CustomerInput & { customer: string }, CustomerSummary>(
    ({ customer, ...body }) => api<CustomerSummary>(`/customers/${encodeURIComponent(customer)}`, { method: 'PATCH', json: body }),
    'Saved',
  );

export const useSetProjectEnabled = () =>
  useMutate<{ customer: string; enabled: boolean }, CustomerSummary>(
    (v) => api<CustomerSummary>(`/customers/${encodeURIComponent(v.customer)}/enabled`, { method: 'PATCH', json: { enabled: v.enabled } }),
    'Saved',
  );

/** `name` is saved as the id; the account type follows from the permissions on the server. */
export interface RoleInput {
  name: string;
  description: string;
  customers: string[];
  permissions: string[];
}

export const useCreateRole = () =>
  useMutate<RoleInput, RoleItem>((body) => api<RoleItem>('/roles', { method: 'POST', json: body }), 'Role created');

export const usePermission = (id: string) =>
  useQuery({
    queryKey: ['permissions', 'one', id],
    queryFn: () => api<PermissionItem>(`/permissions/${encodeURIComponent(id)}`),
    enabled: !!id,
  });

export const useRole = (id: string) =>
  useQuery({
    queryKey: ['roles', 'one', id],
    queryFn: () => api<RoleItem>(`/roles/${encodeURIComponent(id)}`),
    enabled: !!id,
  });

export const useUpdateRole = () =>
  useMutate<RoleInput & { id: string }, RoleItem>(
    ({ id, ...body }) => api<RoleItem>(`/roles/${encodeURIComponent(id)}`, { method: 'PATCH', json: body }),
    'Role saved',
  );

export const useDeleteRole = () =>
  useMutate<string>((id) => api(`/roles/${encodeURIComponent(id)}`, { method: 'DELETE' }), 'Role deleted');

export interface PermissionInput {
  name: string;
  customers: string[];
  description: string;
}

export const useCreatePermission = () =>
  useMutate<PermissionInput, PermissionItem>(
    (body) => api<PermissionItem>('/permissions', { method: 'POST', json: body }),
    'Permission created',
  );

export const useDeletePermission = () =>
  useMutate<string>((id) => api(`/permissions/${encodeURIComponent(id)}`, { method: 'DELETE' }), 'Permission deleted');

export const useUpdatePermission = () =>
  useMutate<PermissionInput & { id: string }, PermissionItem>(
    ({ id, ...body }) => api<PermissionItem>(`/permissions/${encodeURIComponent(id)}`, { method: 'PATCH', json: body }),
    'Permission updated',
  );
