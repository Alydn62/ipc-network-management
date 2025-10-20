import cron from 'node-cron';
import { pollAllDevices } from './snmp.service.js';

let schedulerTask = null;

/**
 * Start SNMP polling scheduler
 * Polls all devices every 5 minutes
 */
export const startScheduler = () => {
  if (schedulerTask) {
    console.log('SNMP scheduler already running');
    return;
  }

  // Schedule: Every 5 minutes
  schedulerTask = cron.schedule('*/5 * * * *', async () => {
    console.log('Running scheduled SNMP polling...');
    try {
      const results = await pollAllDevices();
      console.log(`Polling completed: ${results.successful}/${results.total} devices successful`);
    } catch (error) {
      console.error('Scheduled polling failed:', error);
    }
  });

  console.log('SNMP scheduler started (every 5 minutes)');
};

/**
 * Stop SNMP polling scheduler
 */
export const stopScheduler = () => {
  if (schedulerTask) {
    schedulerTask.stop();
    schedulerTask = null;
    console.log('SNMP scheduler stopped');
  }
};

export default {
  startScheduler,
  stopScheduler,
};
