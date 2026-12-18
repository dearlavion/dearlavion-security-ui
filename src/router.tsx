import { useEffect } from 'react';
import { createBrowserRouter, Navigate, Outlet, useLocation } from 'react-router';
import { AppShell } from './components/AppShell';
import { Toast } from './components/Toast';
import { refreshSession } from './lib/authApi';
import { useSession } from './lib/session';
import { Administrators } from './pages/Administrators';
import { Audit } from './pages/Audit';
import { Denied } from './pages/Denied';
import { CreateUser } from './pages/CreateUser';
import { CreateRole } from './pages/CreateRole';
import { ForgotPassword } from './pages/ForgotPassword';
import { Login } from './pages/Login';
import { ResetPassword } from './pages/ResetPassword';
import { CustomerDetail } from './pages/CustomerDetail';
import { EditCustomer } from './pages/EditCustomer';
import { CreatePermission } from './pages/CreatePermission';
import { Permissions } from './pages/Permissions';
import { Customers } from './pages/Customers';
import { Roles } from './pages/Roles';
import { Users } from './pages/Users';

/** Tries to restore the session from the refresh cookie once, before rendering anything. */
function Root() {
  const status = useSession((s) => s.status);
  useEffect(() => {
    if (status === 'unknown') void refreshSession();
  }, [status]);
  if (status === 'unknown') return <div className="center-page">✿</div>;
  return (
    <>
      <Outlet />
      <Toast />
    </>
  );
}

/** Only a signed-in SUPERADMIN gets the dashboard; the API enforces the same rule. */
function RequireSuperadmin() {
  const { status, user } = useSession();
  const location = useLocation();
  if (status !== 'authenticated') return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (user?.role !== 'SUPERADMIN') return <Denied />;
  return <AppShell />;
}

export const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      { path: '/login', element: <Login /> },
      { path: '/forgot-password', element: <ForgotPassword /> },
      { path: '/reset-password', element: <ResetPassword /> },
      {
        element: <RequireSuperadmin />,
        children: [
          { path: '/customers', element: <Customers /> },
          { path: '/customers/:customer', element: <CustomerDetail /> },
          { path: '/customers/:customer/edit', element: <EditCustomer /> },
          { path: '/administrators', element: <Administrators /> },
          { path: '/users', element: <Users /> },
          { path: '/users/new', element: <CreateUser /> },
          { path: '/users/:customer/:username', element: <Users /> },
          { path: '/roles', element: <Roles /> },
          { path: '/roles/new', element: <CreateRole /> },
          { path: '/roles/:id', element: <Roles /> },
          { path: '/permissions/:id', element: <Permissions /> },
          { path: '/permissions', element: <Permissions /> },
          { path: '/permissions/new', element: <CreatePermission /> },
          { path: '/audit', element: <Audit /> },
        ],
      },
      // The page used to be called Approvals.
      { path: '/approvals', element: <Navigate to="/administrators" replace /> },
      { path: '/admin-requests', element: <Navigate to="/administrators" replace /> },
      { path: '*', element: <Navigate to="/customers" replace /> },
    ],
  },
]);
