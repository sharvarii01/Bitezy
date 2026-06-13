import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (userId) {
      const partner = await db.deliveryPartner.findUnique({
        where: { userId },
        include: { user: true, orders: true },
      });
      return NextResponse.json(partner);
    }

    // Return active delivery partners
    const partners = await db.deliveryPartner.findMany({
      where: { isOnline: true },
      include: { user: true },
    });
    return NextResponse.json(partners);
  } catch (e: any) {
    console.error('Delivery Partner API Error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser || authUser.role !== 'DELIVERY_PARTNER') {
      return NextResponse.json({ error: 'Unauthorized: Delivery Partner role required' }, { status: 403 });
    }

    const partner = await db.deliveryPartner.findUnique({ where: { userId: authUser.id } });
    if (!partner) return NextResponse.json({ error: 'Delivery Partner profile not found' }, { status: 404 });

    const body = await req.json();
    const { isOnline, vehicleType, licenseNumber, latitude, longitude } = body;

    const updated = await db.deliveryPartner.update({
      where: { id: partner.id },
      data: {
        isOnline: isOnline !== undefined ? !!isOnline : partner.isOnline,
        vehicleType: vehicleType !== undefined ? vehicleType : partner.vehicleType,
        licenseNumber: licenseNumber !== undefined ? licenseNumber : partner.licenseNumber,
        latitude: latitude !== undefined ? parseFloat(latitude.toString()) : partner.latitude,
        longitude: longitude !== undefined ? parseFloat(longitude.toString()) : partner.longitude,
      },
    });

    return NextResponse.json({ success: true, partner: updated });
  } catch (e: any) {
    console.error('Delivery Partner update error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}
