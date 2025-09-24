import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, AuthPayload } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/notes/[id] - Get specific note
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  return requireAuth(async (request: NextRequest, auth: AuthPayload) => {
  try {
    const note = await prisma.note.findFirst({
      where: { 
        id: params.id,
        tenantId: auth.tenantId, // Ensure tenant isolation
      },
      include: {
        user: {
          select: { email: true, role: true },
        },
      },
    });

    if (!note) {
      return NextResponse.json(
        { error: 'Note not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(note);
  } catch (error) {
    console.error('Get note error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
  })(request);
}

// PUT /api/notes/[id] - Update note
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  return requireAuth(async (request: NextRequest, auth: AuthPayload) => {
  try {
    const { title, content } = await request.json();

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    const note = await prisma.note.findFirst({
      where: { 
        id: params.id,
        tenantId: auth.tenantId, // Ensure tenant isolation
      },
    });

    if (!note) {
      return NextResponse.json(
        { error: 'Note not found' },
        { status: 404 }
      );
    }

    const updatedNote = await prisma.note.update({
      where: { id: params.id },
      data: {
        title,
        content: content || '',
      },
      include: {
        user: {
          select: { email: true, role: true },
        },
      },
    });

    return NextResponse.json(updatedNote);
  } catch (error) {
    console.error('Update note error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
  })(request);
}

// DELETE /api/notes/[id] - Delete note
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  return requireAuth(async (request: NextRequest, auth: AuthPayload) => {
  try {
    const note = await prisma.note.findFirst({
      where: { 
        id: params.id,
        tenantId: auth.tenantId, // Ensure tenant isolation
      },
    });

    if (!note) {
      return NextResponse.json(
        { error: 'Note not found' },
        { status: 404 }
      );
    }

    await prisma.note.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete note error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
  })(request);
}
