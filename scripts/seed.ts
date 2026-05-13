import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';

async function seed() {
  const databases = ['auth', 'users', 'posts', 'notifications'];

  for (const db of databases) {
    await mongoose.connect(`${MONGODB_URI}/${db}`);
    
    if (db === 'auth') {
      const user = mongoose.connection.collection('users');
      const existing = await user.findOne({ email: 'admin@socialhub.com' });
      
      if (!existing) {
        const hashedPassword = await bcrypt.hash('Admin123!', 12);
        await user.insertOne({
          username: 'admin',
          email: 'admin@socialhub.com',
          password: hashedPassword,
          displayName: 'Admin User',
          role: 'admin',
          isVerified: true,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        console.log('Admin user created');
      }
    }

    if (db === 'users') {
      const profiles = mongoose.connection.collection('userprofiles');
      const existing = await profiles.findOne({ displayName: 'Admin User' });
      
      if (!existing) {
        await profiles.insertOne({
          userId: new mongoose.Types.ObjectId(),
          displayName: 'Admin User',
          bio: 'Platform administrator',
          followersCount: 0,
          followingCount: 0,
          postsCount: 0,
          isPrivate: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        console.log('Admin profile created');
      }
    }

    await mongoose.disconnect();
  }

  console.log('Seed completed');
  process.exit(0);
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
