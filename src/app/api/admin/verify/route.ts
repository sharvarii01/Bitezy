import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 });
    }

    // Fetch all pending verifications
    const pending = await db.kitchenVerification.findMany({
      where: { status: 'PENDING' },
      include: {
        homeChef: {
          include: {
            user: true,
          },
        },
      },
    });

    // Fetch general platform statistics for admin dashboard
    const chefCount = await db.homeChef.count();
    const restCount = await db.restaurant.count();
    const customerCount = await db.customer.count();
    const orderCount = await db.order.count();
    
    // Sum platform commission earnings
    const earnings = await db.earning.findMany();
    const totalCommissions = earnings.reduce((sum: number, earn: any) => sum + earn.commission, 0);

    return NextResponse.json({
      pending,
      stats: {
        chefs: chefCount,
        restaurants: restCount,
        customers: customerCount,
        orders: orderCount,
        commissions: totalCommissions,
      },
    });
  } catch (e: any) {
    console.error('Admin verification API error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser || authUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 });
    }

    const { homeChefId, status, notes } = await req.json();

    if (!homeChefId || !['APPROVED', 'REJECTED'].includes(status)) {
      return NextResponse.json({ error: 'Invalid chef ID or status' }, { status: 400 });
    }

    // Update KitchenVerification record
    const verification = await db.kitchenVerification.update({
      where: { homeChefId },
      data: {
        status,
        notes,
        reviewedAt: new Date().toISOString(),
      },
      include: {
        homeChef: true
      }
    });

    // If approved, verify the Chef profile
    if (status === 'APPROVED') {
      await db.homeChef.update({
        where: { id: homeChefId },
        data: { isVerified: true },
      });
    }

    // Notify chef
    await db.notification.create({
      data: {
        userId: verification.homeChef.userId,
        title: status === 'APPROVED' ? 'Kitchen Approved!' : 'Kitchen Verification Update',
        message: status === 'APPROVED' 
          ? 'Congratulations! Your kitchen verification request has been approved. You can now sell homemade meals.'
          : `Your kitchen verification request was rejected. Notes: ${notes || 'None'}`,
      }
    });

    return NextResponse.json({ success: true, status });
  } catch (e: any) {
    console.error('Admin action execution error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}
