import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { PrintModal } from './components/PrintModal';
import { GlobalSearchModal } from './components/search/GlobalSearchModal';
import { AuditLogModal } from './components/audit/AuditLogModal';
import { AuthModal } from './components/auth/AuthModal';
import { AuthScreen } from './components/auth/AuthScreen';
import { AuthLoadingSplash } from './components/auth/AuthLoadingSplash';

import { DashboardView } from './components/dashboard/DashboardView';
import { CustomerView } from './components/customers/CustomerView';
import { ProjectView } from './components/projects/ProjectView';
import { BillingView } from './components/billing/BillingView';
import { QuotationView } from './components/quotations/QuotationView';
import { PaymentView } from './components/payments/PaymentView';
import { InventoryView } from './components/inventory/InventoryView';
import { ExpensesView } from './components/expenses/ExpensesView';
import { EmployeesView } from './components/employees/EmployeesView';
import { ReportsView } from './components/reports/ReportsView';
import { SettingsView } from './components/settings/SettingsView';

const AppContent: React.FC = () => {
  const { activeTab, isDarkMode, authModalOpen, setAuthModalOpen, user, authLoading } = useApp();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // 1. Initial Auth Loading State
  if (authLoading) {
    return <AuthLoadingSplash />;
  }

  // 2. Unauthenticated Gatekeeper Guard: Redirect to Auth Screen
  if (!user) {
    return <AuthScreen />;
  }

  // 3. Authenticated App Experience
  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'customers':
        return <CustomerView />;
      case 'projects':
        return <ProjectView />;
      case 'billing':
        return <BillingView />;
      case 'quotation':
        return <QuotationView />;
      case 'payments':
        return <PaymentView />;
      case 'inventory':
        return <InventoryView />;
      case 'expenses':
        return <ExpensesView />;
      case 'employees':
        return <EmployeesView />;
      case 'reports':
        return <ReportsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 font-sans selection:bg-blue-600 selection:text-white">
        {/* Persistent Navigation */}
        <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
        <Navbar sidebarCollapsed={sidebarCollapsed} />

        {/* Main View Area */}
        <main
          className={`pt-20 px-6 pb-12 transition-all duration-300 ${
            sidebarCollapsed ? 'ml-20' : 'ml-64'
          }`}
        >
          <div className="max-w-7xl mx-auto">{renderActiveView()}</div>
        </main>

        {/* Global Modals */}
        <PrintModal />
        <GlobalSearchModal />
        <AuditLogModal />
        <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
