'use client';

import { useGetAdminUsersInfinite } from '@ecomerece/frontend';
import Image from 'next/image';
import { ProtectedPage } from '@/components/protected-page';
import { PageHeader } from '@/components/page-header';
import { QueryState } from '@/components/query-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate, initials } from '@/lib/utils';
import { titleCase } from '@/lib/status';

const roleTone = {
  admin: 'accent',
  vendor: 'success',
  customer: 'secondary',
} as const;

export default function DashboardUsersPage() {
  return (
    <ProtectedPage
      role="admin"
      title="Administrator access required"
      description="User accounts are visible to marketplace administrators only."
    >
      <UsersPanel />
    </ProtectedPage>
  );
}

function UsersPanel() {
  const query = useGetAdminUsersInfinite({ limit: 20 });
  const users = query.data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <>
      <PageHeader
        eyebrow="Marketplace"
        title="Users"
        description="Every account, including restricted and deleted ones."
      />

      <div className="mt-6">
        <QueryState
          isLoading={query.isLoading}
          error={query.error}
          isEmpty={users.length === 0}
          emptyTitle="No users"
          emptyMessage="Accounts appear here after their first sign-in."
          onRetry={() => void query.refetch()}
        >
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="bg-surface-muted text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((user) => (
                  <tr key={user.id} className="bg-card">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary-soft text-[11px] font-bold text-primary">
                          {user.image ? (
                            <Image
                              src={user.image}
                              alt=""
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                          ) : (
                            initials(user.fullName)
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold">
                            {user.fullName || 'Unnamed user'}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email ?? 'No email'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={roleTone[user.role]}>{titleCase(user.role)}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {user.isDeleted ? <Badge tone="destructive">Deleted</Badge> : null}
                        {user.isBanned ? <Badge tone="destructive">Banned</Badge> : null}
                        {user.isBlocked ? <Badge tone="warning">Blocked</Badge> : null}
                        {!user.isDeleted && !user.isBanned && !user.isBlocked ? (
                          <Badge tone="success">Active</Badge>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </QueryState>

        {query.hasNextPage ? (
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => void query.fetchNextPage()}
            disabled={query.isFetchingNextPage}
          >
            {query.isFetchingNextPage ? 'Loading…' : 'Load more'}
          </Button>
        ) : null}
      </div>
    </>
  );
}
