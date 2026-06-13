import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const restId = searchParams.get('id');
    const userId = searchParams.get('userId');

    if (restId) {
      const rest = await db.restaurant.findUnique({
        where: { id: restId },
        include: {
          user: true,
          menuItems: { include: { category: true } },
          promotions: true,
        },
      });
      return NextResponse.json(rest);
    }

    if (userId) {
      const rest = await db.restaurant.findUnique({
        where: { userId },
        include: { user: true, menuItems: true, earnings: true },
      });
      return NextResponse.json(rest);
    }

    // Return all restaurants
    const restaurants = await db.restaurant.findMany({
      where: { isAvailable: true },
      include: { user: true },
    });
    return NextResponse.json(restaurants);
  } catch (e: any) {
    console.error('Restaurant API Error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser || authUser.role !== 'RESTAURANT_OWNER') {
      return NextResponse.json({ error: 'Unauthorized: Restaurant owner role required' }, { status: 403 });
    }

    const rest = await db.restaurant.findUnique({ where: { userId: authUser.id } });
    if (!rest) return NextResponse.json({ error: 'Restaurant profile not found' }, { status: 404 });

    const body = await req.json();
    const { name, address, cuisineType, isAvailable } = body;

    const updated = await db.restaurant.update({
      where: { id: rest.id },
      data: {
        name: name !== undefined ? name : rest.name,
        address: address !== undefined ? address : rest.address,
        cuisineType: cuisineType !== undefined ? cuisineType : rest.cuisineType,
        isAvailable: isAvailable !== undefined ? !!isAvailable : rest.isAvailable,
      },
    });

    return NextResponse.json({ success: true, restaurant: updated });
  } catch (e: any) {
    console.error('Restaurant update error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}
