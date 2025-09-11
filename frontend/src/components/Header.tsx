import { useAuth } from '@/middleware/AuthContext';
import { Button } from '@/components/ui/button';
import { getRoleDisplayName } from '@/utils/role.utils';

export function Header() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  if (!user) return null;

  return (
    <header className="bg-card border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-medium text-foreground">{user.name}</p>
              <p className="text-xs text-muted-foreground">
                {getRoleDisplayName(user.role)}
                {user.group?.name && ` • ${user.group.name}`}
                {user.team?.name && ` • ${user.team.name}`}
              </p>
            </div>

            <Button variant="outline" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
