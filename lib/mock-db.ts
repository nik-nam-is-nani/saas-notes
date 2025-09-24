// Mock database for demo purposes (since Vercel serverless doesn't support SQLite persistence)
import bcrypt from 'bcryptjs';

export interface Tenant {
  id: string;
  slug: string;
  name: string;
  plan: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  password: string;
  role: string;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Note {
  id: string;
  title: string;
  content: string | null;
  tenantId: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Mock data - in a real app, this would be in a persistent database
// Use global to persist within the same serverless instance
const globalForMockDb = globalThis as unknown as {
  mockTenants?: Tenant[];
  mockUsers?: User[];
  mockNotes?: Note[];
  isInitialized?: boolean;
};

// Initialize or get existing data
let mockTenants = globalForMockDb.mockTenants || [];
let mockUsers = globalForMockDb.mockUsers || [];
let mockNotes = globalForMockDb.mockNotes || [];
let isInitialized = globalForMockDb.isInitialized || false;

export async function initializeMockData() {
  if (isInitialized) return;
  
  const hashedPassword = await bcrypt.hash('password', 10);
  
  // Create tenants
  const acmeTenant: Tenant = {
    id: 'acme-tenant-id',
    slug: 'acme',
    name: 'Acme Corporation',
    plan: 'FREE',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const globexTenant: Tenant = {
    id: 'globex-tenant-id',
    slug: 'globex',
    name: 'Globex Corporation',
    plan: 'FREE',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  mockTenants = [acmeTenant, globexTenant];
  
  // Create users
  mockUsers = [
    {
      id: 'acme-admin-id',
      email: 'admin@acme.test',
      password: hashedPassword,
      role: 'ADMIN',
      tenantId: acmeTenant.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'acme-user-id',
      email: 'user@acme.test',
      password: hashedPassword,
      role: 'MEMBER',
      tenantId: acmeTenant.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'globex-admin-id',
      email: 'admin@globex.test',
      password: hashedPassword,
      role: 'ADMIN',
      tenantId: globexTenant.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'globex-user-id',
      email: 'user@globex.test',
      password: hashedPassword,
      role: 'MEMBER',
      tenantId: globexTenant.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];
  
  mockNotes = [];
  isInitialized = true;
  
  // Store to global for persistence within serverless instance
  globalForMockDb.mockTenants = mockTenants;
  globalForMockDb.mockUsers = mockUsers;
  globalForMockDb.mockNotes = mockNotes;
  globalForMockDb.isInitialized = isInitialized;
}

export const mockDb = {
  tenant: {
    count: async () => {
      await initializeMockData();
      return mockTenants.length;
    },
    create: async (data: { data: Omit<Tenant, 'id' | 'createdAt' | 'updatedAt'> }) => {
      await initializeMockData();
      const tenant: Tenant = {
        ...data.data,
        id: `tenant-${Date.now()}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockTenants.push(tenant);
      globalForMockDb.mockTenants = mockTenants;
      return tenant;
    },
    findUnique: async ({ where }: { where: { id?: string; slug?: string } }) => {
      await initializeMockData();
      return mockTenants.find(t => t.id === where.id || t.slug === where.slug) || null;
    },
    update: async ({ where, data }: { where: { slug: string }, data: Partial<Tenant> }) => {
      await initializeMockData();
      const tenant = mockTenants.find(t => t.slug === where.slug);
      if (tenant) {
        Object.assign(tenant, data, { updatedAt: new Date() });
        globalForMockDb.mockTenants = mockTenants;
        return tenant;
      }
      throw new Error('Tenant not found');
    },
  },
  
  user: {
    create: async (data: { data: Omit<User, 'id' | 'createdAt' | 'updatedAt'> }) => {
      await initializeMockData();
      const user: User = {
        ...data.data,
        id: `user-${Date.now()}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockUsers.push(user);
      globalForMockDb.mockUsers = mockUsers;
      return user;
    },
    findUnique: async ({ where, include }: { where: { email: string }, include?: { tenant: boolean } }) => {
      await initializeMockData();
      const user = mockUsers.find(u => u.email === where.email);
      if (!user) return null;
      
      if (include?.tenant) {
        const tenant = mockTenants.find(t => t.id === user.tenantId);
        return { ...user, tenant };
      }
      return user;
    },
  },
  
  note: {
    findMany: async ({ where, include }: { where: { tenantId: string }, include?: any }) => {
      await initializeMockData();
      const tenantNotes = mockNotes.filter(n => n.tenantId === where.tenantId);
      
      if (include?.user) {
        return tenantNotes.map(note => {
          const user = mockUsers.find(u => u.id === note.userId);
          return {
            ...note,
            user: user ? { email: user.email, role: user.role } : null
          };
        }).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      }
      
      return tenantNotes.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    },
    
    create: async ({ data, include }: { data: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>, include?: any }) => {
      await initializeMockData();
      const note: Note = {
        ...data,
        id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockNotes.push(note);
      globalForMockDb.mockNotes = mockNotes;
      
      if (include?.user) {
        const user = mockUsers.find(u => u.id === note.userId);
        return {
          ...note,
          user: user ? { email: user.email, role: user.role } : null
        };
      }
      
      return note;
    },
    
    findFirst: async ({ where, include }: { where: { id: string, tenantId: string }, include?: any }) => {
      await initializeMockData();
      const note = mockNotes.find(n => n.id === where.id && n.tenantId === where.tenantId);
      if (!note) return null;
      
      if (include?.user) {
        const user = mockUsers.find(u => u.id === note.userId);
        return {
          ...note,
          user: user ? { email: user.email, role: user.role } : null
        };
      }
      
      return note;
    },
    
    update: async ({ where, data, include }: { where: { id: string }, data: Partial<Note>, include?: any }) => {
      await initializeMockData();
      const note = mockNotes.find(n => n.id === where.id);
      if (!note) throw new Error('Note not found');
      
      Object.assign(note, data, { updatedAt: new Date() });
      globalForMockDb.mockNotes = mockNotes;
      
      if (include?.user) {
        const user = mockUsers.find(u => u.id === note.userId);
        return {
          ...note,
          user: user ? { email: user.email, role: user.role } : null
        };
      }
      
      return note;
    },
    
    delete: async ({ where }: { where: { id: string } }) => {
      await initializeMockData();
      const index = mockNotes.findIndex(n => n.id === where.id);
      if (index === -1) throw new Error('Note not found');
      
      const deletedNote = mockNotes[index];
      mockNotes.splice(index, 1);
      globalForMockDb.mockNotes = mockNotes;
      return deletedNote;
    },
    
    count: async ({ where }: { where: { tenantId: string } }) => {
      await initializeMockData();
      return mockNotes.filter(n => n.tenantId === where.tenantId).length;
    },
  }
};
