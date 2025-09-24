const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function initializeDatabase() {
  try {
    console.log('🚀 Initializing production database...');
    
    // Check if data already exists
    const existingTenants = await prisma.tenant.count();
    if (existingTenants > 0) {
      console.log('✅ Database already initialized');
      return;
    }

    // Create Acme tenant
    const acmeTenant = await prisma.tenant.create({
      data: {
        slug: 'acme',
        name: 'Acme Corporation',
        plan: 'FREE',
      },
    });
    
    // Create Globex tenant
    const globexTenant = await prisma.tenant.create({
      data: {
        slug: 'globex',
        name: 'Globex Corporation',
        plan: 'FREE',
      },
    });
    
    // Hash password for all users
    const hashedPassword = await bcrypt.hash('password', 10);
    
    // Create users for Acme
    await prisma.user.create({
      data: {
        email: 'admin@acme.test',
        password: hashedPassword,
        role: 'ADMIN',
        tenantId: acmeTenant.id,
      },
    });
    
    await prisma.user.create({
      data: {
        email: 'user@acme.test',
        password: hashedPassword,
        role: 'MEMBER',
        tenantId: acmeTenant.id,
      },
    });
    
    // Create users for Globex
    await prisma.user.create({
      data: {
        email: 'admin@globex.test',
        password: hashedPassword,
        role: 'ADMIN',
        tenantId: globexTenant.id,
      },
    });
    
    await prisma.user.create({
      data: {
        email: 'user@globex.test',
        password: hashedPassword,
        role: 'MEMBER',
        tenantId: globexTenant.id,
      },
    });
    
    console.log('✅ Database initialized successfully');
    console.log('📧 Test accounts created:');
    console.log('   admin@acme.test (Admin, Acme)');
    console.log('   user@acme.test (Member, Acme)');
    console.log('   admin@globex.test (Admin, Globex)');
    console.log('   user@globex.test (Member, Globex)');
    console.log('🔑 Password for all accounts: password');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Only run if called directly
if (require.main === module) {
  initializeDatabase()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}

module.exports = { initializeDatabase };
