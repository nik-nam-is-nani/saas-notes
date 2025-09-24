import { NextRequest, NextResponse } from 'next/server';
import { requireRole, AuthPayload } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// POST /api/tenants/[slug]/upgrade - Upgrade tenant to Pro (Admin only)
export async function POST(request: NextRequest, { params }: { params: { slug: string } }) {
  return requireRole(['ADMIN'])(async (request: NextRequest, auth: AuthPayload) => {
  try {
    // Verify the admin can only upgrade their own tenant
    if (auth.tenantSlug !== params.slug) {
      return NextResponse.json(
        { error: 'You can only upgrade your own tenant' },
        { status: 403 }
      );
    }

    const tenant = await prisma.tenant.findUnique({
      where: { slug: params.slug },
    });

    if (!tenant) {
      return NextResponse.json(
        { error: 'Tenant not found' },
        { status: 404 }
      );
    }

    if (tenant.plan === 'PRO') {
      return NextResponse.json(
        { error: 'Tenant is already on Pro plan' },
        { status: 400 }
      );
    }

    const updatedTenant = await prisma.tenant.update({
      where: { slug: params.slug },
      data: { plan: 'PRO' },
    });

    return NextResponse.json({
      success: true,
      tenant: {
        slug: updatedTenant.slug,
        name: updatedTenant.name,
        plan: updatedTenant.plan,
      },
      message: 'Successfully upgraded to Pro plan',
    });
  } catch (error) {
    console.error('Upgrade tenant error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
  })(request);
}
