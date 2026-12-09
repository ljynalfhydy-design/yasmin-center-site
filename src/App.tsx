/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import {
  LoginScreen,
  RoleSelectScreen,
  SignupScreen,
} from './screens/AuthScreens';
import { HomeScreen } from './screens/HomeScreen';
import { ChildrenScreen } from './screens/ChildrenScreen';
import { AttendanceScreen } from './screens/AttendanceScreen';
import { ProgramsScreen } from './screens/ProgramsScreen';
import { ActivitiesScreen } from './screens/ActivitiesScreen';
import { ScheduleScreen } from './screens/ScheduleScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { AccountScreen } from './screens/AccountScreen';
import { ProgramRegisterScreen } from './screens/ProgramRegisterScreen';
import { PaymentScreen } from './screens/PaymentScreen';
import { PricingScreen } from './screens/PricingScreen';
import { AnnouncementsScreen } from './screens/AnnouncementsScreen';
import { ParentMessagesScreen } from './screens/ParentMessagesScreen';
import { StaffDashboardScreen } from './screens/StaffDashboardScreen';
import { StaffAttendanceScreen } from './screens/StaffAttendanceScreen';
import { StaffMessagesScreen } from './screens/StaffMessagesScreen';
import { StaffProfileScreen } from './screens/StaffProfileScreen';
import {
  StaffActivitiesScreen,
  StaffEvaluationsScreen,
} from './screens/StaffManageScreens';
import { AdminDashboardScreen } from './screens/AdminDashboardScreen';
import {
  AdminAnnouncementsScreen,
  AdminAttendanceScreen,
  AdminChildrenScreen,
  AdminPaymentsScreen,
  AdminReportsScreen,
  AdminStaffScreen,
} from './screens/AdminManageScreens';
import { AiAssistantScreen } from './screens/AiAssistantScreen';

const MainRouter: React.FC = () => {
  const { currentScreen, userRole, activeStaff, toastMessage } = useApp();

  const renderScreen = () => {
    if (currentScreen === 'splash' || currentScreen === 'role-select') {
      return <RoleSelectScreen />;
    }
    if (currentScreen === 'login') return <LoginScreen />;
    if (currentScreen === 'signup') return <SignupScreen />;

    // Center Director Route Isolation
    if (userRole === 'admin') {
      switch (currentScreen) {
        case 'admin-payments':
          return (
            <AppShell>
              <AdminPaymentsScreen />
            </AppShell>
          );
        case 'admin-attendance':
          return (
            <AppShell>
              <AdminAttendanceScreen />
            </AppShell>
          );
        case 'admin-children':
          return (
            <AppShell>
              <AdminChildrenScreen />
            </AppShell>
          );
        case 'admin-staff':
          return (
            <AppShell>
              <AdminStaffScreen />
            </AppShell>
          );
        case 'admin-reports':
          return (
            <AppShell>
              <AdminReportsScreen />
            </AppShell>
          );
        case 'admin-announcements':
          return (
            <AppShell>
              <AdminAnnouncementsScreen />
            </AppShell>
          );
        case 'admin-ai':
          return (
            <AppShell>
              <AiAssistantScreen />
            </AppShell>
          );
        case 'admin-home':
        default:
          return (
            <AppShell>
              <AdminDashboardScreen />
            </AppShell>
          );
      }
    }

    // Strict Staff Route Isolation
    if (userRole === 'staff') {
      if (!activeStaff) return <LoginScreen />;
      switch (currentScreen) {
        case 'staff-attendance':
          return (
            <AppShell>
              <StaffAttendanceScreen />
            </AppShell>
          );
        case 'staff-messages':
          return (
            <AppShell>
              <StaffMessagesScreen />
            </AppShell>
          );
        case 'staff-evaluations':
          return (
            <AppShell>
              <StaffEvaluationsScreen />
            </AppShell>
          );
        case 'staff-activities':
          return (
            <AppShell>
              <StaffActivitiesScreen />
            </AppShell>
          );
        case 'staff-ai':
          return (
            <AppShell>
              <AiAssistantScreen />
            </AppShell>
          );
        case 'staff-profile':
          return (
            <AppShell>
              <StaffProfileScreen />
            </AppShell>
          );
        case 'staff-home':
        default:
          return (
            <AppShell>
              <StaffDashboardScreen />
            </AppShell>
          );
      }
    }

    // Parent Routes (blocks staff-* screens)
    switch (currentScreen) {
      case 'home':
        return (
          <AppShell>
            <HomeScreen />
          </AppShell>
        );
      case 'children':
        return (
          <AppShell>
            <ChildrenScreen />
          </AppShell>
        );
      case 'attendance':
        return (
          <AppShell>
            <AttendanceScreen />
          </AppShell>
        );
      case 'programs':
        return (
          <AppShell>
            <ProgramsScreen />
          </AppShell>
        );
      case 'activities':
        return (
          <AppShell>
            <ActivitiesScreen />
          </AppShell>
        );
      case 'schedule':
        return (
          <AppShell>
            <ScheduleScreen />
          </AppShell>
        );
      case 'notifications':
        return (
          <AppShell>
            <NotificationsScreen />
          </AppShell>
        );
      case 'account':
        return (
          <AppShell>
            <AccountScreen />
          </AppShell>
        );
      case 'program-register':
        return (
          <AppShell>
            <ProgramRegisterScreen />
          </AppShell>
        );
      case 'payment':
        return (
          <AppShell>
            <PaymentScreen />
          </AppShell>
        );
      case 'pricing':
        return (
          <AppShell>
            <PricingScreen />
          </AppShell>
        );
      case 'announcements':
        return (
          <AppShell>
            <AnnouncementsScreen />
          </AppShell>
        );
      case 'parent-messages':
        return (
          <AppShell>
            <ParentMessagesScreen />
          </AppShell>
        );
      case 'ai-assistant':
        return (
          <AppShell>
            <AiAssistantScreen />
          </AppShell>
        );
      default:
        return (
          <AppShell>
            <HomeScreen />
          </AppShell>
        );
    }
  };

  return (
    <>
      {renderScreen()}

      {/* Non-blocking Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md bg-[#1E1B18] text-white px-4 py-3 rounded-2xl shadow-lg flex items-center gap-2.5 text-sm font-medium"
        >
          <CheckCircle2 className="w-5 h-5 text-[#FB923C] shrink-0" />
          <span className="leading-snug">{toastMessage}</span>
        </div>
      )}
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
}
