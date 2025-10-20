import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Auth/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import MainLayout from './components/Layout/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Device Pages
import DeviceList from './pages/Devices/DeviceList';
import DeviceDetail from './pages/Devices/DeviceDetail';
import DeviceForm from './pages/Devices/DeviceForm';

// Alert Pages
import AlertList from './pages/Alerts/AlertList';
import AlertRuleManager from './pages/Alerts/AlertRuleManager';

// Employee Pages
import EmployeeList from './pages/Employees/EmployeeList';
import EmployeeDetail from './pages/Employees/EmployeeDetail';
import EmployeeForm from './pages/Employees/EmployeeForm';
import DepartmentManager from './pages/Employees/DepartmentManager';

// Automation Pages
import VlanConfig from './pages/Automation/VlanConfig';
import RoutingConfig from './pages/Automation/RoutingConfig';
import BackupManager from './pages/Automation/BackupManager';
import UserAccessManager from './pages/Automation/UserAccessManager';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />

          {/* Device Routes */}
          <Route path="devices" element={<DeviceList />} />
          <Route path="devices/new" element={<DeviceForm />} />
          <Route path="devices/:id" element={<DeviceDetail />} />
          <Route path="devices/:id/edit" element={<DeviceForm />} />

          {/* Alert Routes */}
          <Route path="alerts" element={<AlertList />} />
          <Route path="alerts/rules" element={<AlertRuleManager />} />

          {/* Employee Routes */}
          <Route path="employees" element={<EmployeeList />} />
          <Route path="employees/new" element={<EmployeeForm />} />
          <Route path="employees/departments" element={<DepartmentManager />} />
          <Route path="employees/:id" element={<EmployeeDetail />} />
          <Route path="employees/:id/edit" element={<EmployeeForm />} />

          {/* Automation Routes */}
          <Route path="automation/vlan" element={<VlanConfig />} />
          <Route path="automation/routing" element={<RoutingConfig />} />
          <Route path="automation/backup" element={<BackupManager />} />
          <Route path="automation/user-access" element={<UserAccessManager />} />

          <Route path="chatbot" element={<div style={{ padding: '24px' }}>Chatbot page coming soon...</div>} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
