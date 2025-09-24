import { NextResponse } from 'next/server';
import { initializeMockData } from '@/lib/mock-db';

export async function POST() {
  try {
    // Initialize mock database data
    await initializeMockData();

    return NextResponse.json({
      message: 'Database initialized successfully (using in-memory demo data)',
      status: 'success',
      accounts: [
        'admin@acme.test (Admin, Acme)',
        'user@acme.test (Member, Acme)',
        'admin@globex.test (Admin, Globex)',
        'user@globex.test (Member, Globex)',
      ],
      password: 'password',
      note: 'This demo uses in-memory data. In production, use a persistent cloud database like PostgreSQL, PlanetScale, or Supabase.'
    });

  } catch (error) {
    console.error('Database initialization error:', error);
    return NextResponse.json(
      { error: 'Failed to initialize database', details: error?.toString() },
      { status: 500 }
    );
  }
}
