import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword, signToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, name, role, phone, ...extra } = body;

    if (!email || !password || !name || !role) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    // Check if user already exists
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const passwordHash = hashPassword(password);

    // Create user in db
    const user = await db.user.create({
      data: {
        email,
        passwordHash,
        name,
        phone,
        role,
        isActive: true,
      },
    });

    // Handle role specific profiles
    if (role === 'CUSTOMER') {
      const referralCode = `REF-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      await db.customer.create({
        data: {
          userId: user.id,
          referralCode,
          loyaltyPoints: 10, // signup reward
        },
      });
      // Initialize customer wallet
      await db.wallet.create({
        data: {
          userId: user.id,
          balance: 0.0,
        },
      });
    } else if (role === 'HOME_CHEF') {
      await db.homeChef.create({
        data: {
          userId: user.id,
          kitchenName: extra.kitchenName || `${name}'s Kitchen`,
          bio: extra.bio || 'Home cooked food specialist.',
          isAvailable: true,
          availabilityStart: '08:00',
          availabilityEnd: '22:00',
          rating: 5.0,
        },
      });
      // Verification record (pending initially)
      const chef = await db.homeChef.findUnique({ where: { userId: user.id } });
      await db.kitchenVerification.create({
        data: {
          homeChefId: chef.id,
          fssaiNumber: extra.fssaiNumber || null,
          status: 'PENDING',
        },
      });
      // Initialize wallet
      await db.wallet.create({
        data: {
          userId: user.id,
          balance: 0.0,
        },
      });
    } else if (role === 'RESTAURANT_OWNER') {
      await db.restaurant.create({
        data: {
          userId: user.id,
          name: extra.restaurantName || `${name}'s Restaurant`,
          address: extra.address || 'Standard Address',
          cuisineType: extra.cuisineType || ['Multi-Cuisine'],
          rating: 5.0,
          isVerified: true, // Default to verified for ease of demonstration
          isAvailable: true,
        },
      });
      // Initialize wallet
      await db.wallet.create({
        data: {
          userId: user.id,
          balance: 0.0,
        },
      });
    } else if (role === 'DELIVERY_PARTNER') {
      await db.deliveryPartner.create({
        data: {
          userId: user.id,
          vehicleType: extra.vehicleType || 'Bicycle',
          licenseNumber: extra.licenseNumber || 'PENDING',
          isVerified: true,
          isOnline: true,
          rating: 5.0,
        },
      });
      // Initialize wallet
      await db.wallet.create({
        data: {
          userId: user.id,
          balance: 0.0,
        },
      });
    }

    // Generate JWT token
    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      token,
    });

    // Set cookie
    response.headers.append(
      'Set-Cookie',
      `bitezy_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`
    );

    return response;
  } catch (e: any) {
    console.error('Registration API error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}
