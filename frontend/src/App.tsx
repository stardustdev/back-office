import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/middleware/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Layout } from '@/components/Layout';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DashboardPage } from '@/pages/DashboardPage';
import UserList from './components/UserList';
import ProductList from './components/ProductList';
import { UserRole } from '@/constants/user.constant';

const App = () => {
  const { isAuthenticated, isLoading } = useAuth();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route
        path="/register"
        element={
          isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />
        }
      />

      {/* Protected Routes */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<DashboardPage />} />

                <Route
                  path="/users"
                  element={
                    <ProtectedRoute requiredRole={UserRole.SUPERVISOR}>
                      <div className="space-y-8">
                        <div>
                          <h1 className="text-3xl font-bold text-foreground mb-2">
                            User Management
                          </h1>
                          <p className="text-muted-foreground">
                            Manage users and their roles within the organization
                          </p>
                        </div>
                        <UserList />
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/products"
                  element={
                    <div className="space-y-8">
                      <div>
                        <h1 className="text-3xl font-bold text-foreground mb-2">
                          Product Management
                        </h1>
                        <p className="text-muted-foreground">
                          Manage products and inventory
                        </p>
                      </div>
                      <ProductList />
                    </div>
                  }
                />

                <Route
                  path="/teams"
                  element={
                    <ProtectedRoute requiredRole={UserRole.MANAGER}>
                      <div className="space-y-8">
                        <div>
                          <h1 className="text-3xl font-bold text-foreground mb-2">
                            Team Management
                          </h1>
                          <p className="text-muted-foreground">
                            Manage teams and their members
                          </p>
                        </div>
                        <div className="text-center py-12">
                          <p className="text-muted-foreground">
                            Team management coming soon...
                          </p>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/groups"
                  element={
                    <ProtectedRoute requiredRole={UserRole.ADMIN}>
                      <div className="space-y-8">
                        <div>
                          <h1 className="text-3xl font-bold text-foreground mb-2">
                            Group Management
                          </h1>
                          <p className="text-muted-foreground">
                            Manage organizational groups and structure
                          </p>
                        </div>
                        <div className="text-center py-12">
                          <p className="text-muted-foreground">
                            Group management coming soon...
                          </p>
                        </div>
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* Catch all route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default App;
