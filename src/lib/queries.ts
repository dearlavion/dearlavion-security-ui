import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import { toast } from '../components/toastStore';
import type {
  ApprovalStatus, AuditEntry, ManagedUser, PendingAdmin, PermissionItem, CustomerSummary, ProjectUserPage, RoleItem,
  PermissionPage, ScopedRolePage, UserPage,
} from './types';

/** The scope of a role: `''` is the defaults every project shares, otherwise a project. */
export type Scope = string;
const rolesPath = (scope: Scope) => (scope ? `/projects/${encodeURIComponent(scope)}/roles` : '/defaults/roles');

export const useProjects = () => useQuery({ queryKey: ['projects'], queryFn: () => api<CustomerSummary[]>('/customers') });

export const useApprovals = () => useQuery({ queryKey: ['approvals'], queryFn: () => api<PendingAdmin[]>('/approvals') });

export const useAudit = () => useQuery({ queryKey: ['audit'], queryFn: () => api<AuditEntry[]>('/audit?limit=100') });

export interface UserFilter {
  role: 'ADMIN' | 'USER';
  status?: ApprovalStatus;
  q: string;
  /** 1-based, like the Pagination component. */
  page: number;
  size: number;
}

export function useProjectUsers(customer: string, f: UserFilter) {
  const params = new URLSearchParams({ role: f.role, page: String(f.page - 1), size: String(f.size) });
  if (f.status) params.set('status', f.status);
  if (f.q.trim()) params.set('q', f.q.trim());
  return useQuery({
    queryKey: ['users', customer, f],
    queryFn: () => api<UserPage>(`/projects/${encodeURIComponent(customer)}/users?${params}`),
    placeholderData: keepPreviousData,
  });
}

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

/** What a list shows. `customer`: `''` everything, `'*'` only what applies to all projects, a project = that plus its own. */
export interface CatalogFilter {
  customer: string;
  q: string;
  /** 1-based, like the Pagination component. */
  page: number;
  size: number;
}

function catalogParams(f: CatalogFilter) {
  const params = new URLSearchParams({ page: String(f.page - 1), size: String(f.size) });
  if (f.customer) params.set('customer', f.customer);
  if (f.q.trim()) params.set('q', f.q.trim());
  return params;
}

export const useRoles = (f: CatalogFilter) =>
  useQuery({
    queryKey: ['roles', f],
    queryFn: () => api<ScopedRolePage>(`/roles?${catalogParams(f)}`),
    placeholderData: keepPreviousData,
  });

/** `project`: only permissions that name it, without the ones open to all projects. */
export const usePermissions = (f: CatalogFilter & { project?: string }) =>
  useQuery({
    queryKey: ['permissions', f],
    queryFn: () => {
      const params = catalogParams(f);
      if (f.project) params.set('project', f.project);
      return api<PermissionPage>(`/permissions?${params}`);
    },
    placeholderData: keepPreviousData,
  });

/** Roles, permissions, approvals and counts all depend on each other, so any change refreshes them all. */
function useMutate<T, R = unknown>(mutationFn: (v: T) => Promise<R>, done: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await Promise.all(['projects', 'users', 'approvals', 'roles', 'permissions', 'audit'].map((key) => qc.invalidateQueries({ queryKey: [key] })));
      toast.success(done);
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

interface Decision {
  customer: string;
  username: string;
  status: ApprovalStatus;
  /** Needed to approve: giving the role is the approval. */
  roleId?: string;
}

export const useDecide = (done = 'Saved') =>
  useMutate<Decision>(
    (d) => api<ManagedUser>(`/projects/${encodeURIComponent(d.customer)}/users/${encodeURIComponent(d.username)}/approval`, {
      method: 'PATCH',
      json: { status: d.status, roleId: d.roleId },
    }),
    done,
  );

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

export interface NewUser {
  customer: string;
  username: string;
  email: string;
  password: string;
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
  /** Hours. */
  session: number;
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

/** A role is a name, a description and the permissions it links; its account type follows from them on the server. */
export interface RoleInput {
  name: string;
  description: string;
  permissionKeys: string[];
}

export const useCreateRole = () =>
  useMutate<RoleInput & { scope: Scope }, RoleItem>(
    ({ scope, ...body }) => api<RoleItem>(rolesPath(scope), { method: 'POST', json: body }),
    'Role created',
  );

export const useUpdateRole = () =>
  useMutate<Partial<RoleInput> & { scope: Scope; id: string }, RoleItem>(
    ({ scope, id, ...body }) => api<RoleItem>(`${rolesPath(scope)}/${encodeURIComponent(id)}`, { method: 'PATCH', json: body }),
    'Role updated',
  );

export const useDeleteRole = () =>
  useMutate<{ scope: Scope; id: string }>(
    (v) => api(`${rolesPath(v.scope)}/${encodeURIComponent(v.id)}`, { method: 'DELETE' }),
    'Role deleted',
  );

export interface PermissionInput {
  name: string;
  projects: string[];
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
