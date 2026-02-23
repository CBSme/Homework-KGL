const mongoose = require('mongoose');
const User = require('./models/User');
const Produce = require('./models/Produce'); // Ensure you have this model file
const dotenv = require('dotenv');
dotenv.config();

const seedKGL = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // 1. Seed Users
    await User.deleteMany({});
    const users = [
      { username: 'kgl_manager', password: 'manager2026', role: 'Manager' },
      { username: 'kgl_agent', password: 'agent2026', role: 'Sales Agent' },
      {
        username: 'orban_director',
        password: 'director2026',
        role: 'Director',
      },
    ];

    for (let u of users) {
      const newUser = new User(u);
      await newUser.save();
    }
    console.log('✅ KGL Users Seeded!');

    // 2. Seed Produce Master List (Requirement: Business Overview)
    await Produce.deleteMany({});
    const produceList = [
      { name: 'Beans', type: 'Legumes' },
      { name: 'Grain Maize', type: 'Cereals' },
      { name: 'Cow Peas', type: 'Legumes' },
      { name: 'G-nuts', type: 'Legumes' },
      { name: 'Soybeans', type: 'Legumes' },
    ];

    await Produce.insertMany(produceList);
    console.log('✅ KGL Produce Types Seeded!');

    console.log('🚀 All Seeding Complete!');
    process.exit();
  } catch (err) {
    console.error('❌ Seeding Error:', err);
    process.exit(1);
  }
};

seedKGL();
