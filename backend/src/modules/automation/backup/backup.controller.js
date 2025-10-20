import * as backupService from './backup.service.js';
import * as backupScheduler from './backup.scheduler.js';

// Manual backup for a device
export const createManualBackup = async (req, res) => {
  try {
    const { deviceId } = req.params;

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'Device ID is required',
      });
    }

    const result = await backupService.backupDevice(deviceId);

    if (result.success) {
      res.json({
        success: true,
        message: 'Backup created successfully',
        data: result,
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
        data: result,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get backup history for a device
export const getBackupHistory = async (req, res) => {
  try {
    const { deviceId } = req.params;

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'Device ID is required',
      });
    }

    const backups = await backupService.getBackupHistory(deviceId);

    res.json({
      success: true,
      message: 'Backup history retrieved',
      data: backups,
      count: backups.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all backups
export const getAllBackups = async (req, res) => {
  try {
    const backups = await backupService.getAllBackups();

    res.json({
      success: true,
      message: 'All backups retrieved',
      data: backups,
      count: backups.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Restore a backup
export const restoreBackup = async (req, res) => {
  try {
    const { backupId } = req.params;

    if (!backupId) {
      return res.status(400).json({
        success: false,
        message: 'Backup ID is required',
      });
    }

    const result = await backupService.restoreBackup(backupId);

    if (result.success) {
      res.json({
        success: true,
        message: 'Backup restored successfully',
        data: result,
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
        data: result,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Compare two backups
export const compareBackups = async (req, res) => {
  try {
    const { backup1Id, backup2Id } = req.query;

    if (!backup1Id || !backup2Id) {
      return res.status(400).json({
        success: false,
        message: 'Both backup IDs are required',
      });
    }

    const result = await backupService.compareBackups(backup1Id, backup2Id);

    if (result.success) {
      res.json({
        success: true,
        message: 'Backups compared successfully',
        data: result,
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
        data: result,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Trigger manual scheduled backup for all devices
export const triggerScheduledBackup = async (req, res) => {
  try {
    const result = await backupScheduler.triggerManualBackup();

    res.json({
      success: true,
      message: 'Scheduled backup triggered',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
