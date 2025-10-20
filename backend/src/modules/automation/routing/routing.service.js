import { NodeSSH } from 'node-ssh';
import { query } from '../../../shared/database/db.js';

/**
 * Configure static route on a device
 * @param {string} deviceId - Device UUID
 * @param {string} destination - Destination network
 * @param {string} mask - Subnet mask
 * @param {string} nextHop - Next hop IP address
 * @param {number} adminDistance - Administrative distance (default: 1)
 * @returns {Promise<Object>} Configuration result
 */
export const configureStaticRoute = async (deviceId, destination, mask, nextHop, adminDistance = 1) => {
  try {
    // Get device info
    const deviceResult = await query(
      'SELECT * FROM devices WHERE id = $1 AND is_active = true',
      [deviceId]
    );

    if (deviceResult.rows.length === 0) {
      throw new Error('Device not found or inactive');
    }

    const device = deviceResult.rows[0];

    // Generate Cisco IOS commands
    const commands = generateRouteCommands(destination, mask, nextHop, adminDistance);

    // Execute commands via SSH
    const result = await executeSSH(device, commands);

    // Log automation action
    await logAutomation(deviceId, 'Static Route Configuration', {
      destination,
      mask,
      next_hop: nextHop,
      admin_distance: adminDistance,
      status: result.success ? 'success' : 'failed',
      output: result.output,
    });

    return result;
  } catch (error) {
    console.error('Configure static route error:', error);
    await logAutomation(deviceId, 'Static Route Configuration', {
      status: 'error',
      error: error.message,
    });
    throw error;
  }
};

/**
 * Generate Cisco IOS commands for static route
 * @param {string} destination - Destination network
 * @param {string} mask - Subnet mask
 * @param {string} nextHop - Next hop IP
 * @param {number} adminDistance - Administrative distance
 * @returns {Array} Array of commands
 */
export const generateRouteCommands = (destination, mask, nextHop, adminDistance) => {
  const commands = [
    'configure terminal',
    `ip route ${destination} ${mask} ${nextHop} ${adminDistance}`,
    'end',
    'write memory',
  ];

  return commands;
};

/**
 * Execute commands on device via SSH
 * @param {Object} device - Device object
 * @param {Array} commands - Commands to execute
 * @returns {Promise<Object>} Execution result
 */
const executeSSH = async (device, commands) => {
  const ssh = new NodeSSH();

  try {
    await ssh.connect({
      host: device.ip_address,
      username: device.ssh_username || 'admin',
      password: device.ssh_password || 'cisco',
      port: device.ssh_port || 22,
      tryKeyboard: true,
      onKeyboardInteractive: (name, instructions, instructionsLang, prompts, finish) => {
        if (prompts.length > 0 && prompts[0].prompt.toLowerCase().includes('password')) {
          finish([device.ssh_password || 'cisco']);
        }
      },
    });

    const commandStr = commands.join('\n');
    const result = await ssh.execCommand(commandStr);

    ssh.dispose();

    return {
      success: result.code === 0,
      output: result.stdout || result.stderr,
      error: result.stderr,
    };
  } catch (error) {
    ssh.dispose();
    return {
      success: false,
      output: '',
      error: error.message,
    };
  }
};

/**
 * Verify route configuration
 * @param {string} deviceId - Device UUID
 * @param {string} destination - Destination network to verify
 * @returns {Promise<Object>} Verification result
 */
export const verifyRoute = async (deviceId, destination) => {
  try {
    const deviceResult = await query(
      'SELECT * FROM devices WHERE id = $1 AND is_active = true',
      [deviceId]
    );

    if (deviceResult.rows.length === 0) {
      throw new Error('Device not found or inactive');
    }

    const device = deviceResult.rows[0];
    const ssh = new NodeSSH();

    await ssh.connect({
      host: device.ip_address,
      username: device.ssh_username || 'admin',
      password: device.ssh_password || 'cisco',
      port: device.ssh_port || 22,
    });

    // Check routing table
    const routeResult = await ssh.execCommand('show ip route');
    const routeExists = routeResult.stdout.includes(destination);

    // Perform ping test if route exists
    let pingSuccess = false;
    if (routeExists) {
      const pingResult = await ssh.execCommand(`ping ${destination} count 5`);
      pingSuccess = pingResult.stdout.includes('!') && !pingResult.stdout.includes('U');
    }

    ssh.dispose();

    await logAutomation(deviceId, 'Route Verification', {
      destination,
      route_exists: routeExists,
      ping_success: pingSuccess,
      output: routeResult.stdout,
    });

    return {
      success: true,
      route_exists: routeExists,
      ping_success: pingSuccess,
      output: routeResult.stdout,
    };
  } catch (error) {
    console.error('Verify route error:', error);
    throw error;
  }
};

/**
 * Delete static route from device
 * @param {string} deviceId - Device UUID
 * @param {string} destination - Destination network
 * @param {string} mask - Subnet mask
 * @param {string} nextHop - Next hop IP
 * @returns {Promise<Object>} Deletion result
 */
export const deleteRoute = async (deviceId, destination, mask, nextHop) => {
  try {
    const deviceResult = await query(
      'SELECT * FROM devices WHERE id = $1 AND is_active = true',
      [deviceId]
    );

    if (deviceResult.rows.length === 0) {
      throw new Error('Device not found or inactive');
    }

    const device = deviceResult.rows[0];

    const commands = [
      'configure terminal',
      `no ip route ${destination} ${mask} ${nextHop}`,
      'end',
      'write memory',
    ];

    const result = await executeSSH(device, commands);

    await logAutomation(deviceId, 'Static Route Deletion', {
      destination,
      mask,
      next_hop: nextHop,
      status: result.success ? 'success' : 'failed',
      output: result.output,
    });

    return result;
  } catch (error) {
    console.error('Delete route error:', error);
    throw error;
  }
};

/**
 * Log automation action to database
 * @param {string} deviceId - Device UUID
 * @param {string} action - Action performed
 * @param {Object} result - Action result
 */
const logAutomation = async (deviceId, action, result) => {
  try {
    await query(
      `INSERT INTO automation_logs
       (device_id, action_type, action_details, status, output)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        deviceId,
        action,
        JSON.stringify(result),
        result.status || 'completed',
        result.output || result.error || '',
      ]
    );
  } catch (error) {
    console.error('Log automation error:', error);
  }
};

export default {
  configureStaticRoute,
  generateRouteCommands,
  verifyRoute,
  deleteRoute,
};
