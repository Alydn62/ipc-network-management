import cron from 'node-cron';
import * as backupService from './backup.service.js';

let schedulerStarted = false;

// Start backup scheduler
export const startBackupScheduler = () => {
  if (schedulerStarted) {
    console.log('[Backup Scheduler] Already running');
    return;
  }

  // Schedule backup at 2 AM daily
  // Cron format: minute hour day month dayOfWeek
  // 0 2 * * * = At 02:00 (2 AM) every day
  cron.schedule('0 2 * * *', async () => {
    console.log('[Backup Scheduler] Starting scheduled backup at', new Date().toISOString());
    const result = await backupService.scheduleBackupAllDevices();
    console.log('[Backup Scheduler] Backup completed:', result);
  });

  schedulerStarted = true;
  console.log('Backup scheduler started (Daily at 2 AM)');
};

// Stop backup scheduler (for testing)
export const stopBackupScheduler = () => {
  schedulerStarted = false;
  console.log('Backup scheduler stopped');
};

// Manual trigger for testing
export const triggerManualBackup = async () => {
  console.log('[Backup Scheduler] Manual backup triggered');
  return await backupService.scheduleBackupAllDevices();
};
