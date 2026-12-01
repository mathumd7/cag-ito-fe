import React from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card } from '../../components/common/Card';
import { StatusBadge } from '../../components/common/StatusBadge';
import { mockUsers } from '../../mocks/users';

export const UsersPage: React.FC = () => {
  return (
    <PageContainer>
      <PageHeader
        title="Users & Roles"
        subtitle="Manage finance operators, approvers, auditors, and role-based permissions."
      />

      <Card header={<span className="font-semibold text-xs text-slate-800">System Users Directory</span>}>
        <div className="space-y-3">
          {mockUsers.map((user) => (
            <div
              key={user.id}
              className="flex items-center justify-between p-3.5 rounded-lg border border-slate-100 bg-slate-50/50"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-brand-700 text-white font-semibold text-xs flex items-center justify-center">
                  {user.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-800">{user.name}</h4>
                  <p className="text-[11px] text-slate-400">{user.email} &bull; {user.department}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-200/80 text-slate-700 font-medium">
                  {user.role}
                </span>
                <StatusBadge status={user.status} size="sm" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </PageContainer>
  );
};
