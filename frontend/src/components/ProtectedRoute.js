import React from 'react';
import { RouteGuardFactory } from '../components/routeGuardFactory';

const ProtectedRoute = ({ children, redirectTo = '/signin' }) => {
  return RouteGuardFactory.createGuard('protected', {
    children,
    redirectTo
  });
};

export default ProtectedRoute;