import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAIRecommendations, getTrendingFoods, getSmartSearchResults } from '@/lib/recommendations';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
    const categoryId = searchParams.get('categoryId');
    const homemade = searchParams.get('homemade');
    const veg = searchParams.get('veg');
    const nonveg = searchParams.get('nonveg');
    const healthy = searchParams.get('healthy');
    const chefId = searchParams.get('chefId');
    const restaurantId = searchParams.get('restaurantId');
    const recommended = searchParams.get('recommended');
    const trending = searchParams.get('trending');
    const maxPrice = searchParams.get('maxPrice');

    const authUser = await getAuthUser(req);
    const userId = authUser ? authUser.id : null;

    // 1. AI Recommendation Engine Route
    if (recommended === 'true') {
      const items = await getAIRecommendations(userId, 8);
      return NextResponse.json(items);
    }

    // 2. Trending Prediction Route
    if (trending === 'true') {
      const items = await getTrendingFoods(8);
      return NextResponse.json(items);
    }

    // 3. Smart Search query matches
    if (search) {
      const items = await getSmartSearchResults(search, 12);
      return NextResponse.json(items);
    }

    // 4. Custom query conditions matching
    const where: any = { isAvailable: true };

    if (categoryId) {
      where.categoryId = categoryId;
    }
    if (homemade === 'true') {
      where.isHomemade = true;
    } else if (homemade === 'false') {
      where.isHomemade = false;
    }
    if (veg === 'true' && nonveg !== 'true') {
      where.isVeg = true;
    } else if (nonveg === 'true' && veg !== 'true') {
      where.isNonVeg = true;
    }
    if (healthy === 'true') {
      where.isHealthy = true;
    }
    if (chefId) {
      where.homeChefId = chefId;
    }
    if (restaurantId) {
      where.restaurantId = restaurantId;
    }
    if (maxPrice) {
      where.price = { lte: parseFloat(maxPrice) };
    }

    const items = await db.foodItem.findMany({
      where,
      include: {
        category: true,
        homeChef: true,
        restaurant: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(items);
  } catch (e: any) {
    console.error('Food items API error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}

// Vendor can add food items
export async function POST(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser || (authUser.role !== 'HOME_CHEF' && authUser.role !== 'RESTAURANT_OWNER')) {
      return NextResponse.json({ error: 'Unauthorized: Vendor access required' }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, price, image, isVeg, isHealthy, categoryId, availableQty } = body;

    if (!name || !price || !categoryId) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    let homeChefId = null;
    let restaurantId = null;
    let isHomemade = false;

    if (authUser.role === 'HOME_CHEF') {
      const chef = await db.homeChef.findUnique({ where: { userId: authUser.id } });
      if (!chef) return NextResponse.json({ error: 'Chef profile not found' }, { status: 404 });
      homeChefId = chef.id;
      isHomemade = true;
    } else {
      const rest = await db.restaurant.findUnique({ where: { userId: authUser.id } });
      if (!rest) return NextResponse.json({ error: 'Restaurant profile not found' }, { status: 404 });
      restaurantId = rest.id;
    }

    const item = await db.foodItem.create({
      data: {
        name,
        description,
        price: parseFloat(price.toString()),
        image: image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400',
        isVeg: !!isVeg,
        isNonVeg: !isVeg,
        isHealthy: !!isHealthy,
        isHomemade,
        availableQty: availableQty ? parseInt(availableQty.toString()) : 99,
        isAvailable: true,
        categoryId,
        homeChefId,
        restaurantId,
      },
    });

    return NextResponse.json({ success: true, item });
  } catch (e: any) {
    console.error('Food item creation error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}
