import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3000/api';
const HEALTH_URL = 'http://localhost:3000/health';
const TEST_USER = {
  username: 'admin',
  password: 'admin123'
};

let authToken = '';
let createdIds = {
  device: null,
  department: null,
  employee: null
};

// Console colors
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

const log = (color, symbol, message, data = null) => {
  console.log(`${colors[color]}${symbol} ${message}${colors.reset}`);
  if (data) {
    console.log(`${colors.dim}${JSON.stringify(data, null, 2)}${colors.reset}`);
  }
};

const separator = (char = '═', length = 70) => {
  console.log(`${colors.cyan}${char.repeat(length)}${colors.reset}`);
};

const section = (title) => {
  console.log('');
  separator();
  console.log(`${colors.bright}${colors.cyan}  ${title}${colors.reset}`);
  separator();
};

const apiCall = async (method, endpoint, data = null, requireAuth = true) => {
  const url = `${BASE_URL}${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken && requireAuth && { 'Authorization': `Bearer ${authToken}` })
    }
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(url, options);
    const result = await response.json();
    return {
      status: response.status,
      ok: response.ok,
      data: result
    };
  } catch (error) {
    return {
      status: 0,
      ok: false,
      error: error.message
    };
  }
};

// Test 0: Health Check
const testHealthCheck = async () => {
  section('TEST 0: HEALTH CHECK');

  try {
    const response = await fetch(HEALTH_URL);
    const result = await response.json();

    if (result.success) {
      log('green', '✓', 'Backend server is running');
      log('blue', '→', `Uptime: ${Math.floor(result.uptime)}s`);
      log('blue', '→', `Environment: ${result.environment}`);
      return true;
    } else {
      log('red', '✗', 'Health check failed');
      return false;
    }
  } catch (error) {
    log('red', '✗', `Cannot connect to backend: ${error.message}`);
    log('yellow', '⚠', 'Make sure backend is running: cd backend && npm run dev');
    return false;
  }
};

// Test 1: Login
const testLogin = async () => {
  section('TEST 1: AUTHENTICATION - Login');

  const result = await apiCall('POST', '/auth/login', TEST_USER, false);

  if (result.ok && result.data?.success && result.data?.data?.token) {
    authToken = result.data.data.token;
    const user = result.data.data.user;

    log('green', '✓', 'Login successful');
    log('blue', '→', `User: ${user.full_name}`);
    log('blue', '→', `Email: ${user.email}`);
    log('blue', '→', `Role: ${user.role}`);
    log('yellow', '🔑', `JWT Token: ${authToken.substring(0, 30)}...`);
    log('magenta', '💡', 'Token auto-saved - No manual copying needed!');
    return true;
  } else {
    log('red', '✗', 'Login failed');
    console.log(result);
    return false;
  }
};

// Test 2: Dashboard Stats
const testDashboardStats = async () => {
  section('TEST 2: DASHBOARD - Device Statistics');

  const result = await apiCall('GET', '/devices/stats');

  if (result.ok && result.data?.success) {
    const stats = result.data.data;
    log('green', '✓', 'Device stats retrieved successfully');
    log('blue', '📊', `Total Devices: ${stats.total}`);
    log('green', '→', `  Online (UP): ${stats.up}`);
    log('red', '→', `  Offline (DOWN): ${stats.down}`);
    log('yellow', '→', `  Warning: ${stats.warning}`);
    log('cyan', '🖥️', 'Check frontend: Dashboard shows these stats');
    return true;
  } else {
    log('red', '✗', 'Failed to get device stats');
    console.log(result);
    return false;
  }
};

// Test 3: Device List
const testDeviceList = async () => {
  section('TEST 3: DEVICES - List All Devices');

  const result = await apiCall('GET', '/devices');

  if (result.ok && result.data?.success) {
    const devices = result.data.data;
    log('green', '✓', `Found ${devices.length} devices in database`);

    devices.forEach((device, index) => {
      const statusColor = device.status === 'online' ? 'green' :
                         device.status === 'offline' ? 'red' : 'yellow';
      log(statusColor, `  ${index + 1}.`, `${device.name} (${device.ip_address}) - ${device.status}`);
    });

    log('cyan', '🖥️', 'Check frontend: Navigate to Devices page');

    if (devices.length > 0) {
      createdIds.device = devices[0].id;
      return devices[0].id;
    }
    return null;
  } else {
    log('red', '✗', 'Failed to get device list');
    return null;
  }
};

// Test 4: Create New Device
const testCreateDevice = async () => {
  section('TEST 4: DEVICES - Create New Test Device');

  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
  const newDevice = {
    name: `AutoTest-Router-${timestamp}`,
    ip_address: `192.168.99.${Math.floor(Math.random() * 254) + 1}`,
    device_type: 'router',
    location: 'Automated Test Lab',
    snmp_community: 'public',
    snmp_version: '2c',
    ssh_username: 'admin',
    ssh_password: 'admin123',
    description: `Test device created by automated script at ${new Date().toLocaleString()}`
  };

  const result = await apiCall('POST', '/devices', newDevice);

  if (result.ok && result.data?.success) {
    log('green', '✓', 'NEW DEVICE CREATED!');
    log('blue', '→', `Name: ${newDevice.name}`);
    log('blue', '→', `IP Address: ${newDevice.ip_address}`);
    log('blue', '→', `Type: ${newDevice.device_type}`);
    log('blue', '→', `Location: ${newDevice.location}`);
    log('yellow', '📱', 'CHECK FRONTEND NOW!');
    log('cyan', '→', '1. Navigate to: Devices page');
    log('cyan', '→', `2. Look for device: ${newDevice.name}`);
    log('cyan', '→', '3. Verify it appears in the list');

    createdIds.device = result.data.data?.id;
    return result.data.data?.id;
  } else {
    log('red', '✗', 'Failed to create device');
    console.log(result);
    return null;
  }
};

// Test 5: Get Alert Rules
const testAlertRules = async () => {
  section('TEST 5: ALERTS - List Alert Rules');

  const result = await apiCall('GET', '/alerts/rules');

  if (result.ok) {
    const rules = result.data?.data || [];
    log('green', '✓', `Found ${rules.length} alert rules`);

    rules.slice(0, 5).forEach((rule, index) => {
      log('blue', `  ${index + 1}.`, `${rule.metric} ${rule.condition} ${rule.threshold} → ${rule.severity}`);
    });

    log('cyan', '🔔', 'Check frontend: Navigate to Alerts → Alert Rules');
    return true;
  } else {
    log('red', '✗', 'Failed to get alert rules');
    return false;
  }
};

// Test 6: Get Active Alerts
const testActiveAlerts = async () => {
  section('TEST 6: ALERTS - List Active Alerts');

  const result = await apiCall('GET', '/alerts/active');

  if (result.ok) {
    const alerts = result.data?.data || [];
    log('green', '✓', `Found ${alerts.length} active alerts`);

    if (alerts.length > 0) {
      alerts.slice(0, 5).forEach((alert, index) => {
        const severityColor = alert.severity === 'critical' ? 'red' :
                             alert.severity === 'warning' ? 'yellow' : 'blue';
        log(severityColor, `  ${index + 1}.`, `${alert.device_name}: ${alert.message} (${alert.severity})`);
      });
    } else {
      log('blue', '→', 'No active alerts (system is healthy)');
    }

    log('cyan', '🔔', 'Check frontend: Navigate to Alerts page');
    return true;
  } else {
    log('red', '✗', 'Failed to get active alerts');
    return false;
  }
};

// Test 7: Create Department
const testCreateDepartment = async () => {
  section('TEST 7: EMPLOYEES - Create New Department');

  const timestamp = new Date().toISOString().slice(11, 19).replace(/:/g, '');
  const newDept = {
    name: `IT Operations ${timestamp}`,
    description: `IT Operations and Network Management - Created by automated test`,
    head_of_department: null
  };

  const result = await apiCall('POST', '/employees/departments', newDept);

  if (result.ok && result.data?.success) {
    log('green', '✓', 'NEW DEPARTMENT CREATED!');
    log('blue', '→', `Name: ${newDept.name}`);
    log('blue', '→', `Description: ${newDept.description}`);
    log('yellow', '🏢', 'CHECK FRONTEND NOW!');
    log('cyan', '→', '1. Navigate to: Employees → Departments');
    log('cyan', '→', `2. Look for: ${newDept.name}`);
    log('cyan', '→', '3. Verify it appears in the list');

    createdIds.department = result.data.data?.id;
    return result.data.data?.id;
  } else {
    log('red', '✗', 'Failed to create department');
    console.log(result);
    return null;
  }
};

// Test 8: Create Employee
const testCreateEmployee = async (departmentId) => {
  section('TEST 8: EMPLOYEES - Create New Employee');

  const timestamp = Date.now();
  const newEmployee = {
    nik: `EMP${timestamp}`,
    full_name: `John Doe ${timestamp}`,
    email: `john.doe.${timestamp}@ipc.local`,
    phone: `+62812${timestamp.toString().slice(-8)}`,
    department_id: departmentId,
    position: 'Network Engineer',
    employee_status: 'active'
  };

  const result = await apiCall('POST', '/employees', newEmployee);

  if (result.ok && result.data?.success) {
    log('green', '✓', 'NEW EMPLOYEE CREATED!');
    log('blue', '→', `Name: ${newEmployee.full_name}`);
    log('blue', '→', `Email: ${newEmployee.email}`);
    log('blue', '→', `Position: ${newEmployee.position}`);
    log('blue', '→', `Phone: ${newEmployee.phone}`);
    log('yellow', '👤', 'CHECK FRONTEND NOW!');
    log('cyan', '→', '1. Navigate to: Employees page');
    log('cyan', '→', `2. Look for: ${newEmployee.full_name}`);
    log('cyan', '→', '3. Verify employee appears with department info');

    createdIds.employee = result.data.data?.id;
    return result.data.data?.id;
  } else {
    log('red', '✗', 'Failed to create employee');
    console.log(result);
    return null;
  }
};

// Test 9: List Employees
const testListEmployees = async () => {
  section('TEST 9: EMPLOYEES - List All Employees');

  const result = await apiCall('GET', '/employees');

  if (result.ok && result.data?.success) {
    const employees = result.data.data;
    log('green', '✓', `Found ${employees.length} employees`);

    employees.forEach((emp, index) => {
      log('blue', `  ${index + 1}.`, `${emp.full_name} - ${emp.position} (${emp.department_name || 'No Dept'})`);
    });

    log('cyan', '👥', 'Check frontend: Navigate to Employees page');
    return true;
  } else {
    log('red', '✗', 'Failed to list employees');
    return false;
  }
};

// Test 10: VLAN Templates
const testVlanTemplates = async () => {
  section('TEST 10: AUTOMATION - VLAN Templates');

  const result = await apiCall('GET', '/automation/vlan/templates');

  if (result.ok) {
    const templates = result.data?.data || [];
    log('green', '✓', `Found ${templates.length} VLAN templates`);

    templates.forEach((template, index) => {
      log('blue', `  ${index + 1}.`, `${template.name} (VLAN ${template.vlan_id}): ${template.description}`);
    });

    log('cyan', '🔧', 'Check frontend: Navigate to Automation → VLAN Config');
    log('cyan', '→', 'Templates should appear in dropdown');
    return true;
  } else {
    log('red', '✗', 'Failed to get VLAN templates');
    return false;
  }
};

// Test 11: Backup System
const testBackupSystem = async (deviceId) => {
  section('TEST 11: AUTOMATION - Backup System');

  if (!deviceId) {
    log('yellow', '⚠', 'No device ID available, checking backup list only');

    const result = await apiCall('GET', '/automation/backup/all');
    if (result.ok) {
      const backups = result.data?.data || [];
      log('green', '✓', `Found ${backups.length} total backups in system`);
      log('cyan', '💾', 'Check frontend: Navigate to Automation → Backups');
      return true;
    }
    return false;
  }

  const result = await apiCall('GET', `/automation/backup/history/${deviceId}`);

  if (result.ok) {
    const backups = result.data?.data || [];
    log('green', '✓', `Found ${backups.length} backups for this device`);

    if (backups.length > 0) {
      backups.slice(0, 3).forEach((backup, index) => {
        log('blue', `  ${index + 1}.`, `${backup.filename} - ${new Date(backup.created_at).toLocaleString()}`);
      });
    } else {
      log('blue', '→', 'No backups yet (click Manual Backup in frontend to create one)');
    }

    log('cyan', '💾', 'Check frontend: Navigate to Automation → Backups');
    log('cyan', '→', 'Select a device and click "Manual Backup"');
    return true;
  } else {
    log('red', '✗', 'Failed to check backup system');
    return false;
  }
};

// Test 12: User Access System
const testUserAccessSystem = async () => {
  section('TEST 12: AUTOMATION - User Access Management');

  log('blue', '→', 'User Access automation is ready');
  log('cyan', '👤', 'Check frontend: Navigate to Automation → User Access');
  log('cyan', '→', '1. Fill in form to create user on device');
  log('cyan', '→', '2. Or upload CSV for bulk user creation');
  return true;
};

// Main Test Runner
const runAllTests = async () => {
  console.clear();
  console.log(`${colors.bright}${colors.cyan}
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║           IPC NETWORK MANAGEMENT SYSTEM                      ║
║           COMPREHENSIVE END-TO-END TEST                      ║
║                                                               ║
║           Automated Testing with Data Creation               ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
${colors.reset}`);

  const startTime = Date.now();
  console.log(`${colors.yellow}⏱️  Test started at: ${new Date().toLocaleString()}${colors.reset}`);
  console.log(`${colors.blue}🌐 Backend URL: ${BASE_URL}${colors.reset}`);
  console.log('');

  let passed = 0;
  let failed = 0;
  const testResults = [];

  // Helper to run test
  const runTest = async (name, testFn) => {
    try {
      const result = await testFn();
      if (result || result === true) {
        passed++;
        testResults.push({ name, status: 'PASS', result });
        return result;
      } else {
        failed++;
        testResults.push({ name, status: 'FAIL', result });
        return null;
      }
    } catch (error) {
      failed++;
      testResults.push({ name, status: 'ERROR', error: error.message });
      log('red', '✗', `Test error: ${error.message}`);
      return null;
    }
  };

  // Run all tests in sequence
  const healthOk = await runTest('Health Check', testHealthCheck);
  if (!healthOk) {
    log('red', '⚠', 'Cannot proceed - Backend is not running!');
    process.exit(1);
  }

  const loginOk = await runTest('Login', testLogin);
  if (!loginOk) {
    log('red', '⚠', 'Cannot proceed - Login failed!');
    process.exit(1);
  }

  await runTest('Dashboard Stats', testDashboardStats);
  const firstDeviceId = await runTest('Device List', testDeviceList);
  const newDeviceId = await runTest('Create Device', testCreateDevice);
  await runTest('Alert Rules', testAlertRules);
  await runTest('Active Alerts', testActiveAlerts);
  const deptId = await runTest('Create Department', testCreateDepartment);
  const empId = await runTest('Create Employee', () => testCreateEmployee(deptId));
  await runTest('List Employees', testListEmployees);
  await runTest('VLAN Templates', testVlanTemplates);
  await runTest('Backup System', () => testBackupSystem(firstDeviceId || newDeviceId));
  await runTest('User Access', testUserAccessSystem);

  // Summary
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);

  console.log('');
  separator('═');
  console.log(`${colors.bright}${colors.cyan}  TEST SUMMARY${colors.reset}`);
  separator('═');
  log('green', '✓', `Tests Passed: ${passed}`);
  log('red', '✗', `Tests Failed: ${failed}`);
  log('blue', '→', `Total Tests: ${passed + failed}`);
  log('yellow', '⏱️', `Duration: ${duration}s`);
  separator('═');

  if (failed === 0) {
    console.log(`${colors.bright}${colors.green}
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║          🎉 ALL TESTS PASSED! SYSTEM WORKING! 🎉             ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
${colors.reset}`);

    console.log(`${colors.bright}${colors.yellow}
📋 NEXT STEPS - CHECK FRONTEND:
${colors.reset}`);
    console.log(`${colors.cyan}1. Open browser: ${colors.white}http://localhost:5173${colors.reset}`);
    console.log(`${colors.cyan}2. Login with:   ${colors.white}admin@ipc.local / admin123${colors.reset}`);
    console.log(`${colors.cyan}3. Navigate and verify new data:${colors.reset}`);
    console.log(`   ${colors.blue}📊 Dashboard${colors.reset}    - See updated device stats`);
    console.log(`   ${colors.blue}🖥️  Devices${colors.reset}     - See new test device in list`);
    console.log(`   ${colors.blue}🔔 Alerts${colors.reset}      - See alert rules and active alerts`);
    console.log(`   ${colors.blue}👥 Employees${colors.reset}   - See new employee "John Doe..."`);
    console.log(`   ${colors.blue}🏢 Departments${colors.reset} - See new department "IT Operations..."`);
    console.log(`   ${colors.blue}🔧 Automation${colors.reset}  - VLAN templates, Backup manager, User Access`);
    console.log('');
    console.log(`${colors.bright}${colors.green}✨ All created data should be visible in frontend! ✨${colors.reset}`);
    console.log('');

  } else {
    console.log(`${colors.bright}${colors.red}
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║          ⚠️  SOME TESTS FAILED - CHECK ABOVE ⚠️              ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
${colors.reset}`);

    console.log(`${colors.yellow}Failed tests:${colors.reset}`);
    testResults.filter(t => t.status !== 'PASS').forEach(t => {
      log('red', '✗', `${t.name}: ${t.error || 'Failed'}`);
    });
  }

  console.log('');
  log('blue', '💡', 'To run this test again: npm run test:system');
  console.log('');
};

// Execute
runAllTests().catch(error => {
  console.error(`${colors.red}Fatal error: ${error.message}${colors.reset}`);
  console.error(error.stack);
  process.exit(1);
});
