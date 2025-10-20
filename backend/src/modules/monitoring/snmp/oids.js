/**
 * SNMP OID Definitions for Cisco Devices
 */

export const CISCO_OIDS = {
  // CPU Usage
  CPU_5_SEC: '1.3.6.1.4.1.9.2.1.56.0',      // 5 second average
  CPU_1_MIN: '1.3.6.1.4.1.9.2.1.57.0',      // 1 minute average
  CPU_5_MIN: '1.3.6.1.4.1.9.2.1.58.0',      // 5 minute average

  // Memory
  MEMORY_USED: '1.3.6.1.4.1.9.9.48.1.1.1.5.1',
  MEMORY_FREE: '1.3.6.1.4.1.9.9.48.1.1.1.6.1',

  // Interface Statistics
  IF_IN_OCTETS: '1.3.6.1.2.1.2.2.1.10',     // Bytes In
  IF_OUT_OCTETS: '1.3.6.1.2.1.2.2.1.16',    // Bytes Out
  IF_OPER_STATUS: '1.3.6.1.2.1.2.2.1.8',    // Interface status
  IF_DESCR: '1.3.6.1.2.1.2.2.1.2',          // Interface description

  // System Info
  SYS_UPTIME: '1.3.6.1.2.1.1.3.0',
  SYS_NAME: '1.3.6.1.2.1.1.5.0',
  SYS_DESCR: '1.3.6.1.2.1.1.1.0',
};

export const GENERIC_OIDS = {
  // Standard MIB-II OIDs (fallback for non-Cisco)
  SYS_UPTIME: '1.3.6.1.2.1.1.3.0',
  IF_IN_OCTETS: '1.3.6.1.2.1.2.2.1.10',
  IF_OUT_OCTETS: '1.3.6.1.2.1.2.2.1.16',
  IF_OPER_STATUS: '1.3.6.1.2.1.2.2.1.8',
};

export default {
  CISCO_OIDS,
  GENERIC_OIDS,
};
