import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    // Load full user details depending on role
    const user = await db.user.findUnique({
      where: { id: authUser.id },
      include: {
        customer: true,
        homeChef: true,
        restaurant: true,
        delivery: true,
        wallet: true,
      },
    });

    if (!user) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        customer: user.customer,
        homeChef: user.homeChef,
        restaurant: user.restaurant,
        delivery: user.delivery,
        wallet: user.wallet,
      },
    });
  } catch (e: any) {
    console.error('Auth check error', e);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Log out by clearing cookie
export async function DELETE() {
  const response = NextResponse.json({ success: true, message: 'Logged out successfully' });
  response.headers.append(
    'Set-Cookie',
    `bitezy_token=; Path=/; HttpOnly; SameSite=Lax; Expires=Thu, 01 Jan 1970 00:00:00 GMT`
  );
  return response;
}
