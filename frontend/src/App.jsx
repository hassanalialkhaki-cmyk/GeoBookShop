import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import CreateBook from './pages/CreateBooks';
import ShowBook from './pages/ShowBook';
import EditBook from './pages/EditBook';
import DeleteBook from './pages/DeleteBook';
import SignUpForm from './pages/SignUpForm';
import SignInForm from './pages/SignInForm';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

const App = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>   
      {/* Public Routes */}
      <Route path="/" 
        element={isAuthenticated ? <Navigate to="/books/home" /> : <Navigate to="/books/signin" />} 
      />
      <Route path="/books/signup" element={
        !isAuthenticated ? <SignUpForm /> : <Navigate to="/books/home" />
      } />
      <Route path="/books/signin" element={
        !isAuthenticated ? <SignInForm /> : <Navigate to="/books/home" />
      } />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/books/home" element={<Home />} />
        <Route path="/books/details/:id" element={<ShowBook />} />
        
        {/* Seller and Admin only routes */}
        <Route element={<ProtectedRoute allowedRoles={['seller', 'admin']} />}>
          <Route path="/books/create" element={<CreateBook />} />
          <Route path="/books/edit/:id" element={<EditBook />} />
          <Route path="/books/delete/:id" element={<DeleteBook />} />
        </Route>
      </Route>

      {/* Catch all route */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default App;