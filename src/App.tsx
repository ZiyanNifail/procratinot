import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { type ReactNode } from 'react';
import { ThemeProvider } from './contexts/ThemeContext';
import { XPProvider } from './contexts/XPContext';
import { useAuth } from './hooks/useAuth';
import AuthScreen from './screens/Auth';
import DashboardScreen from './screens/Dashboard';
import WorkspaceScreen from './screens/Workspace';
import AssignmentScreen from './screens/Assignment';
import NewAssignmentScreen from './screens/Assignment/NewAssignment';
import TaskDetailScreen from './screens/TaskDetail';
import PomodoroScreen from './screens/Pomodoro';
import ProfileScreen from './screens/Profile';
import AuraScreen from './screens/Aura';
import GroupsScreen from './screens/Groups';
import InviteAcceptScreen from './screens/InviteAccept';
import TaskDocScreen from './screens/TaskDoc';

function LoadingSpinner() {
  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontWeight: 700, fontSize: 16, letterSpacing: '-0.01em' }} className="game-banner">ProcrastiNot</div>
      <div className="ss-caption">Loading…</div>
    </div>
  );
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <LoadingSpinner />;
  if (!isAuthenticated) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <XPProvider>
      <Routes>
        <Route path="/" element={<AuthScreen />} />
        <Route path="/invite/:token" element={<InviteAcceptScreen />} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardScreen /></ProtectedRoute>} />
        <Route path="/groups/:groupId" element={<ProtectedRoute><WorkspaceScreen /></ProtectedRoute>} />
        <Route path="/groups/:groupId/assignments/new" element={<ProtectedRoute><NewAssignmentScreen /></ProtectedRoute>} />
        <Route path="/groups/:groupId/assignments/:assignmentId" element={<ProtectedRoute><AssignmentScreen /></ProtectedRoute>} />
        <Route path="/tasks/:taskId" element={<ProtectedRoute><TaskDetailScreen /></ProtectedRoute>} />
        <Route path="/task-doc/:taskId" element={<ProtectedRoute><TaskDocScreen /></ProtectedRoute>} />
        <Route path="/pomodoro" element={<ProtectedRoute><PomodoroScreen /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfileScreen /></ProtectedRoute>} />
        <Route path="/aura" element={<ProtectedRoute><AuraScreen /></ProtectedRoute>} />
        <Route path="/groups" element={<ProtectedRoute><GroupsScreen /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </XPProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ThemeProvider>
  );
}
