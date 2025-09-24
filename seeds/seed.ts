import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');
  
  // Clear existing data
  await prisma.note.deleteMany();
  await prisma.user.deleteMany();
  await prisma.tenant.deleteMany();
  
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
  
  // Hash password for all users (password: "password")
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
  
  console.log('✅ Database seeded successfully');
  console.log('📧 Test accounts created:');
  console.log('   admin@acme.test (Admin, Acme)');
  console.log('   user@acme.test (Member, Acme)');
  console.log('   admin@globex.test (Admin, Globex)');
  console.log('   user@globex.test (Member, Globex)');
  console.log('🔑 Password for all accounts: password');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
