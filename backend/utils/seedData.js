const bcrypt = require('bcryptjs');
const GoldReference = require('../models/GoldReference');
const User = require('../models/User');
const Settings = require('../models/Settings');
const { DEFAULT_GOLD_REFERENCES } = require('../services/calculationService');

async function seedDatabase() {
  // Seed GoldReference if empty
  const refCount = await GoldReference.countDocuments();
  if (refCount === 0) {
    await GoldReference.insertMany(DEFAULT_GOLD_REFERENCES);
    console.log('Seeded master GoldReference chart (6 karat ranges).');
  }

  // Seed default Admin and Operator accounts if no users exist
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const adminHash = await bcrypt.hash('Admin@1234', 10);
    const operatorHash = await bcrypt.hash('Operator@1234', 10);
    await User.insertMany([
      {
        name: 'Master Assayer (Admin)',
        email: 'admin@suvarnparikshak.com',
        passwordHash: adminHash,
        role: 'admin',
      },
      {
        name: 'Jewellery Counter (Operator)',
        email: 'operator@suvarnparikshak.com',
        passwordHash: operatorHash,
        role: 'operator',
      },
    ]);
    console.log('Seeded default Admin and Operator users.');
  }

  // Seed default Settings if none exist
  const settingsCount = await Settings.countDocuments();
  if (settingsCount === 0) {
    await Settings.create({
      appName: 'Suvarn_Parikshak',
      dieselDensity: null, // Must be explicitly configured by authorized user
      weightUnit: 'g',
      densityPrecision: 2,
    });
    console.log('Seeded default Settings.');
  }
}

module.exports = { seedDatabase };
