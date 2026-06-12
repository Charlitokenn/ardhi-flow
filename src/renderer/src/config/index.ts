import {
  Users,
  ShoppingCart,
  Wallet,
  FolderKanban,
  Building2,
  MessageSquare,
  LayoutDashboard
} from 'lucide-react'
import logoLight from '../../../../resources/logo-light.png?asset'
import logoDark from '../../../../resources/logo-dark.png?asset'
import favicon from '../../../../resources/icon.png?asset'

export const AppConfig = {
  app: {
    name: 'ArdhiFlow',
    description: 'A boilerplate for building desktop apps with Vite, React, and Electron.',
    darkLogo: logoDark,
    lightLogo: logoLight,
    favicon: favicon,
    version: '0.1.0',
    author: 'Charles Nkonoki'
  }
} as const

// ─── Path constants ────────────────────────────────────────────────────────────
// Use these everywhere instead of raw strings to avoid typos.

// ─── Route constants ───────────────────────────────────────────────────────────
export const ROUTES = {
  orgSelect: '/org-select',
  dashboard:              '/',
  contacts:               '/contacts',
  sales:                  '/sales',
  salesContracts:           '/sales/contracts',
  salesLeaderBoard:       '/sales/leader-board',
  finance:                '/finance',
  financeReceipts:        '/finance/receipts',
  financeExpenses:        '/finance/expenses',
  financeReminder:        '/finance/reminder',
  financeReconciliation:  '/finance/reconciliation',
  financeAging:           '/finance/aging',
  projects:               '/projects',
  suppliers:              '/suppliers',
  messaging:              '/messaging',
} as const

// ─── Page imports ──────────────────────────────────────────────────────────────
// Add / create these files to match your actual pages
import Dashboard          from '@renderer/pages/Dashboard'
import Contacts           from '@renderer/pages/contacts/contact'
import SalesContracts     from '@renderer/pages/sales/contracts'
import SalesLeaderBoard   from '@renderer/pages/sales/leaderboard'
import FinanceReceipts    from '@renderer/pages/finance/Receipts'
import FinanceExpenses    from '@renderer/pages/finance/Expenses'
import FinanceReminder    from '@renderer/pages/finance/reminder'
import FinanceReconciliation from '@renderer/pages/finance/reconciliation'
import FinanceAging       from '@renderer/pages/finance/Aging'
import Projects           from '@renderer/pages/projects/project'
import Suppliers          from '@renderer/pages/suppliers/supplier'
import Messaging          from '@renderer/pages/messaging/messages'

import { AppRoute } from '@renderer/router/router-types'

// ─── Route config ──────────────────────────────────────────────────────────────
// Router, sidebar, and breadcrumbs are all derived from this array.
//
// Rules:
//  • `path`    — absolute path for top-level routes, relative segment for children
//  • `element` — lazy or eager component. On a parent with children, omit this
//                to have the router redirect to the first child (see Sales/Finance).
//  • `showInSidebar` — controls NavMain visibility
//  • `roles`   — coarse access control; checked in ProtectedLayout if needed

export const APP_ROUTES: AppRoute[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: ROUTES.dashboard,
    icon: LayoutDashboard,
    element: Dashboard,
    showInSidebar: true,
    roles: ['admin', 'user'],
  },
  {
    id: 'contacts',
    label: 'Contact',
    path: ROUTES.contacts,
    icon: Users,
    element: Contacts,
    showInSidebar: true,
    roles: ['admin', 'user'],
  },
  {
    id: 'sales',
    label: 'Sales',
    path: ROUTES.sales,
    icon: ShoppingCart,
    showInSidebar: true,
    roles: ['admin', 'user'],
    children: [
      {
        id: 'sales-contracts',
        path: 'contracts',
        label: 'Contracts',
        element: SalesContracts,
      },
      {
        id: 'sales-leader-board',
        path: 'leader-board',
        label: 'Leader Board',
        element: SalesLeaderBoard,
      },
    ],
  },
  {
    id: 'finance',
    label: 'Finance',
    path: ROUTES.finance,
    icon: Wallet,
    showInSidebar: true,
    roles: ['admin', 'user'],
    children: [
      {
        id: 'finance-receipts',
        path: 'receipts',
        label: 'Receipts',
        element: FinanceReceipts,
      },
      {
        id: 'finance-expenses',
        path: 'expenses',
        label: 'Expenses',
        element: FinanceExpenses,
      },
      {
        id: 'finance-reminder',
        path: 'reminder',
        label: 'Reminder',
        element: FinanceReminder,
      },
      {
        id: 'finance-reconciliation',
        path: 'reconciliation',
        label: 'Reconciliation',
        element: FinanceReconciliation,
      },
      {
        id: 'finance-aging',
        path: 'aging',
        label: 'Debtor Aging',
        element: FinanceAging,
      },
    ],
  },
  {
    id: 'projects',
    label: 'Project',
    path: ROUTES.projects,
    icon: FolderKanban,
    element: Projects,
    showInSidebar: true,
    roles: ['admin', 'user'],
  },
  {
    id: 'suppliers',
    label: 'Supplier',
    path: ROUTES.suppliers,
    icon: Building2,
    element: Suppliers,
    showInSidebar: true,
    roles: ['admin', 'user'],
  },
  {
    id: 'messaging',
    label: 'Messages',
    path: ROUTES.messaging,
    icon: MessageSquare,
    element: Messaging,
    showInSidebar: true,
    roles: ['admin', 'user'],
  },
]
