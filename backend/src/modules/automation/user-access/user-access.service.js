import { NodeSSH } from 'node-ssh';
import { query } from '../../../shared/database/db.js';
import crypto from 'crypto';

// Execute SSH command on device
const executeSSH = async (device, commands) => {
  const ssh = new NodeSSH();
  try {
    await ssh.connect({
      host: device.ip_address,
      username: device.ssh_username,
      password: device.ssh_password,
      port: device.ssh_port || 22,
      tryKeyboard: true,
    });

    const commandString = Array.isArray(commands) ? commands.join('\n') : commands;
    const result = await ssh.execCommand(commandString);
    ssh.dispose();
    return result;
  } catch (error) {
    if (ssh.isConnected()) {
      ssh.dispose();
    }
    throw error;
  }
};

// Generate Cisco IOS user commands
export const generateUserCommands = (username, password, privilegeLevel = 15) => {
  // Hash password (simple for demo - in production use proper encryption)
  const encryptedPassword = crypto.createHash('sha256').update(password).digest('hex').substring(0, 16);

  return [
    'configure terminal',
    `username ${username} privilege ${privilegeLevel} secret ${password}`,
    'end',
    'write memory',
  ];
};

// Create user on device
export const createUser = async (deviceId, username, password, privilegeLevel = 15) => {
  try {
    // Get device info
    const deviceQuery = 'SELECT * FROM devices WHERE id = $1 AND is_active = true';
    const deviceResult = await query(deviceQuery, [deviceId]);

    if (deviceResult.rows.length === 0) {
      return {
        success: false,
        message: 'Device not found or inactive',
      };
    }

    const device = deviceResult.rows[0];

    // Check SSH credentials
    if (!device.ssh_username || !device.ssh_password) {
      return {
        success: false,
        message: 'Device SSH credentials not configured',
      };
    }

    // Generate commands
    const commands = generateUserCommands(username, password, privilegeLevel);

    // Execute SSH commands
    const result = await executeSSH(device, commands);

    if (result.code !== 0) {
      await logUserAccessAction(deviceId, 'create_user', username, false, result.stderr);
      return {
        success: false,
        message: 'Failed to create user on device',
        output: result.stderr,
      };
    }

    await logUserAccessAction(deviceId, 'create_user', username, true, `User ${username} created successfully`);

    return {
      success: true,
      message: 'User created successfully',
      username,
      privilege_level: privilegeLevel,
      output: result.stdout,
    };
  } catch (error) {
    console.error('Create user error:', error);
    await logUserAccessAction(deviceId, 'create_user', username, false, error.message);
    return {
      success: false,
      message: error.message || 'User creation failed',
    };
  }
};

// Delete user from device
export const deleteUser = async (deviceId, username) => {
  try {
    // Get device info
    const deviceQuery = 'SELECT * FROM devices WHERE id = $1 AND is_active = true';
    const deviceResult = await query(deviceQuery, [deviceId]);

    if (deviceResult.rows.length === 0) {
      return {
        success: false,
        message: 'Device not found or inactive',
      };
    }

    const device = deviceResult.rows[0];

    // Check SSH credentials
    if (!device.ssh_username || !device.ssh_password) {
      return {
        success: false,
        message: 'Device SSH credentials not configured',
      };
    }

    // Generate delete commands
    const commands = [
      'configure terminal',
      `no username ${username}`,
      'end',
      'write memory',
    ];

    // Execute SSH commands
    const result = await executeSSH(device, commands);

    if (result.code !== 0) {
      await logUserAccessAction(deviceId, 'delete_user', username, false, result.stderr);
      return {
        success: false,
        message: 'Failed to delete user from device',
        output: result.stderr,
      };
    }

    await logUserAccessAction(deviceId, 'delete_user', username, true, `User ${username} deleted successfully`);

    return {
      success: true,
      message: 'User deleted successfully',
      username,
      output: result.stdout,
    };
  } catch (error) {
    console.error('Delete user error:', error);
    await logUserAccessAction(deviceId, 'delete_user', username, false, error.message);
    return {
      success: false,
      message: error.message || 'User deletion failed',
    };
  }
};

// Bulk create users from array
export const bulkCreateUsers = async (deviceId, usersArray) => {
  try {
    const results = [];

    for (const user of usersArray) {
      const { username, password, privilege_level = 15 } = user;

      if (!username || !password) {
        results.push({
          username: username || 'unknown',
          success: false,
          message: 'Username and password are required',
        });
        continue;
      }

      const result = await createUser(deviceId, username, password, privilege_level);
      results.push({
        username,
        success: result.success,
        message: result.message,
      });

      // Small delay between users to avoid overwhelming the device
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    const successCount = results.filter(r => r.success).length;

    return {
      success: true,
      message: `Bulk creation completed: ${successCount}/${usersArray.length} successful`,
      total: usersArray.length,
      successful: successCount,
      failed: usersArray.length - successCount,
      results,
    };
  } catch (error) {
    console.error('Bulk create users error:', error);
    return {
      success: false,
      message: error.message || 'Bulk creation failed',
    };
  }
};

// Parse CSV data (simple implementation)
export const parseCSV = (csvText) => {
  try {
    const lines = csvText.trim().split('\n');
    const users = [];

    // Skip header if present
    const startIndex = lines[0].toLowerCase().includes('username') ? 1 : 0;

    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const parts = line.split(',').map(p => p.trim());

      if (parts.length >= 2) {
        users.push({
          username: parts[0],
          password: parts[1],
          privilege_level: parts[2] ? parseInt(parts[2]) : 15,
        });
      }
    }

    return {
      success: true,
      users,
      count: users.length,
    };
  } catch (error) {
    console.error('Parse CSV error:', error);
    return {
      success: false,
      message: error.message || 'Failed to parse CSV',
    };
  }
};

// Verify user exists on device
export const verifyUser = async (deviceId, username) => {
  try {
    // Get device info
    const deviceQuery = 'SELECT * FROM devices WHERE id = $1 AND is_active = true';
    const deviceResult = await query(deviceQuery, [deviceId]);

    if (deviceResult.rows.length === 0) {
      return {
        success: false,
        message: 'Device not found or inactive',
      };
    }

    const device = deviceResult.rows[0];

    // Check SSH credentials
    if (!device.ssh_username || !device.ssh_password) {
      return {
        success: false,
        message: 'Device SSH credentials not configured',
      };
    }

    // Execute show users command
    const command = `show running-config | include username ${username}`;
    const result = await executeSSH(device, command);

    const userExists = result.stdout.includes(`username ${username}`);

    return {
      success: true,
      user_exists: userExists,
      username,
      output: result.stdout,
    };
  } catch (error) {
    console.error('Verify user error:', error);
    return {
      success: false,
      message: error.message || 'User verification failed',
    };
  }
};

// Log user access action
const logUserAccessAction = async (deviceId, action, username, success, message) => {
  try {
    const query = `
      INSERT INTO automation_logs (device_id, automation_type, action, status, message)
      VALUES ($1, $2, $3, $4, $5)
    `;
    await query(query, [
      deviceId,
      'user_access',
      `${action}:${username}`,
      success ? 'success' : 'failed',
      message,
    ]);
  } catch (error) {
    console.error('Log user access action error:', error);
  }
};
