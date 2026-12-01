import { User } from '../types';

export const mockCurrentUser: User = {
  id: 'usr-001',
  name: 'David Lee',
  email: 'david.lee@enterprise.com',
  role: 'Finance Reviewer',
  department: 'Accounts Payable & Treasury',
  status: 'Active',
};

export const mockUsers: User[] = [
  mockCurrentUser,
  {
    id: 'usr-002',
    name: 'Sarah Jenkins',
    email: 'sarah.j@enterprise.com',
    role: 'Operations',
    department: 'Procurement & Logistics',
    status: 'Active',
  },
  {
    id: 'usr-003',
    name: 'Alex Tan',
    email: 'alex.tan@enterprise.com',
    role: 'Admin',
    department: 'IT Systems',
    status: 'Active',
  },
  {
    id: 'usr-004',
    name: 'Elena Rostova',
    email: 'elena.r@enterprise.com',
    role: 'Auditor',
    department: 'Internal Audit',
    status: 'Active',
  },
];
