import { db } from './db';

// AI Recommendation Engine Simulation
export async function getAIRecommendations(userId: string | null, limit = 4) {
  try {
    const allFoodItems = await db.foodItem.findMany({
      where: { isAvailable: true },
      include: { category: true, homeChef: true, restaurant: true }
    });

    if (!userId) {
      // Return highly rated items from diverse categories/vendors
      const sorted = [...allFoodItems].sort((a: any, b: any) => {
        const scoreA = (a.homeChef?.rating || a.restaurant?.rating || 0) + (a.isHealthy ? 0.2 : 0);
        const scoreB = (b.homeChef?.rating || b.restaurant?.rating || 0) + (b.isHealthy ? 0.2 : 0);
        return scoreB - scoreA;
      });

      const seenVendors = new Set<string>();
      const diverseItems: any[] = [];
      const leftovers: any[] = [];

      for (const item of sorted) {
        const vendorId = item.homeChefId || item.restaurantId || 'unknown';
        if (!seenVendors.has(vendorId)) {
          diverseItems.push(item);
          seenVendors.add(vendorId);
        } else {
          leftovers.push(item);
        }
      }

      return [...diverseItems, ...leftovers].slice(0, limit);
    }

    // Personalized: Rank by user history
    const customer = await db.customer.findUnique({
      where: { userId },
      include: { orders: { include: { items: true } } }
    });

    if (!customer || !customer.orders || customer.orders.length === 0) {
      // No order history yet, recommend a mix of healthy & highly-rated items from diverse vendors
      const sorted = [...allFoodItems].sort((a: any, b: any) => {
        const aScore = (a.isHealthy ? 2 : 0) + (a.homeChef?.rating || a.restaurant?.rating || 0);
        const bScore = (b.isHealthy ? 2 : 0) + (b.homeChef?.rating || b.restaurant?.rating || 0);
        return bScore - aScore;
      });

      const seenVendors = new Set<string>();
      const diverseItems: any[] = [];
      const leftovers: any[] = [];

      for (const item of sorted) {
        const vendorId = item.homeChefId || item.restaurantId || 'unknown';
        if (!seenVendors.has(vendorId)) {
          diverseItems.push(item);
          seenVendors.add(vendorId);
        } else {
          leftovers.push(item);
        }
      }

      return [...diverseItems, ...leftovers].slice(0, limit);
    }

    // Analyze customer behavior (frequently ordered category IDs)
    const categoryCounts: Record<string, number> = {};
    let preferVegCount = 0;
    let preferNonVegCount = 0;

    for (const order of customer.orders) {
      for (const item of order.items) {
        // Find actual food item
        const food = allFoodItems.find((f: any) => f.id === item.foodItemId);
        if (food) {
          categoryCounts[food.categoryId] = (categoryCounts[food.categoryId] || 0) + 1;
          if (food.isVeg) preferVegCount++;
          if (food.isNonVeg) preferNonVegCount++;
        }
      }
    }

    // Rank food items based on affinity score
    const scoredItems = allFoodItems.map((food: any) => {
      let score = 0;

      // Category match boost
      if (categoryCounts[food.categoryId]) {
        score += categoryCounts[food.categoryId] * 3;
      }

      // Veg/Non-Veg alignment boost
      if (food.isVeg && preferVegCount > preferNonVegCount) {
        score += 2;
      } else if (food.isNonVeg && preferNonVegCount > preferVegCount) {
        score += 2;
      }

      // Rating boost
      const vendorRating = food.homeChef?.rating || food.restaurant?.rating || 0;
      score += vendorRating;

      // Homemade boost (for customers showing interest in home chef food)
      if (food.isHomemade) {
        score += 1.5;
      }

      return { item: food, score };
    });

    const sortedScored = scoredItems.sort((a: any, b: any) => b.score - a.score);
    const seenVendors = new Set<string>();
    const diverseItems: any[] = [];
    const leftovers: any[] = [];

    for (const entry of sortedScored) {
      const vendorId = entry.item.homeChefId || entry.item.restaurantId || 'unknown';
      if (!seenVendors.has(vendorId)) {
        diverseItems.push(entry.item);
        seenVendors.add(vendorId);
      } else {
        leftovers.push(entry.item);
      }
    }

    return [...diverseItems, ...leftovers].slice(0, limit);
  } catch (e) {
    console.error('Error computing AI recommendations:', e);
    return [];
  }
}

export async function getTrendingFoods(limit = 4) {
  try {
    const allFoodItems = await db.foodItem.findMany({
      where: { isAvailable: true },
      include: { category: true, homeChef: true, restaurant: true }
    });

    const orders = await db.order.findMany({
      include: { items: true }
    });

    // Count item frequencies
    const freq: Record<string, number> = {};
    for (const order of orders) {
      for (const item of order.items) {
        freq[item.foodItemId] = (freq[item.foodItemId] || 0) + item.quantity;
      }
    }

    // Score based on frequency and ratings
    const scored = allFoodItems.map((food: any) => {
      const orderCount = freq[food.id] || 0;
      const vendorRating = food.homeChef?.rating || food.restaurant?.rating || 0;
      const score = (orderCount * 5) + (vendorRating * 2);
      return { item: food, score };
    });

    const sortedScored = scored.sort((a: any, b: any) => b.score - a.score);
    const seenVendors = new Set<string>();
    const diverseItems: any[] = [];
    const leftovers: any[] = [];

    for (const entry of sortedScored) {
      const vendorId = entry.item.homeChefId || entry.item.restaurantId || 'unknown';
      if (!seenVendors.has(vendorId)) {
        diverseItems.push(entry.item);
        seenVendors.add(vendorId);
      } else {
        leftovers.push(entry.item);
      }
    }

    return [...diverseItems, ...leftovers].slice(0, limit);
  } catch (e) {
    console.error('Error computing trending foods:', e);
    return [];
  }
}

export async function getSmartSearchResults(query: string, limit = 10) {
  try {
    const normalized = query.toLowerCase().trim();
    if (!normalized) return [];

    const allFoodItems = await db.foodItem.findMany({
      where: { isAvailable: true },
      include: { category: true, homeChef: true, restaurant: true }
    });

    // Score based on search keywords matches (name, description, category, tags)
    const scored = allFoodItems.map((food: any) => {
      let score = 0;
      const name = food.name.toLowerCase();
      const desc = (food.description || '').toLowerCase();
      const catName = food.category.name.toLowerCase();
      const kitchenName = food.homeChef?.kitchenName.toLowerCase() || '';
      const restName = food.restaurant?.name.toLowerCase() || '';

      if (name.includes(normalized)) score += 10;
      if (desc.includes(normalized)) score += 3;
      if (catName.includes(normalized)) score += 5;
      if (kitchenName.includes(normalized) || restName.includes(normalized)) score += 8;

      // Smart semantic tags fallback
      // e.g. searching 'healthy' matches items flagged as isHealthy, 'spicy' in description, etc.
      if (normalized === 'healthy' && food.isHealthy) score += 12;
      if (normalized === 'veg' && food.isVeg) score += 5;
      if (normalized === 'non-veg' && food.isNonVeg) score += 5;
      if ((normalized === 'homemade' || normalized === 'home' || normalized === 'chef') && food.isHomemade) score += 8;

      return { item: food, score };
    });

    return scored
      .filter((entry: any) => entry.score > 0)
      .sort((a: any, b: any) => b.score - a.score)
      .map((entry: any) => entry.item)
      .slice(0, limit);
  } catch (e) {
    console.error('Error performing smart search:', e);
    return [];
  }
}
