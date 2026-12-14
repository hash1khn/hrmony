import { configureStore } from '@reduxjs/toolkit';
import employeesReducer from './slices/employeesSlice';
import hrManagersReducer from './slices/hrManagersSlice';
import shiftsReducer from './slices/shiftsSlice';
import ticketsReducer from './slices/ticketsSlice';
import attendanceReducer from './slices/attendanceSlice';
import leaveReducer from './slices/leaveSlice';
import organizationReducer from './slices/organizationSlice';
import payrollReducer from './slices/payrollSlice';
import jobsReducer from './slices/jobsSlice';
import announcementsReducer from './slices/announcementSlice';
import dashboardReducer from './slices/dashboardSlice';
import notificationsReducer from './slices/notificationsSlice';
import reportsReducer from './slices/reportsSlice';

export const store = configureStore({
  reducer: {
    employees: employeesReducer,
    hrManagers: hrManagersReducer,
    shifts: shiftsReducer,
    tickets: ticketsReducer,
    attendance: attendanceReducer,
    leave: leaveReducer,
    organization: organizationReducer,
    payroll: payrollReducer,
    jobs: jobsReducer,
    announcements: announcementsReducer,
    dashboard: dashboardReducer,
    notifications: notificationsReducer,
    reports: reportsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: [
          'employees/setSelectedEmployee',
          'hrManagers/setSelectedHRManager',
          'shifts/setSelectedShift',
          'tickets/setSelectedTicket',
          'attendance/setSelectedAttendance',
          'leave/setSelectedLeaveType',
          'leave/setSelectedLeavePolicy',
          'payroll/setSelectedRun',
        ],
        // Ignore these field paths in all actions
        ignoredActionPaths: ['meta.arg', 'payload.timestamp'],
        // Ignore these paths in the state
        ignoredPaths: [
          'employees.selectedEmployee',
          'hrManagers.selectedHRManager',
          'shifts.selectedShift',
          'tickets.selectedTicket',
          'attendance.selectedAttendance',
          'leave.selectedLeaveType',
          'leave.selectedLeavePolicy',
          'payroll.selectedRun',
        ],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;


