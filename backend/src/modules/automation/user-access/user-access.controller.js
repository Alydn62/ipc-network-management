import * as userAccessService from './user-access.service.js';
import multer from 'multer';

// Configure multer for CSV upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  },
});

// Create single user
export const createUser = async (req, res) => {
  try {
    const { device_id, username, password, privilege_level } = req.body;

    if (!device_id || !username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Device ID, username, and password are required',
      });
    }

    const result = await userAccessService.createUser(
      device_id,
      username,
      password,
      privilege_level || 15
    );

    if (result.success) {
      res.json({
        success: true,
        message: 'User created successfully',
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

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { device_id, username } = req.body;

    if (!device_id || !username) {
      return res.status(400).json({
        success: false,
        message: 'Device ID and username are required',
      });
    }

    const result = await userAccessService.deleteUser(device_id, username);

    if (result.success) {
      res.json({
        success: true,
        message: 'User deleted successfully',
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

// Bulk create users from CSV
export const bulkCreateUsers = async (req, res) => {
  try {
    const { device_id } = req.body;

    if (!device_id) {
      return res.status(400).json({
        success: false,
        message: 'Device ID is required',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'CSV file is required',
      });
    }

    // Parse CSV
    const csvText = req.file.buffer.toString('utf8');
    const parseResult = userAccessService.parseCSV(csvText);

    if (!parseResult.success) {
      return res.status(400).json({
        success: false,
        message: parseResult.message,
      });
    }

    if (parseResult.users.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid users found in CSV file',
      });
    }

    // Bulk create users
    const result = await userAccessService.bulkCreateUsers(device_id, parseResult.users);

    res.json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Verify user exists
export const verifyUser = async (req, res) => {
  try {
    const { device_id, username } = req.body;

    if (!device_id || !username) {
      return res.status(400).json({
        success: false,
        message: 'Device ID and username are required',
      });
    }

    const result = await userAccessService.verifyUser(device_id, username);

    if (result.success) {
      res.json({
        success: true,
        message: result.user_exists ? 'User exists' : 'User not found',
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

// Export multer upload middleware
export const uploadCSV = upload.single('file');
