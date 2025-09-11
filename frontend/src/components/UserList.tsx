import { useQuery } from '@tanstack/react-query';
import { userApi } from '../services/api';
import type { User } from '../types';

const UserList = () => {
  const {
    data: users,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['users'],
    queryFn: userApi.getAll,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2 text-muted-foreground">Loading users...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-destructive/10 border border-destructive/20 rounded-lg">
        <h3 className="text-lg font-semibold text-destructive mb-2">
          Error Loading Users
        </h3>
        <p className="text-destructive/80 mb-4">
          {error instanceof Error
            ? error.message
            : 'An unexpected error occurred'}
        </p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Users</h2>
        <button
          onClick={() => refetch()}
          className="px-3 py-1 text-sm bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors"
        >
          Refresh
        </button>
      </div>

      {users && users.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No users found
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {users?.map((user: User) => (
            <div
              key={user.id}
              className="p-6 bg-card border border-border rounded-lg shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-card-foreground">
                  {user.name}
                </h3>
                <p className="text-muted-foreground">{user.email}</p>
                <div className="text-xs text-muted-foreground">
                  <p>ID: {user.id}</p>
                  <p>
                    Created: {new Date(user.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserList;
