import { NextRequest, NextResponse } from 'next/server';
import { authenticateUser, signToken, createAuthCookie } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const authPayload = await authenticateUser(email, password);
    
    if (!authPayload) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const token = signToken(authPayload);
    const response = NextResponse.json({ 
      success: true,
      user: {
        id: authPayload.userId,
        email: authPayload.email,
        role: authPayload.role,
        tenant: {
          id: authPayload.tenantId,
          slug: authPayload.tenantSlug,
        },
      },
    });

    response.headers.set('Set-Cookie', createAuthCookie(token));
    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
