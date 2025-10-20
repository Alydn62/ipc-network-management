import { NodeSSH } from 'node-ssh';
import { query } from '../../../shared/database/db.js';

/**
 * VLAN templates for common configurations
 */
export const VLAN_TEMPLATES = {
  guest: {
    name: 'Guest Network',
    description: 'Guest WiFi network with restricted access',
    vlan_range: '100-199',
  },
  management: {
    name: 'Management Network',
    description: 'Management VLAN for network devices',
    vlan_range: '10-20',
  },
  data: {
    name: 'Data Network',
    description: 'General data network for users',
    vlan_range: '200-299',
  },
  voice: {
    name: 'Voice Network',
    description: 'VoIP and telephony traffic',
    vlan_range: '300-399',
  },
};

/**
 * Configure VLAN on a device
 * @param {string} deviceId - Device UUID
 * @param {number} vlanId - VLAN ID
 * @param {string} vlanName - VLAN name
 * @param {string} ports - Ports to assign (e.g., "1-10,15")
 * @returns {Promise<Object>} Configuration result
 */
export const configureVLAN = async (deviceId, vlanId, vlanName, ports) => {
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
    const commands = generateCommands(vlanId, vlanName, ports);

    // Execute commands via SSH
    const result = await executeSSH(device, commands);

    // Log automation action
    await logAutomation(deviceId, 'VLAN Configuration', {
      vlan_id: vlanId,
      vlan_name: vlanName,
      ports: ports,
      status: result.success ? 'success' : 'failed',
      output: result.output,
    });

    return result;
  } catch (error) {
    console.error('Configure VLAN error:', error);
    await logAutomation(deviceId, 'VLAN Configuration', {
      status: 'error',
      error: error.message,
    });
    throw error;
  }
};

/**
 * Generate Cisco IOS commands for VLAN configuration
 * @param {number} vlanId - VLAN ID
 * @param {string} vlanName - VLAN name
 * @param {string} ports - Ports to assign
 * @returns {Array} Array of commands
 */
export const generateCommands = (vlanId, vlanName, ports) => {
  const commands = [
    'configure terminal',
    `vlan ${vlanId}`,
    `name ${vlanName}`,
    'exit',
  ];

  // Add port assignments if ports specified
  if (ports && ports.trim() !== '') {
    const portRanges = ports.split(',');
    portRanges.forEach((range) => {
      commands.push(`interface range fa0/${range.trim()}`);
      commands.push('switchport mode access');
      commands.push(`switchport access vlan ${vlanId}`);
      commands.push('exit');
    });
  }

  commands.push('end');
  commands.push('write memory');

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
    // Connect to device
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

    // Execute commands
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
 * Verify VLAN configuration
 * @param {string} deviceId - Device UUID
 * @param {number} vlanId - VLAN ID to verify
 * @returns {Promise<Object>} Verification result
 */
export const verifyVLAN = async (deviceId, vlanId) => {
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
    const ssh = new NodeSSH();

    await ssh.connect({
      host: device.ip_address,
      username: device.ssh_username || 'admin',
      password: device.ssh_password || 'cisco',
      port: device.ssh_port || 22,
    });

    // Execute show vlan command
    const result = await ssh.execCommand(`show vlan id ${vlanId}`);
    ssh.dispose();

    const exists = result.stdout.includes(`${vlanId}`) && !result.stderr.includes('not found');

    await logAutomation(deviceId, 'VLAN Verification', {
      vlan_id: vlanId,
      exists: exists,
      output: result.stdout,
    });

    return {
      success: exists,
      exists: exists,
      output: result.stdout,
    };
  } catch (error) {
    console.error('Verify VLAN error:', error);
    throw error;
  }
};

/**
 * Get VLAN templates
 * @returns {Array} VLAN templates
 */
export const getTemplates = () => {
  return [
    {
      id: 1,
      name: 'Guest Network',
      vlan_id: 100,
      description: 'Guest WiFi network with restricted access',
      vlan_range: '100-199',
      ports: []
    },
    {
      id: 2,
      name: 'Management Network',
      vlan_id: 10,
      description: 'Management VLAN for network devices',
      vlan_range: '10-20',
      ports: []
    },
    {
      id: 3,
      name: 'Data Network',
      vlan_id: 200,
      description: 'General data network for users',
      vlan_range: '200-299',
      ports: []
    },
    {
      id: 4,
      name: 'Voice Network',
      vlan_id: 300,
      description: 'VoIP and telephony traffic',
      vlan_range: '300-399',
      ports: []
    },
    {
      id: 5,
      name: 'IoT/Devices',
      vlan_id: 400,
      description: 'Internet of Things and smart devices',
      vlan_range: '400-499',
      ports: []
    }
  ];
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
  configureVLAN,
  generateCommands,
  verifyVLAN,
  getTemplates,
  VLAN_TEMPLATES,
};
