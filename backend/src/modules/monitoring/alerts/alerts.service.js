import { query } from '../../../shared/database/db.js';

/**
 * Get active alerts (not resolved)
 * @returns {Promise<Array>} Active alerts
 */
export const getActiveAlerts = async () => {
  try {
    const result = await query(
      `SELECT
        a.id,
        a.device_id,
        a.alert_type,
        a.severity,
        a.message,
        a.is_acknowledged,
        a.acknowledged_at,
        a.acknowledged_by,
        a.is_resolved,
        a.resolved_at,
        a.created_at,
        d.name as device_name,
        d.ip_address,
        u.full_name as acknowledged_by_name
      FROM alerts a
      LEFT JOIN devices d ON a.device_id = d.id
      LEFT JOIN users u ON a.acknowledged_by = u.id
      WHERE a.is_resolved = false
      ORDER BY a.created_at DESC
      LIMIT 100`
    );

    return result.rows;
  } catch (error) {
    console.error('Get active alerts error:', error);
    throw error;
  }
};

/**
 * Get alert history with filters
 * @param {Object} filters - Filter options
 * @returns {Promise<Array>} Alert history
 */
export const getAlertHistory = async (filters = {}) => {
  try {
    let queryText = `
      SELECT
        a.id,
        a.device_id,
        a.alert_type,
        a.severity,
        a.message,
        a.is_acknowledged,
        a.acknowledged_at,
        a.acknowledged_by,
        a.is_resolved,
        a.resolved_at,
        a.created_at,
        d.name as device_name,
        d.ip_address,
        u.full_name as acknowledged_by_name
      FROM alerts a
      LEFT JOIN devices d ON a.device_id = d.id
      LEFT JOIN users u ON a.acknowledged_by = u.id
      WHERE 1=1
    `;

    const params = [];
    let paramCount = 1;

    if (filters.severity) {
      queryText += ` AND a.severity = $${paramCount}`;
      params.push(filters.severity);
      paramCount++;
    }

    if (filters.device_id) {
      queryText += ` AND a.device_id = $${paramCount}`;
      params.push(filters.device_id);
      paramCount++;
    }

    if (filters.is_resolved !== undefined) {
      queryText += ` AND a.is_resolved = $${paramCount}`;
      params.push(filters.is_resolved);
      paramCount++;
    }

    queryText += ' ORDER BY a.created_at DESC LIMIT 100';

    const result = await query(queryText, params);
    return result.rows;
  } catch (error) {
    console.error('Get alert history error:', error);
    throw error;
  }
};

/**
 * Acknowledge alert
 * @param {string} alertId - Alert UUID
 * @param {string} userId - User UUID
 * @returns {Promise<Object>} Updated alert
 */
export const acknowledgeAlert = async (alertId, userId) => {
  try {
    const result = await query(
      `UPDATE alerts
       SET is_acknowledged = true,
           acknowledged_by = $1,
           acknowledged_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [userId, alertId]
    );

    if (result.rows.length === 0) {
      throw new Error('Alert not found');
    }

    return result.rows[0];
  } catch (error) {
    console.error('Acknowledge alert error:', error);
    throw error;
  }
};

/**
 * Resolve alert
 * @param {string} alertId - Alert UUID
 * @returns {Promise<Object>} Updated alert
 */
export const resolveAlert = async (alertId) => {
  try {
    const result = await query(
      `UPDATE alerts
       SET is_resolved = true,
           resolved_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [alertId]
    );

    if (result.rows.length === 0) {
      throw new Error('Alert not found');
    }

    return result.rows[0];
  } catch (error) {
    console.error('Resolve alert error:', error);
    throw error;
  }
};

/**
 * Create new alert
 * @param {Object} data - Alert data
 * @returns {Promise<Object>} Created alert
 */
export const createAlert = async (data) => {
  try {
    const result = await query(
      `INSERT INTO alerts
       (device_id, alert_type, severity, message, is_acknowledged, is_resolved)
       VALUES ($1, $2, $3, $4, false, false)
       RETURNING *`,
      [
        data.device_id,
        data.alert_type || 'system',
        data.severity,
        data.message,
      ]
    );

    return result.rows[0];
  } catch (error) {
    console.error('Create alert error:', error);
    throw error;
  }
};

/**
 * Get alert rules
 * @returns {Promise<Array>} Alert rules
 */
export const getAlertRules = async () => {
  try {
    const result = await query(
      `SELECT ar.*, d.name as device_name
       FROM alert_rules ar
       LEFT JOIN devices d ON ar.device_id = d.id
       WHERE ar.is_enabled = true
       ORDER BY ar.created_at DESC`
    );

    return result.rows;
  } catch (error) {
    console.error('Get alert rules error:', error);
    throw error;
  }
};

/**
 * Create alert rule
 * @param {Object} data - Rule data
 * @returns {Promise<Object>} Created rule
 */
export const createAlertRule = async (data) => {
  try {
    const result = await query(
      `INSERT INTO alert_rules
       (device_id, name, metric, condition, threshold, severity, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, true)
       RETURNING *`,
      [
        data.device_id || null,
        data.name,
        data.metric,
        data.condition,
        data.threshold,
        data.severity,
      ]
    );

    return result.rows[0];
  } catch (error) {
    console.error('Create alert rule error:', error);
    throw error;
  }
};

/**
 * Update alert rule
 * @param {string} ruleId - Rule UUID
 * @param {Object} data - Updated data
 * @returns {Promise<Object>} Updated rule
 */
export const updateAlertRule = async (ruleId, data) => {
  try {
    const updates = [];
    const params = [];
    let paramCount = 1;

    if (data.name !== undefined) {
      updates.push(`name = $${paramCount}`);
      params.push(data.name);
      paramCount++;
    }

    if (data.metric !== undefined) {
      updates.push(`metric = $${paramCount}`);
      params.push(data.metric);
      paramCount++;
    }

    if (data.condition !== undefined) {
      updates.push(`condition = $${paramCount}`);
      params.push(data.condition);
      paramCount++;
    }

    if (data.threshold !== undefined) {
      updates.push(`threshold = $${paramCount}`);
      params.push(data.threshold);
      paramCount++;
    }

    if (data.severity !== undefined) {
      updates.push(`severity = $${paramCount}`);
      params.push(data.severity);
      paramCount++;
    }

    if (data.is_active !== undefined) {
      updates.push(`is_active = $${paramCount}`);
      params.push(data.is_active);
      paramCount++;
    }

    if (updates.length === 0) {
      throw new Error('No fields to update');
    }

    params.push(ruleId);
    const queryText = `
      UPDATE alert_rules
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await query(queryText, params);

    if (result.rows.length === 0) {
      throw new Error('Alert rule not found');
    }

    return result.rows[0];
  } catch (error) {
    console.error('Update alert rule error:', error);
    throw error;
  }
};

/**
 * Delete alert rule
 * @param {string} ruleId - Rule UUID
 * @returns {Promise<Object>} Success message
 */
export const deleteAlertRule = async (ruleId) => {
  try {
    const result = await query(
      'DELETE FROM alert_rules WHERE id = $1 RETURNING id',
      [ruleId]
    );

    if (result.rows.length === 0) {
      throw new Error('Alert rule not found');
    }

    return { message: 'Alert rule deleted successfully' };
  } catch (error) {
    console.error('Delete alert rule error:', error);
    throw error;
  }
};

/**
 * Check alert rules against device metrics
 * @param {string} deviceId - Device UUID
 * @param {Object} metrics - Device metrics (cpu_usage, memory_usage, etc.)
 * @returns {Promise<void>}
 */
export const checkAlertRules = async (deviceId, metrics) => {
  try {
    // Get all active alert rules for this device or global rules
    const rulesResult = await query(
      `SELECT * FROM alert_rules
       WHERE is_enabled = true
       AND (device_id = $1 OR device_id IS NULL)`,
      [deviceId]
    );

    const rules = rulesResult.rows;

    for (const rule of rules) {
      const metricValue = metrics[rule.metric_type];

      if (metricValue === undefined || metricValue === null) {
        continue;
      }

      let shouldAlert = false;

      // Check operator
      switch (rule.operator) {
        case '>':
          shouldAlert = metricValue > rule.threshold;
          break;
        case '<':
          shouldAlert = metricValue < rule.threshold;
          break;
        case '>=':
          shouldAlert = metricValue >= rule.threshold;
          break;
        case '<=':
          shouldAlert = metricValue <= rule.threshold;
          break;
        case '=':
          shouldAlert = metricValue == rule.threshold;
          break;
        case '!=':
          shouldAlert = metricValue != rule.threshold;
          break;
        default:
          shouldAlert = metricValue > rule.threshold;
      }

      if (shouldAlert) {
        // Check if similar alert already exists and is not resolved
        const existingAlert = await query(
          `SELECT id FROM alerts
           WHERE device_id = $1
           AND alert_type = $2
           AND is_resolved = false
           AND created_at > NOW() - INTERVAL '1 hour'`,
          [deviceId, rule.metric_type]
        );

        // Only create new alert if no recent unresolved alert exists
        if (existingAlert.rows.length === 0) {
          await createAlert({
            device_id: deviceId,
            alert_type: rule.metric_type,
            severity: rule.severity,
            message: `${rule.metric_type} is ${metricValue} (threshold: ${rule.operator} ${rule.threshold})`,
          });
        }
      }
    }
  } catch (error) {
    console.error('Check alert rules error:', error);
    // Don't throw - we don't want to break SNMP polling if alert checking fails
  }
};

export default {
  getActiveAlerts,
  getAlertHistory,
  acknowledgeAlert,
  resolveAlert,
  createAlert,
  getAlertRules,
  createAlertRule,
  updateAlertRule,
  deleteAlertRule,
  checkAlertRules,
};
