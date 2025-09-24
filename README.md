# 📝 Multi-Tenant SaaS Notes Application

A full-stack multi-tenant SaaS Notes Application built with Next.js, featuring JWT authentication, subscription-based feature gating, and strict tenant isolation.

## 🏗️ Multi-Tenancy Approach

This application uses the **Shared Schema with Tenant ID** approach for multi-tenancy:

- **Single Database**: All tenants share the same database instance
- **Tenant Isolation**: Every data table includes a `tenantId` column to isolate tenant data
- **Row-Level Security**: All database queries include tenant filtering to prevent data leakage
- **Benefits**: Cost-effective, easy to maintain, and scales well for most use cases
- **Considerations**: Requires careful query design to ensure tenant isolation

### Why Shared Schema?
- **Cost Efficiency**: Single database instance reduces infrastructure costs
- **Maintenance**: Schema changes and updates are easier to manage
- **Performance**: Better resource utilization compared to database-per-tenant
- **Scalability**: Can handle hundreds of tenants efficiently

## 🚀 Features

✅ **Multi-Tenant Architecture** - Acme and Globex tenants with strict data isolation  
✅ **JWT Authentication** - Secure token-based authentication with HTTP-only cookies  
✅ **Role-Based Access Control** - Admin and Member roles with different permissions  
✅ **Subscription Feature Gating** - Free (3 notes max) and Pro (unlimited) plans  
✅ **CRUD Notes API** - Full notes management with tenant isolation  
✅ **Upgrade Endpoint** - Admins can upgrade their tenant to Pro plan  
✅ **Responsive Frontend** - Clean, minimal UI built with React  
✅ **Health Check** - API health monitoring endpoint  

## 🔑 Test Accounts

All test accounts use the password: **`password`**

| Email | Role | Tenant | Plan |
|-------|------|---------|------|
| admin@acme.test | Admin | Acme | Free |
| user@acme.test | Member | Acme | Free |
| admin@globex.test | Admin | Globex | Free |
| user@globex.test | Member | Globex | Free |

## 🛠️ Local Development Setup

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### 1. Clone and Setup
```bash
# Navigate to the project directory
cd E:\\projectintern\\saas-notes

# Install dependencies
npm install

# Copy environment variables
copy .env.example .env
```

### 2. Database Setup
```bash
# Generate Prisma client
npm run db:generate

# Push schema to database (creates tables)
npm run db:push

# Seed the database with test data
npm run db:seed
```

### 3. Start Development Server
```bash
npm run dev
```

The application will be available at: **http://localhost:3000**

## 📦 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema changes to database
npm run db:seed      # Seed database with test data
npm run db:reset     # Reset database and re-seed
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login

### Health Check
- `GET /api/health` - Health status check

### Notes Management
- `GET /api/notes` - List all notes for current tenant
- `POST /api/notes` - Create a new note (respects plan limits)
- `GET /api/notes/[id]` - Get specific note
- `PUT /api/notes/[id]` - Update note
- `DELETE /api/notes/[id]` - Delete note

### Tenant Management
- `POST /api/tenants/[slug]/upgrade` - Upgrade tenant to Pro plan (Admin only)

## 🔒 Security Features

- **JWT Tokens**: Secure authentication with HTTP-only cookies
- **Tenant Isolation**: All database queries filter by tenant ID
- **Role-Based Access**: Admin/Member permissions enforced
- **CORS Enabled**: Cross-origin requests properly configured
- **Password Hashing**: bcrypt for secure password storage

## 📊 Subscription Plans

### Free Plan
- ✅ Maximum 3 notes per tenant
- ✅ Basic CRUD operations
- ✅ Multi-user access

### Pro Plan
- ✅ Unlimited notes
- ✅ All Free plan features
- ✅ Instant upgrade (no payment integration required for demo)

## 🚀 Deployment to Vercel

### 1. Prepare for Deployment
```bash
# Build the application locally to test
npm run build
```

### 2. Deploy to Vercel

#### Option A: Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow the prompts to connect your project
```

#### Option B: Git Integration
1. Push code to GitHub repository
2. Connect repository to Vercel dashboard
3. Configure environment variables in Vercel dashboard
4. Deploy automatically on push

### 3. Environment Variables for Production
In Vercel dashboard, add these environment variables:

```
DATABASE_URL="postgresql://username:password@host:port/database"
JWT_SECRET="your-production-jwt-secret-key"
NEXTAUTH_URL="https://your-app.vercel.app"
```

**Note**: This demo deployment uses in-memory mock data due to Vercel's serverless limitations with SQLite persistence. In a real production environment, you would use a persistent cloud database like PostgreSQL, PlanetScale, Supabase, or Neon.

### 4. Database Initialization
The database is automatically initialized on first API call. You can also manually trigger initialization:
```bash
# Using curl (if available)
curl -X POST https://saas-notes-nu.vercel.app/api/init

# Or visit the URL directly in your browser and use browser dev tools
# POST https://saas-notes-nu.vercel.app/api/init
```

**Demo Limitations:**
- Data is stored in memory and resets when the serverless function restarts
- This is for demonstration purposes only
- For production, use a persistent database service

## 🧪 Testing the Application

### Tenant Isolation Test
1. Login as `admin@acme.test`
2. Create some notes
3. Logout and login as `admin@globex.test`
4. Verify you can't see Acme's notes

### Role Restrictions Test
1. Login as `user@acme.test` (Member role)
2. Try to upgrade tenant (should fail)
3. Login as `admin@acme.test` (Admin role)
4. Upgrade tenant (should succeed)

### Subscription Limits Test
1. Login as any user on Free plan
2. Create 3 notes (should succeed)
3. Try to create 4th note (should be blocked)
4. Upgrade to Pro plan (as Admin)
5. Create more notes (should succeed)

## 📁 Project Structure

```
saas-notes/
├── app/
│   ├── api/
│   │   ├── health/
│   │   ├── auth/login/
│   │   ├── notes/
│   │   └── tenants/[slug]/upgrade/
│   ├── notes/
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── auth.ts
│   └── prisma.ts
├── prisma/
│   └── schema.prisma
├── seeds/
│   └── seed.ts
├── package.json
└── README.md
```

## 🔧 Technology Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Backend**: Next.js API Routes
- **Database**: SQLite (development) / PostgreSQL (production)
- **ORM**: Prisma
- **Authentication**: JWT with HTTP-only cookies
- **Password Hashing**: bcryptjs
- **Deployment**: Vercel

## 🐛 Troubleshooting

### Common Issues

**Database Connection Error**
```bash
# Reset the database
npm run db:reset
```

**Auth Token Issues**
```bash
# Clear browser cookies or use incognito mode
```

**Build Errors**
```bash
# Clean install
rm -rf node_modules .next
npm install
npm run build
```

## 📈 Future Enhancements

- [ ] Real payment integration (Stripe)
- [ ] Email invitations for team members
- [ ] Note sharing and collaboration
- [ ] Rich text editor
- [ ] File attachments
- [ ] Audit logging
- [ ] Usage analytics dashboard
- [ ] Database connection pooling
- [ ] Rate limiting
- [ ] Automated tests

## 📄 License

This project is created for educational and demonstration purposes.

---

**Deployment URLs**:
- **Live Application**: https://saas-notes-nu.vercel.app
- **API Health Check**: https://saas-notes-nu.vercel.app/api/health
- **Database Init**: https://saas-notes-nu.vercel.app/api/init

For questions or support, please refer to the code comments or create an issue.
#   s a a s - n o t e s  
 