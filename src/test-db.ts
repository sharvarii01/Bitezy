import { db } from './lib/db';

async function run() {
  try {
    console.log('Fetching food items...');
    const items = await db.foodItem.findMany({
      include: {
        category: true,
        homeChef: true,
        restaurant: true,
      }
    });
    console.log('SUCCESS! Found items count:', items.length);
    console.log('Sample item:', items[0]);
  } catch (e: any) {
    console.error('ERROR OCCURRED IN DB ACCESS:');
    console.error(e.message || e);
    if (e.stack) console.error(e.stack);
  }
}

run();
