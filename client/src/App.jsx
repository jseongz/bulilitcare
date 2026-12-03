import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ParentProvider } from './context/ParentContext';
import Login from './pages/Login';

import AdminLayout from './components/AdminLayout';
import StaffDashboard from './pages/staff/Dashboard';
import Children from './pages/staff/Children';
import ChildDetail from './pages/staff/ChildDetail';
import Parents from './pages/staff/Parents';
import DueOverdue from './pages/staff/DueOverdue';
import GrowthMonitor from './pages/staff/GrowthMonitor';
import Reports from './pages/staff/Reports';
import Cards from './pages/staff/Cards';
import StaffAccounts from './pages/staff/StaffAccounts';
import ActivityLogs from './pages/staff/ActivityLogs';
import Account from './pages/Account';
import StaffAppointments from './pages/staff/StaffAppointments';
import Announcements from './pages/staff/Announcements';
import Inventory from './pages/staff/Inventory';
import PurokReport from './pages/staff/PurokReport';
import ParentAppointments from './pages/parent/ParentAppointments';
import Landing from './pages/Landing';
import Privacy from './pages/Privacy';
import Faqs from './pages/Faqs';
import Terms from './pages/Terms';
import TermsGate from './components/TermsGate';
import StaffSettings from './pages/staff/Settings';

import ParentLayout from './components/ParentLayout';
import ParentDashboard from './pages/parent/Dashboard';
import Profile from './pages/parent/Profile';
import Vaccines from './pages/parent/Vaccines';
import Growth from './pages/parent/Growth';
import DigitalRecord from './pages/parent/DigitalRecord';
import SideEffects from './pages/parent/SideEffects';
import Slots from './pages/staff/Slots';
import Followups from './pages/staff/Followups';
import SymptomLogs from './pages/staff/SymptomLogs';
import Verify from './pages/Verify';
import Reminders from './pages/parent/Reminders';
import HealthCenterInfo from './pages/parent/HealthCenterInfo';
import ParentSettings from './pages/parent/Settings';

function StaffApp() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<StaffDashboard />} />
        <Route path="children" element={<Children />} />
        <Route path="children/:id" element={<ChildDetail />} />
        <Route path="parents" element={<Parents />} />
        <Route path="due" element={<DueOverdue />} />
        <Route path="growth" element={<GrowthMonitor />} />
        <Route path="reports" element={<Reports />} />
        <Route path="cards" element={<Cards />} />
        <Route path="staff" element={['superadmin', 'admin'].includes(user.role) ? <StaffAccounts /> : <Navigate to="/" replace />} />
        <Route path="logs" element={user.role === 'superadmin' ? <ActivityLogs /> : <Navigate to="/" replace />} />
        <Route path="faqs" element={<Faqs />} />
        <Route path="account" element={<Account />} />
        <Route path="appointments" element={<StaffAppointments />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="stock" element={<Inventory />} />
        <Route path="slots" element={<Slots />} />
        <Route path="followups" element={<Followups />} />
        <Route path="symptoms" element={<SymptomLogs />} />
        <Route path="purok" element={<PurokReport />} />
        <Route path="settings" element={<StaffSettings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

function ParentApp() {
  return (
    <ParentProvider>
      <Routes>
        <Route element={<ParentLayout />}>
          <Route index element={<ParentDashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="vaccines" element={<Vaccines />} />
          <Route path="growth" element={<Growth />} />
          <Route path="print" element={<DigitalRecord />} />
          <Route path="side-effects" element={<SideEffects />} />
          <Route path="reminders" element={<Reminders />} />
          <Route path="health-center" element={<HealthCenterInfo />} />
          <Route path="faqs" element={<Faqs />} />
          <Route path="account" element={<Account />} />
          <Route path="appointments" element={<ParentAppointments />} />
          <Route path="settings" element={<ParentSettings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </ParentProvider>
  );
}

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/verify/:token" element={<Verify />} />
      {!user && <Route path="/" element={<Landing />} />}
      {!user && <Route path="/faqs" element={<Faqs />} />}
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/*" element={!user ? <Navigate to="/" replace /> : <TermsGate>{user.role === 'parent' ? <ParentApp /> : <StaffApp />}</TermsGate>} />
    </Routes>
  );
}