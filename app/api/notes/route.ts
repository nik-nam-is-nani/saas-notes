import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, AuthPayload } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/notes - List all notes for current tenant
export const GET = requireAuth(async (request: NextRequest, auth: AuthPayload) => {
  try {
    const notes = await prisma.note.findMany({
      where: { tenantId: auth.tenantId },
      include: {
        user: {
          select: { email: true, role: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(notes);
  } catch (error) {
    console.error('Get notes error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});

// POST /api/notes - Create a note
export const POST = requireAuth(async (request: NextRequest, auth: AuthPayload) => {
  try {
    const { title, content } = await request.json();

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    // Check subscription limits
    const tenant = await prisma.tenant.findUnique({
      where: { id: auth.tenantId },
    });

    if (!tenant) {
      return NextResponse.json(
        { error: 'Tenant not found' },
        { status: 404 }
      );
    }

    // Compute note count separately (works for both real DB and mock DB)
    const noteCount = await prisma.note.count({ where: { tenantId: auth.tenantId } });
    if (tenant.plan === 'FREE' && noteCount >= 3) {
      return NextResponse.json(
        { error: 'Free plan allows maximum 3 notes. Upgrade to Pro for unlimited notes.' },
        { status: 403 }
      );
    }

    const note = await prisma.note.create({
      data: {
        title,
        content: content || '',
        tenantId: auth.tenantId,
        userId: auth.userId,
      },
      include: {
        user: {
          select: { email: true, role: true },
        },
      },
    });

    return NextResponse.json(note, { status: 201 });
  } catch (error) {
    console.error('Create note error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});
