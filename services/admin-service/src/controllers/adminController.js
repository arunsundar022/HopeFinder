const User = require('../models/User');
const fs = require('fs');
const path = require('path');

const escapeCsv = (value) => {
  if (value == null) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

exports.listUsers = async (req, res) => {
  const users = await User.find({})
    .select('-password')
    .sort({ createdAt: -1 });

  const normalized = users.map((user) => {
    const json = user.toObject();
    return {
      ...json,
      status: json.isActive === false ? 'Inactive' : 'Active',
    };
  });

  res.json(normalized);
};

exports.updateUserStatus = async (req, res) => {
  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }

  const isActive = status.toLowerCase() === 'active';
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive },
    { new: true }
  )
    .select('-password');

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const json = user.toObject();
  res.json({
    ...json,
    status: isActive ? 'Active' : 'Inactive',
  });
};

exports.getLogs = (req, res) => {
  const logPath = path.join(__dirname, '../../logs/combined.log');

  if (!fs.existsSync(logPath)) {
    return res.status(404).json({
      error: 'Log file not found'
    });
  }

  const lines = fs.readFileSync(logPath, 'utf8')
    .split('\n')
    .filter(Boolean)
    .slice(-200);

  const logs = lines.map((line) => {
    try {
      const entry = JSON.parse(line);
      return {
        timestamp: entry.timestamp || new Date().toISOString(),
        user: entry.user || 'System',
        action: entry.action || entry.message || 'Log event',
        details: entry.details || line,
        level: entry.level || 'info',
      };
    } catch {
      return {
        timestamp: new Date().toISOString(),
        user: 'System',
        action: 'Log entry',
        details: line,
        level: 'info',
      };
    }
  });

  res.json(logs);
};

exports.exportLogs = (req, res) => {
  const logPath = path.join(__dirname, '../../logs/combined.log');

  if (!fs.existsSync(logPath)) {
    return res.status(404).json({
      error: 'Log file not found'
    });
  }

  const lines = fs.readFileSync(logPath, 'utf8')
    .split('\n')
    .filter(Boolean)
    .slice(-200);

  const logs = lines.map((line) => {
    try {
      const entry = JSON.parse(line);
      return {
        timestamp: entry.timestamp || new Date().toISOString(),
        user: entry.user || 'System',
        action: entry.action || entry.message || 'Log event',
        details: entry.details || line,
        level: entry.level || 'info',
      };
    } catch {
      return {
        timestamp: new Date().toISOString(),
        user: 'System',
        action: 'Log entry',
        details: line,
        level: 'info',
      };
    }
  });

  const header = ['Timestamp', 'User', 'Action', 'Level', 'Details'];
  const csv = [header.join(',')]
    .concat(
      logs.map((log) =>
        [
          escapeCsv(log.timestamp),
          escapeCsv(log.user),
          escapeCsv(log.action),
          escapeCsv(log.level),
          escapeCsv(log.details),
        ].join(',')
      )
    )
    .join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="hopefinder-logs-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(csv);
};