import React from 'react';
import { useAuth } from '@/middleware/AuthContext';
import { UserRole } from '@/constants/user.constant';
import { getRoleDisplayName } from '@/utils/role.utils';

export function DashboardPage() {
  const { user } = useAuth();

  if (!user) return null;

  const getWelcomeMessage = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getRoleBasedContent = () => {
    switch (user.role) {
      case UserRole.ADMIN:
        return {
          title: 'System Overview',
          description:
            'Manage the entire organization including groups, teams, and users.',
          features: [
            'User Management',
            'Group Management',
            'Team Management',
            'System Settings',
          ],
        };
      case UserRole.MANAGER:
        return {
          title: 'Group Management',
          description: `Manage your group${
            user.group?.name ? ` "${user.group.name}"` : ''
          } and its teams.`,
          features: [
            'Team Management',
            'Team Member Management',
            'Group Analytics',
            'Team Performance',
          ],
        };
      case UserRole.SUPERVISOR:
        return {
          title: 'Team Management',
          description: `Manage your team${
            user.team?.name ? ` "${user.team.name}"` : ''
          } and its members.`,
          features: [
            'Team Member Management',
            'Task Assignment',
            'Team Performance',
            'Member Reports',
          ],
        };
      case UserRole.USER:
        return {
          title: 'Personal Dashboard',
          description: 'View your profile and team information.',
          features: [
            'Profile Settings',
            'Team Information',
            'Task View',
            'Personal Reports',
          ],
        };
      default:
        return {
          title: 'Dashboard',
          description: 'Welcome to your dashboard.',
          features: [],
        };
    }
  };

  const roleContent = getRoleBasedContent();

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">
          {getWelcomeMessage()}, {user.name}!
        </h1>
        <p className="text-muted-foreground">
          Welcome to your back office dashboard
        </p>
      </div>

      {/* User Info Card */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h2 className="text-xl font-semibold text-card-foreground mb-4">
          Your Profile
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Name</p>
            <p className="font-medium text-card-foreground">{user.name}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Email</p>
            <p className="font-medium text-card-foreground">{user.email}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Role</p>
            <p className="font-medium text-card-foreground">
              {getRoleDisplayName(user.role)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Organization</p>
            <p className="font-medium text-card-foreground">
              {user.group?.name || 'No group assigned'}
              {user.team?.name && ` • ${user.team.name}`}
            </p>
          </div>
        </div>
      </div>

      {/* Role-based Content */}
      <div className="bg-card rounded-lg border border-border p-6">
        <h2 className="text-xl font-semibold text-card-foreground mb-2">
          {roleContent.title}
        </h2>
        <p className="text-muted-foreground mb-6">{roleContent.description}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {roleContent.features.map((feature, index) => (
            <div
              key={index}
              className="p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
            >
              <h3 className="font-medium text-card-foreground">{feature}</h3>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card rounded-lg border border-border p-6">
          <h3 className="text-sm font-medium text-muted-foreground">
            Account Status
          </h3>
          <p className="text-2xl font-bold text-card-foreground mt-2">Active</p>
        </div>

        <div className="bg-card rounded-lg border border-border p-6">
          <h3 className="text-sm font-medium text-muted-foreground">
            Member Since
          </h3>
          <p className="text-2xl font-bold text-card-foreground mt-2">
            {new Date(user.created_at).toLocaleDateString()}
          </p>
        </div>

        <div className="bg-card rounded-lg border border-border p-6">
          <h3 className="text-sm font-medium text-muted-foreground">
            Last Updated
          </h3>
          <p className="text-2xl font-bold text-card-foreground mt-2">
            {new Date(user.updated_at).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}
