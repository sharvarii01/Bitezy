import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const chefId = searchParams.get('id');
    const userId = searchParams.get('userId');

    if (chefId) {
      const chef = await db.homeChef.findUnique({
        where: { id: chefId },
        include: {
          user: true,
          menuItems: { include: { category: true } },
          reviews: { include: { customer: { include: { user: true } } } },
        },
      });
      return NextResponse.json(chef);
    }

    if (userId) {
      const chef = await db.homeChef.findUnique({
        where: { userId },
        include: { user: true, menuItems: true, earnings: true },
      });
      return NextResponse.json(chef);
    }

    // Return all verified chefs
    const chefs = await db.homeChef.findMany({
      where: { isAvailable: true },
      include: { user: true },
    });
    return NextResponse.json(chefs);
  } catch (e: any) {
    console.error('Chef API Error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser || authUser.role !== 'HOME_CHEF') {
      return NextResponse.json({ error: 'Unauthorized: Chef role required' }, { status: 403 });
    }

    const chef = await db.homeChef.findUnique({ where: { userId: authUser.id } });
    if (!chef) return NextResponse.json({ error: 'Chef profile not found' }, { status: 404 });

    const body = await req.json();
    const { kitchenName, bio, isAvailable, availabilityStart, availabilityEnd, specialties } = body;

    const updated = await db.homeChef.update({
      where: { id: chef.id },
      data: {
        kitchenName: kitchenName !== undefined ? kitchenName : chef.kitchenName,
        bio: bio !== undefined ? bio : chef.bio,
        isAvailable: isAvailable !== undefined ? !!isAvailable : chef.isAvailable,
        availabilityStart: availabilityStart !== undefined ? availabilityStart : chef.availabilityStart,
        availabilityEnd: availabilityEnd !== undefined ? availabilityEnd : chef.availabilityEnd,
        specialties: specialties !== undefined ? specialties : chef.specialties,
      },
    });

    return NextResponse.json({ success: true, chef: updated });
  } catch (e: any) {
    console.error('Chef update error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}
