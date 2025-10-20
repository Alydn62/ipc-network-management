import { NodeSSH } from 'node-ssh';
import { query } from '../../../shared/database/db.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKUP_DIR = path.join(__dirname, '../../../../backups');

// Execute SSH command on device
const executeSSH = async (device, command) => {
  const ssh = new NodeSSH();
  try {
    await ssh.connect({
      host: device.ip_address,
      username: device.ssh_username,
      password: device.ssh_password,
      port: device.ssh_port || 22,
      tryKeyboard: true,
    });

    const result = await ssh.execCommand(command);
    ssh.dispose();
    return result;
  } catch (error) {
    if (ssh.isConnected()) {
      ssh.dispose();
    }
    throw error;
  }
};

// Backup device configuration
export const backupDevice = async (deviceId) => {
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

    // Get running configuration
    const command = 'show running-config';
    const result = await executeSSH(device, command);

    if (result.code !== 0) {
      // Log error
      await logBackupAction(deviceId, 'manual', false, result.stderr || 'Failed to retrieve configuration');
      return {
        success: false,
        message: 'Failed to retrieve device configuration',
        output: result.stderr,
      };
    }

    // Save backup to file
    const backupId = await saveBackupFile(deviceId, device.name, result.stdout);

    // Log success
    await logBackupAction(deviceId, 'manual', true, `Backup created successfully (ID: ${backupId})`);

    return {
      success: true,
      message: 'Configuration backup created successfully',
      backup_id: backupId,
      config_size: result.stdout.length,
    };
  } catch (error) {
    console.error('Backup error:', error);
    await logBackupAction(deviceId, 'manual', false, error.message);
    return {
      success: false,
      message: error.message || 'Backup failed',
    };
  }
};

// Save backup file to disk and database
export const saveBackupFile = async (deviceId, deviceName, configData) => {
  try {
    // Ensure backup directory exists
    await fs.mkdir(BACKUP_DIR, { recursive: true });

    // Generate filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${deviceName}_${timestamp}.cfg`;
    const filepath = path.join(BACKUP_DIR, filename);

    // Write to file
    await fs.writeFile(filepath, configData, 'utf8');

    // Save to database
    const query = `
      INSERT INTO config_backups (device_id, backup_file, config_data, file_size)
      VALUES ($1, $2, $3, $4)
      RETURNING id
    `;
    const result = await query(query, [
      deviceId,
      filename,
      configData,
      configData.length,
    ]);

    return result.rows[0].id;
  } catch (error) {
    console.error('Save backup file error:', error);
    throw error;
  }
};

// Get backup history for device
export const getBackupHistory = async (deviceId) => {
  try {
    const sql = `
      SELECT
        b.id,
        b.device_id,
        d.name AS device_name,
        b.backup_file_path,
        b.backup_size,
        b.created_at
      FROM backups b
      JOIN devices d ON b.device_id = d.id
      WHERE b.device_id = $1
      ORDER BY b.created_at DESC
    `;
    const result = await query(sql, [deviceId]);
    return result.rows;
  } catch (error) {
    console.error('Get backup history error:', error);
    throw error;
  }
};

// Get all backups
export const getAllBackups = async () => {
  try {
    const query = `
      SELECT
        cb.id,
        cb.device_id,
        d.name AS device_name,
        d.ip_address,
        cb.backup_file,
        cb.file_size,
        cb.created_at
      FROM config_backups cb
      JOIN devices d ON cb.device_id = d.id
      ORDER BY cb.created_at DESC
      LIMIT 100
    `;
    const result = await query(query);
    return result.rows;
  } catch (error) {
    console.error('Get all backups error:', error);
    throw error;
  }
};

// Restore backup to device
export const restoreBackup = async (backupId) => {
  try {
    // Get backup info
    const backupQuery = `
      SELECT cb.*, d.name, d.ip_address, d.ssh_username, d.ssh_password, d.ssh_port
      FROM config_backups cb
      JOIN devices d ON cb.device_id = d.id
      WHERE cb.id = $1
    `;
    const backupResult = await query(backupQuery, [backupId]);

    if (backupResult.rows.length === 0) {
      return {
        success: false,
        message: 'Backup not found',
      };
    }

    const backup = backupResult.rows[0];
    const device = {
      ip_address: backup.ip_address,
      ssh_username: backup.ssh_username,
      ssh_password: backup.ssh_password,
      ssh_port: backup.ssh_port,
    };

    // Copy config to device (simplified - actual restore is more complex)
    // In production, you'd need to handle this more carefully
    const command = `configure replace flash:${backup.backup_file}`;
    const result = await executeSSH(device, command);

    if (result.code !== 0) {
      await logBackupAction(backup.device_id, 'restore', false, result.stderr);
      return {
        success: false,
        message: 'Failed to restore configuration',
        output: result.stderr,
      };
    }

    await logBackupAction(backup.device_id, 'restore', true, `Configuration restored from backup ${backupId}`);

    return {
      success: true,
      message: 'Configuration restored successfully',
      output: result.stdout,
    };
  } catch (error) {
    console.error('Restore backup error:', error);
    return {
      success: false,
      message: error.message || 'Restore failed',
    };
  }
};

// Compare two backups
export const compareBackups = async (backup1Id, backup2Id) => {
  try {
    const query = 'SELECT id, config_data, backup_file, created_at FROM config_backups WHERE id = ANY($1)';
    const result = await query(query, [[backup1Id, backup2Id]]);

    if (result.rows.length !== 2) {
      return {
        success: false,
        message: 'One or both backups not found',
      };
    }

    const backup1 = result.rows.find(b => b.id === parseInt(backup1Id));
    const backup2 = result.rows.find(b => b.id === parseInt(backup2Id));

    // Simple line-by-line comparison
    const config1Lines = backup1.config_data.split('\n');
    const config2Lines = backup2.config_data.split('\n');

    const differences = [];
    const maxLines = Math.max(config1Lines.length, config2Lines.length);

    for (let i = 0; i < maxLines; i++) {
      const line1 = config1Lines[i] || '';
      const line2 = config2Lines[i] || '';

      if (line1 !== line2) {
        differences.push({
          line_number: i + 1,
          backup1: line1,
          backup2: line2,
        });
      }
    }

    return {
      success: true,
      backup1: {
        id: backup1.id,
        file: backup1.backup_file,
        created_at: backup1.created_at,
        lines: config1Lines.length,
      },
      backup2: {
        id: backup2.id,
        file: backup2.backup_file,
        created_at: backup2.created_at,
        lines: config2Lines.length,
      },
      differences_count: differences.length,
      differences: differences.slice(0, 100), // Limit to first 100 differences
    };
  } catch (error) {
    console.error('Compare backups error:', error);
    return {
      success: false,
      message: error.message || 'Comparison failed',
    };
  }
};

// Scheduled backup for all devices
export const scheduleBackupAllDevices = async () => {
  try {
    console.log('[Backup Scheduler] Starting scheduled backup...');

    const query = `
      SELECT id, name
      FROM devices
      WHERE is_active = true
      AND ssh_username IS NOT NULL
      AND ssh_password IS NOT NULL
    `;
    const result = await query(query);
    const devices = result.rows;

    console.log(`[Backup Scheduler] Found ${devices.length} devices to backup`);

    const results = [];
    for (const device of devices) {
      console.log(`[Backup Scheduler] Backing up device: ${device.name}`);
      const backupResult = await backupDevice(device.id);
      results.push({
        device_id: device.id,
        device_name: device.name,
        success: backupResult.success,
        message: backupResult.message,
      });
    }

    const successCount = results.filter(r => r.success).length;
    console.log(`[Backup Scheduler] Completed: ${successCount}/${devices.length} successful`);

    return {
      success: true,
      total: devices.length,
      successful: successCount,
      failed: devices.length - successCount,
      results,
    };
  } catch (error) {
    console.error('[Backup Scheduler] Error:', error);
    return {
      success: false,
      message: error.message,
    };
  }
};

// Log backup action
const logBackupAction = async (deviceId, backupType, success, message) => {
  try {
    const query = `
      INSERT INTO automation_logs (device_id, automation_type, action, status, message)
      VALUES ($1, $2, $3, $4, $5)
    `;
    await query(query, [
      deviceId,
      'backup',
      backupType,
      success ? 'success' : 'failed',
      message,
    ]);
  } catch (error) {
    console.error('Log backup action error:', error);
  }
};
