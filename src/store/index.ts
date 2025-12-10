import { configureStore } from '@reduxjs/toolkit';
import employeesReducer from './slices/employeesSlice';
import hrManagersReducer from './slices/hrManagersSlice';

export const store = configureStore({
  reducer: {
    employees: employeesReducer,
    hrManagers: hrManagersReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['employees/setSelectedEmployee', 'hrManagers/setSelectedHRManager'],
        // Ignore these field paths in all actions
        ignoredActionPaths: ['meta.arg', 'payload.timestamp'],
        // Ignore these paths in the state
        ignoredPaths: ['employees.selectedEmployee', 'hrManagers.selectedHRManager'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;


