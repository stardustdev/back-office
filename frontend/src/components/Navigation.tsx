import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/middleware/AuthContext';
import { UserRole } from '@/constants/user.constant';
import { hasPermission } from '@/utils/role.utils';
import { cn } from '@/lib/utils';

interface NavItem {
  name: string;
  href: string;
  requiredRole?: UserRole;
}

const navigationItems: NavItem[] = [
  {
    name: 'Dashboard',
    href: '/',
  },
  {
    name: 'Users',
    href: '/users',
    requiredRole: UserRole.SUPERVISOR,
  },
  {
    name: 'Teams',
    href: '/teams',
    requiredRole: UserRole.MANAGER,
  },
  {
    name: 'Groups',
    href: '/groups',
    requiredRole: UserRole.ADMIN,
  },
];

export function Navigation() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const visibleItems = navigationItems.filter(
    (item) => !item.requiredRole || hasPermission(user.role, item.requiredRole)
  );

  return (
    <nav className="bg-card border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex space-x-8">
          {visibleItems.map((item) => {
            const isActive =
              location.pathname === item.href ||
              (item.href !== '/' && location.pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  'py-4 px-1 border-b-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                )}
              >
                {item.name}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
