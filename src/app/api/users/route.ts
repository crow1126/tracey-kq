import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ users: [], source: 'offline' });
    }
    const users = await prisma.customerProfile.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ users, source: 'neon' });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ users: [], error: 'Could not fetch users' });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const email = String(data.email || '').trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ success: true, message: 'Saved in offline mode', user: data });
    }

    const user = await prisma.customerProfile.upsert({
      where: { email },
      update: {
        ...(data.name !== undefined && { name: String(data.name) }),
        ...(data.phone !== undefined && { phone: String(data.phone) }),
        ...(data.avatarId !== undefined && { avatarId: String(data.avatarId) }),
        ...(data.tier !== undefined && { tier: String(data.tier) }),
        ...(data.loyaltyPoints !== undefined && { loyaltyPoints: Number(data.loyaltyPoints) }),
        ...(data.addresses !== undefined && { addresses: data.addresses }),
        ...(data.authUserId !== undefined && { authUserId: String(data.authUserId) }),
      },
      create: {
        authUserId: data.authUserId ? String(data.authUserId) : undefined,
        name: String(data.name || 'Patron'),
        email,
        phone: String(data.phone || ''),
        avatarId: String(data.avatarId || 'avi-atelier-crown'),
        tier: String(data.tier || 'Patron'),
        loyaltyPoints: Number(data.loyaltyPoints || 0),
        addresses: data.addresses || [],
      },
    });

    return NextResponse.json({ success: true, user });
  } catch (error: unknown) {
    console.error('Error syncing user profile:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
