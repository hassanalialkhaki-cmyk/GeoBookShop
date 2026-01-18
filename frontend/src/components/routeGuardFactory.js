import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

class RouteGuardFactory {
  static createGuard(type, props) {
    const guards = {
      protected: () => <ProtectedRouteGuard {...props} />,
      public: () => <PublicRouteGuard {...props} />,
      role: () => <RoleBasedRouteGuard {...props} />,
      admin: () => <AdminRouteGuard {...props} />
    };

    const guard = guards[type];
    if (!guard) {
      throw new Error(`Unknown guard type: ${type}`);
    }

    return guard();
  }
}

// Base Route Guard Component
class BaseRouteGuard {
  static isAuthenticated() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return !!(token && user);
  }

  static getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  static getUserRole() {
    const user = this.getUser();
    return user?.role || null;
  }

  static hasRole(requiredRole) {
    const userRole = this.getUserRole();
    return userRole === requiredRole;
  }

  static hasAnyRole(requiredRoles) {
    const userRole = this.getUserRole();
    return requiredRoles.includes(userRole);
  }
}

// Protected Route Guard - Requires Authentication
const ProtectedRouteGuard = ({ children, redirectTo = '/signin' }) => {
  const location = useLocation();

  if (!BaseRouteGuard.isAuthenticated()) {
    // Save the attempted location for redirect after login
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  return children;
};

// Public Route Guard - Redirects if already authenticated
const PublicRouteGuard = ({ children, redirectTo = '/' }) => {
  if (BaseRouteGuard.isAuthenticated()) {
    return <Navigate to={redirectTo} replace />;
  }

  return children;
};

// Role-Based Route Guard - Requires specific role
const RoleBasedRouteGuard = ({ 
  children, 
  requiredRole, 
  redirectTo = '/',
  unauthorizedRedirect = '/unauthorized' 
}) => {
  const location = useLocation();

  if (!BaseRouteGuard.isAuthenticated()) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  if (!BaseRouteGuard.hasRole(requiredRole)) {
    return <Navigate to={unauthorizedRedirect} replace />;
  }

  return children;
};

// Admin Route Guard - Requires admin role
const AdminRouteGuard = ({ 
  children, 
  redirectTo = '/signin',
  unauthorizedRedirect = '/unauthorized' 
}) => {
  const location = useLocation();

  if (!BaseRouteGuard.isAuthenticated()) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (!BaseRouteGuard.hasRole('admin')) {
    return <Navigate to={unauthorizedRedirect} replace />;
  }

  return children;
};

export { 
  RouteGuardFactory, 
  BaseRouteGuard,
  ProtectedRouteGuard, 
  PublicRouteGuard, 
  RoleBasedRouteGuard,
  AdminRouteGuard 
};