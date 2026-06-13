import fs from 'fs';
import path from 'path';

// Define the file path for the JSON database inside the workspace
const DB_FILE_PATH = path.join(process.cwd(), 'prisma', 'mock-db.json');

// Mock Database interface
interface MockStore {
  users: any[];
  customers: any[];
  homeChefs: any[];
  restaurants: any[];
  foodItems: any[];
  categories: any[];
  orders: any[];
  orderItems: any[];
  payments: any[];
  addresses: any[];
  deliveryPartners: any[];
  reviews: any[];
  notifications: any[];
  coupons: any[];
  wallets: any[];
  earnings: any[];
  kitchenVerifications: any[];
  mealSubscriptions: any[];
  wishlists: any[];
  favorites: any[];
  auditLogs: any[];
}

const DEFAULT_STORE: MockStore = {
  users: [],
  customers: [],
  homeChefs: [],
  restaurants: [],
  foodItems: [],
  categories: [],
  orders: [],
  orderItems: [],
  payments: [],
  addresses: [],
  deliveryPartners: [],
  reviews: [],
  notifications: [],
  coupons: [],
  wallets: [],
  earnings: [],
  kitchenVerifications: [],
  mealSubscriptions: [],
  wishlists: [],
  favorites: [],
  auditLogs: []
};

// Simple CRUD runner
class MockTable {
  tableName: keyof MockStore;
  constructor(tableName: keyof MockStore) {
    this.tableName = tableName;
  }

  private readStore(): MockStore {
    try {
      if (!fs.existsSync(DB_FILE_PATH)) {
        // Create directory if not exists
        const dir = path.dirname(DB_FILE_PATH);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(DB_FILE_PATH, JSON.stringify(DEFAULT_STORE, null, 2));
        return DEFAULT_STORE;
      }
      const raw = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      if (!raw || !raw.trim()) return DEFAULT_STORE;
      return JSON.parse(raw);
    } catch (e) {
      return DEFAULT_STORE;
    }
  }

  private writeStore(store: MockStore) {
    try {
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(store, null, 2));
    } catch (e) {
      console.error('Error writing mock DB file', e);
    }
  }

  findMany(args?: { where?: any; include?: any; orderBy?: any; take?: number }) {
    const store = this.readStore();
    let list = store[this.tableName] || [];

    if (args?.where) {
      list = list.filter((item) => {
        for (const key in args.where) {
          const filterVal = args.where[key];
          if (filterVal === undefined) continue;

          if (typeof filterVal === 'object' && filterVal !== null) {
            // Basic support for query relations or logical operators
            if ('equals' in filterVal) {
              if (item[key] !== filterVal.equals) return false;
            } else if ('in' in filterVal && Array.isArray(filterVal.in)) {
              if (!filterVal.in.includes(item[key])) return false;
            } else if ('contains' in filterVal) {
              const str = (item[key] || '').toString().toLowerCase();
              const term = filterVal.contains.toLowerCase();
              if (!str.includes(term)) return false;
            }
          } else {
            // Exact equality match
            if (item[key] !== filterVal) return false;
          }
        }
        return true;
      });
    }

    // Include simulated relationships
    if (args?.include) {
      list = list.map((item) => {
        const itemCopy = { ...item };
        const allStore = this.readStore();
        for (const includeKey in args.include) {
          if (!args.include[includeKey]) continue;

          // Customer -> user relations
          if (includeKey === 'user' && itemCopy.userId) {
            itemCopy.user = allStore.users.find((u) => u.id === itemCopy.userId);
          }
          // User -> customer, homeChef, restaurant
          if (includeKey === 'customer' && this.tableName === 'users') {
            itemCopy.customer = allStore.customers.find((c) => c.userId === itemCopy.id);
          }
          if (includeKey === 'homeChef' && this.tableName === 'users') {
            itemCopy.homeChef = allStore.homeChefs.find((hc) => hc.userId === itemCopy.id);
          }
          if (includeKey === 'restaurant' && this.tableName === 'users') {
            itemCopy.restaurant = allStore.restaurants.find((r) => r.userId === itemCopy.id);
          }
          if (includeKey === 'delivery' && this.tableName === 'users') {
            itemCopy.delivery = allStore.deliveryPartners.find((dp) => dp.userId === itemCopy.id);
          }
          if (includeKey === 'wallet' && this.tableName === 'users') {
            itemCopy.wallet = allStore.wallets.find((w) => w.userId === itemCopy.id);
          }
          // Customer -> addresses
          if (includeKey === 'addresses' && this.tableName === 'customers') {
            itemCopy.addresses = allStore.addresses.filter((addr) => addr.customerId === itemCopy.id);
          }
          // Order -> items, customer, homeChef, restaurant
          if (includeKey === 'items' && this.tableName === 'orders') {
            itemCopy.items = allStore.orderItems
              .filter((oi) => oi.orderId === itemCopy.id)
              .map((oi) => ({
                ...oi,
                foodItem: allStore.foodItems.find((f) => f.id === oi.foodItemId)
              }));
          }
          if (includeKey === 'customer' && this.tableName === 'orders') {
            const cust = allStore.customers.find((c) => c.id === itemCopy.customerId);
            if (cust) {
              cust.user = allStore.users.find((u) => u.id === cust.userId);
            }
            itemCopy.customer = cust;
          }
          if (includeKey === 'homeChef' && this.tableName === 'orders') {
            const chef = allStore.homeChefs.find((hc) => hc.id === itemCopy.homeChefId);
            if (chef) {
              chef.user = allStore.users.find((u) => u.id === chef.userId);
            }
            itemCopy.homeChef = chef;
          }
          if (includeKey === 'restaurant' && this.tableName === 'orders') {
            const rest = allStore.restaurants.find((r) => r.id === itemCopy.restaurantId);
            if (rest) {
              rest.user = allStore.users.find((u) => u.id === rest.userId);
            }
            itemCopy.restaurant = rest;
          }
          if (includeKey === 'deliveryAddress' && this.tableName === 'orders') {
            itemCopy.deliveryAddress = allStore.addresses.find((addr) => addr.id === itemCopy.deliveryAddressId);
          }
          // FoodItem -> category
          if (includeKey === 'category' && this.tableName === 'foodItems') {
            itemCopy.category = allStore.categories.find((cat) => cat.id === itemCopy.categoryId);
          }
          if (includeKey === 'homeChef' && this.tableName === 'foodItems') {
            itemCopy.homeChef = allStore.homeChefs.find((hc) => hc.id === itemCopy.homeChefId);
          }
          if (includeKey === 'restaurant' && this.tableName === 'foodItems') {
            itemCopy.restaurant = allStore.restaurants.find((r) => r.id === itemCopy.restaurantId);
          }
        }
        return itemCopy;
      });
    }

    if (args?.orderBy) {
      const orderBy = args.orderBy;
      const key = Object.keys(orderBy)[0];
      const direction = orderBy[key];
      list.sort((a, b) => {
        if (a[key] < b[key]) return direction === 'asc' ? -1 : 1;
        if (a[key] > b[key]) return direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    if (args?.take !== undefined) {
      list = list.slice(0, args.take);
    }

    return list;
  }

  findUnique(args: { where: any; include?: any }) {
    const list = this.findMany(args);
    return list[0] || null;
  }

  findFirst(args: { where?: any; include?: any; orderBy?: any }) {
    const list = this.findMany(args);
    return list[0] || null;
  }

  create(args: { data: any; include?: any }) {
    const store = this.readStore();
    const id = args.data.id || Math.random().toString(36).substring(2, 9);
    const newRecord = {
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...args.data
    };

    store[this.tableName].push(newRecord);
    this.writeStore(store);

    return this.findUnique({ where: { id }, include: args.include });
  }

  update(args: { where: any; data: any; include?: any }) {
    const store = this.readStore();
    const list = store[this.tableName];
    const index = list.findIndex((item: any) => {
      for (const key in args.where) {
        if (item[key] !== args.where[key]) return false;
      }
      return true;
    });

    if (index === -1) {
      throw new Error(`Record not found in table ${this.tableName}`);
    }

    // Handle updates (supporting nested disconnect or creates could be ignored or simplified)
    const current = list[index];
    const updated = {
      ...current,
      ...args.data,
      updatedAt: new Date().toISOString()
    };

    list[index] = updated;
    this.writeStore(store);

    return this.findUnique({ where: { id: updated.id }, include: args.include });
  }

  upsert(args: { where: any; update: any; create: any; include?: any }) {
    try {
      const existing = this.findUnique({ where: args.where });
      if (existing) {
        return this.update({ where: args.where, data: args.update, include: args.include });
      } else {
        return this.create({ data: args.create, include: args.include });
      }
    } catch (e) {
      return this.create({ data: args.create, include: args.include });
    }
  }

  delete(args: { where: any }) {
    const store = this.readStore();
    const list = store[this.tableName];
    const index = list.findIndex((item: any) => {
      for (const key in args.where) {
        if (item[key] !== args.where[key]) return false;
      }
      return true;
    });

    if (index === -1) {
      throw new Error(`Record not found for delete in table ${this.tableName}`);
    }

    const deleted = list[index];
    store[this.tableName].splice(index, 1);
    this.writeStore(store);
    return deleted;
  }

  deleteMany(args?: { where: any }) {
    const store = this.readStore();
    if (!args?.where) {
      const count = store[this.tableName].length;
      store[this.tableName] = [];
      this.writeStore(store);
      return { count };
    }
    
    const initialCount = store[this.tableName].length;
    store[this.tableName] = store[this.tableName].filter((item: any) => {
      for (const key in args.where) {
        if (item[key] === args.where[key]) return false;
      }
      return true;
    });
    this.writeStore(store);
    return { count: initialCount - store[this.tableName].length };
  }

  count(args?: { where?: any }) {
    const list = this.findMany(args);
    return list.length;
  }
}

// Generate the mock db client export structure
export const mockDbClient = {
  user: new MockTable('users'),
  customer: new MockTable('customers'),
  homeChef: new MockTable('homeChefs'),
  restaurant: new MockTable('restaurants'),
  foodItem: new MockTable('foodItems'),
  category: new MockTable('categories'),
  order: new MockTable('orders'),
  orderItem: new MockTable('orderItems'),
  payment: new MockTable('payments'),
  address: new MockTable('addresses'),
  deliveryPartner: new MockTable('deliveryPartners'),
  review: new MockTable('reviews'),
  notification: new MockTable('notifications'),
  coupon: new MockTable('coupons'),
  wallet: new MockTable('wallets'),
  earning: new MockTable('earnings'),
  kitchenVerification: new MockTable('kitchenVerifications'),
  mealSubscription: new MockTable('mealSubscriptions'),
  wishlist: new MockTable('wishlists'),
  favorite: new MockTable('favorites'),
  auditLog: new MockTable('auditLogs'),

  $connect: async () => {},
  $disconnect: async () => {},
};

// Seed utility for first time setup
export function seedMockDb() {
  if (!fs.existsSync(DB_FILE_PATH)) {
    const dir = path.dirname(DB_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(DEFAULT_STORE, null, 2));
  }

  const raw = fs.readFileSync(DB_FILE_PATH, 'utf-8');
  if (!raw || !raw.trim()) return;

  let store: MockStore;
  try {
    store = JSON.parse(raw) as MockStore;
  } catch (e) {
    return;
  }

  let modified = false;

  // Check if categories are empty or basic seed
  if (store.categories.length <= 5) {
    const cats = [
      { id: 'cat-1', name: 'Homemade Veg Thali', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400' },
      { id: 'cat-2', name: 'Biryani & Pulao', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400' },
      { id: 'cat-3', name: 'Healthy Salads', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400' },
      { id: 'cat-4', name: 'Regional Breads', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400' },
      { id: 'cat-5', name: 'Tiffin Special', image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400' },
      { id: 'cat-6', name: 'South Indian', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400' },
      { id: 'cat-7', name: 'Chinese & Pan-Asian', image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400' },
      { id: 'cat-8', name: 'Italian & Pizza', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400' },
      { id: 'cat-9', name: 'Desserts & Sweets', image: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=400' }
    ];
    store.categories = cats;
    modified = true;
  }

  // Pre-seed some default users for login & role demonstrations
  if (store.users.length === 0) {
    const users = [
      { id: 'user-admin', email: 'admin@bitezy.com', passwordHash: 'password123', name: 'System Admin', role: 'ADMIN', isActive: true },
      { id: 'user-customer', email: 'customer@bitezy.com', passwordHash: 'password123', name: 'Rahul Sharma', role: 'CUSTOMER', isActive: true },
      { id: 'user-chef', email: 'chef@bitezy.com', passwordHash: 'password123', name: 'Sunita Patil', role: 'HOME_CHEF', isActive: true },
      { id: 'user-chef-south', email: 'southchef@bitezy.com', passwordHash: 'password123', name: 'Priya Nair', role: 'HOME_CHEF', isActive: true },
      { id: 'user-chef-healthy', email: 'healthychef@bitezy.com', passwordHash: 'password123', name: 'Meera Kapoor', role: 'HOME_CHEF', isActive: true },
      { id: 'user-chef-italian', email: 'italianchef@bitezy.com', passwordHash: 'password123', name: 'Luigi Moretti', role: 'HOME_CHEF', isActive: true },
      { id: 'user-restaurant', email: 'restaurant@bitezy.com', passwordHash: 'password123', name: 'Kabir Malhotra', role: 'RESTAURANT_OWNER', isActive: true },
      { id: 'user-rest-pizza', email: 'pizza@bitezy.com', passwordHash: 'password123', name: 'Marco Rossi', role: 'RESTAURANT_OWNER', isActive: true },
      { id: 'user-rest-asian', email: 'asian@bitezy.com', passwordHash: 'password123', name: 'Kenji Chen', role: 'RESTAURANT_OWNER', isActive: true },
      { id: 'user-rest-bakery', email: 'bakery@bitezy.com', passwordHash: 'password123', name: 'Sophie Dupont', role: 'RESTAURANT_OWNER', isActive: true },
      { id: 'user-delivery', email: 'delivery@bitezy.com', passwordHash: 'password123', name: 'Amit Kumar', role: 'DELIVERY_PARTNER', isActive: true }
    ];
    store.users = users;
    modified = true;

    // Seed customer profile
    store.customers.push({
      id: 'cust-1',
      userId: 'user-customer',
      referralCode: 'BITEZY100',
      loyaltyPoints: 120,
    });

    // Seed home chef profiles
    store.homeChefs.push({
      id: 'chef-1',
      userId: 'user-chef',
      kitchenName: "Sunita's Maharashtrian Rasoi",
      bio: 'Authentic home-cooked Maharashtrian meals prepared with love and organic spices.',
      specialties: ['Puran Poli', 'Maharashtrian Veg Thali', 'Ukdiche Modak'],
      kitchenPhotos: ['https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600'],
      isVerified: true,
      isAvailable: true,
      availabilityStart: '09:00',
      availabilityEnd: '21:00',
      rating: 4.8
    });

    store.homeChefs.push({
      id: 'chef-south',
      userId: 'user-chef-south',
      kitchenName: "Priya's South Indian Kitchen",
      bio: 'Traditional South Indian breakfast and meals cooked fresh daily using family recipes.',
      specialties: ['Ghee Butter Masala Dosa', 'Rava Idli', 'Medu Vada'],
      kitchenPhotos: ['https://images.unsplash.com/photo-1615937657715-bc7b4b7962c1?w=600'],
      isVerified: true,
      isAvailable: true,
      availabilityStart: '07:00',
      availabilityEnd: '20:00',
      rating: 4.9
    });

    store.homeChefs.push({
      id: 'chef-healthy',
      userId: 'user-chef-healthy',
      kitchenName: "Meera's Healthy Bites",
      bio: 'Nutritious, high-protein, and calorie-counted salads and bowls for healthy living.',
      specialties: ['Quinoa Sprouts Salad', 'Avocado Chickpea Salad'],
      kitchenPhotos: ['https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600'],
      isVerified: true,
      isAvailable: true,
      availabilityStart: '08:00',
      availabilityEnd: '22:00',
      rating: 4.7
    });

    store.homeChefs.push({
      id: 'chef-italian',
      userId: 'user-chef-italian',
      kitchenName: "Luigi's Homemade Pasta",
      bio: 'Gourmet artisanal Italian pasta, lasagnas and fresh breads made from scratch.',
      specialties: ['Creamy Alfredo Pasta', 'Homemade Lasagna'],
      kitchenPhotos: ['https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600'],
      isVerified: true,
      isAvailable: true,
      availabilityStart: '11:00',
      availabilityEnd: '22:00',
      rating: 4.8
    });

    // Seed restaurant profiles
    store.restaurants.push({
      id: 'rest-1',
      userId: 'user-restaurant',
      name: 'The Grand Tandoor',
      address: 'Shop No 4, Link Road, Mumbai',
      cuisineType: ['North Indian', 'Mughlai', 'Tandoori'],
      rating: 4.5,
      isVerified: true,
      isAvailable: true
    });

    store.restaurants.push({
      id: 'rest-pizza',
      userId: 'user-rest-pizza',
      name: 'La Piazza Pizzeria',
      address: 'High Street Mall, Mumbai',
      cuisineType: ['Italian', 'Pizza', 'Garlic Bread'],
      rating: 4.6,
      isVerified: true,
      isAvailable: true
    });

    store.restaurants.push({
      id: 'rest-asian',
      userId: 'user-rest-asian',
      name: 'Golden Dragon',
      address: 'Linking Road, Bandra, Mumbai',
      cuisineType: ['Chinese', 'Thai', 'Pan-Asian'],
      rating: 4.4,
      isVerified: true,
      isAvailable: true
    });

    store.restaurants.push({
      id: 'rest-bakery',
      userId: 'user-rest-bakery',
      name: 'Sweet Delights Bakery',
      address: 'Bandra Reclamation, Mumbai',
      cuisineType: ['Desserts', 'Cakes', 'Bakery'],
      rating: 4.7,
      isVerified: true,
      isAvailable: true
    });

    // Seed delivery partner profile
    store.deliveryPartners.push({
      id: 'del-1',
      userId: 'user-delivery',
      vehicleType: 'Motorcycle',
      licenseNumber: 'MH-12-AB-1234',
      isVerified: true,
      isOnline: true,
      latitude: 19.076,
      longitude: 72.877,
      rating: 4.9
    });

    // Seed Wallets
    store.wallets = [
      { id: 'w-admin', userId: 'user-admin', balance: 5000.0 },
      { id: 'w-customer', userId: 'user-customer', balance: 450.0 },
      { id: 'w-chef', userId: 'user-chef', balance: 1250.0 },
      { id: 'w-chef-south', userId: 'user-chef-south', balance: 800.0 },
      { id: 'w-chef-healthy', userId: 'user-chef-healthy', balance: 950.0 },
      { id: 'w-chef-italian', userId: 'user-chef-italian', balance: 600.0 },
      { id: 'w-rest', userId: 'user-restaurant', balance: 3400.0 },
      { id: 'w-rest-pizza', userId: 'user-rest-pizza', balance: 2100.0 },
      { id: 'w-rest-asian', userId: 'user-rest-asian', balance: 1800.0 },
      { id: 'w-rest-bakery', userId: 'user-rest-bakery', balance: 1500.0 },
      { id: 'w-del', userId: 'user-delivery', balance: 350.0 }
    ];

    // Seed addresses
    store.addresses.push({
      id: 'addr-1',
      customerId: 'cust-1',
      title: 'Home Address',
      addressLine: 'Apt 402, Sunshine Heights, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400050',
      latitude: 19.054,
      longitude: 72.829,
      isDefault: true
    });
    store.addresses.push({
      id: 'addr-2',
      customerId: 'cust-1',
      title: 'Office Address',
      addressLine: 'Floor 12, Maker Chambers, Nariman Point',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400021',
      latitude: 18.927,
      longitude: 72.820,
      isDefault: false
    });

    // Seed food items (interleaved and diverse to prevent repetition)
    const foodItemsRaw = [
      {
        id: 'food-1',
        name: 'Grand Maharashtrian Veg Thali',
        description: 'Includes Bhakri, Pithla, Thecha, Varan Bhaat, Solkadhi, and sweet Modak.',
        price: 180.00,
        image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: true,
        isHomemade: true,
        availableQty: 10,
        isAvailable: true,
        homeChefId: 'chef-1',
        categoryId: 'cat-1'
      },
      {
        id: 'food-6a',
        name: 'Homemade Ghee Butter Masala Dosa',
        description: 'Crispy rice crepe with spiced potato filling, served with piping hot Sambar and coconut chutney.',
        price: 95.00,
        image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: false,
        isHomemade: true,
        availableQty: 18,
        isAvailable: true,
        homeChefId: 'chef-south',
        categoryId: 'cat-6'
      },
      {
        id: 'food-4',
        name: 'Butter Chicken Dum Biryani',
        description: 'Boneless tandoori chicken cooked in creamy tomato butter sauce, served with Basmati rice.',
        price: 299.00,
        image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400',
        isVeg: false,
        isNonVeg: true,
        isHealthy: false,
        isHomemade: false,
        availableQty: 40,
        isAvailable: true,
        restaurantId: 'rest-1',
        categoryId: 'cat-2'
      },
      {
        id: 'food-8b',
        name: 'Homemade Creamy Alfredo White Pasta',
        description: 'Penne pasta tossed in a rich, buttery garlic cream sauce with fresh mushrooms and broccoli.',
        price: 190.00,
        image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: false,
        isHomemade: true,
        availableQty: 15,
        isAvailable: true,
        homeChefId: 'chef-italian',
        categoryId: 'cat-8'
      },
      {
        id: 'food-5',
        name: 'Quinoa Sprouts Protein Salad',
        description: 'High-protein diet friendly salad tossed with lemon juice, cucumber, tomatoes and mixed sprouts.',
        price: 150.00,
        image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: true,
        isHomemade: true,
        availableQty: 15,
        isAvailable: true,
        homeChefId: 'chef-healthy',
        categoryId: 'cat-3'
      },
      {
        id: 'food-7a',
        name: 'Wok-Tossed Schezwan Hakka Noodles',
        description: 'Noodles tossed in hot Schezwan sauce with julienned peppers, spring onion, and carrots.',
        price: 155.00,
        image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: false,
        isHomemade: false,
        availableQty: 45,
        isAvailable: true,
        restaurantId: 'rest-asian',
        categoryId: 'cat-7'
      },
      {
        id: 'food-8a',
        name: 'Garden Fresh Veggie Cheese Pizza (10")',
        description: 'Crispy base topped with rich tomato sauce, green capsicum, red onions, sweet corn, and mozzarella.',
        price: 290.00,
        image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: false,
        isHomemade: false,
        availableQty: 25,
        isAvailable: true,
        restaurantId: 'rest-pizza',
        categoryId: 'cat-8'
      },
      {
        id: 'food-9a',
        name: 'Grated Carrot Halwa (Gajar Halwa)',
        description: 'Slow-cooked sweet grated carrots simmered in thickened milk, sugar, ghee, and cashew garnishes.',
        price: 90.00,
        image: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: false,
        isHomemade: true,
        availableQty: 25,
        isAvailable: true,
        homeChefId: 'chef-1',
        categoryId: 'cat-9'
      },
      {
        id: 'food-1b',
        name: 'Premium Punjabi Thali',
        description: 'Paneer Butter Masala, Dal Makhani, Mix Veg, 2 Butter Rotis, Rice, and Gulab Jamun.',
        price: 210.00,
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: false,
        isHomemade: true,
        availableQty: 12,
        isAvailable: true,
        homeChefId: 'chef-1',
        categoryId: 'cat-1'
      },
      {
        id: 'food-6b',
        name: 'Steamed Rava Idli with Podi (4 pcs)',
        description: 'Soft and healthy semolina idlis coated with flavorful gunpowder podi and pure ghee.',
        price: 70.00,
        image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: true,
        isHomemade: true,
        availableQty: 22,
        isAvailable: true,
        homeChefId: 'chef-south',
        categoryId: 'cat-6'
      },
      {
        id: 'food-3',
        name: 'Paneer Tikka Masala Biryani',
        description: 'Fresh cottage cheese cubes grilled and cooked in rich spiced tandoori gravy with basmati rice.',
        price: 260.00,
        image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: false,
        isHomemade: false,
        availableQty: 50,
        isAvailable: true,
        restaurantId: 'rest-1',
        categoryId: 'cat-2'
      },
      {
        id: 'food-2',
        name: 'Puran Poli (Set of 2)',
        description: 'Soft Indian flatbread filled with sweet chana dal and jaggery stuffings, cooked with pure ghee.',
        price: 90.00,
        image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: false,
        isHomemade: true,
        availableQty: 25,
        isAvailable: true,
        homeChefId: 'chef-1',
        categoryId: 'cat-4'
      },
      {
        id: 'food-5a',
        name: 'Student Special Veg Tiffin Pack',
        description: '3 Chapati, 1 Dry Sabji, 1 Gravy Sabji, Dal, Rice, Salad. Homestyle spices, less oil.',
        price: 120.00,
        image: 'https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: true,
        isHomemade: true,
        availableQty: 30,
        isAvailable: true,
        homeChefId: 'chef-1',
        categoryId: 'cat-5'
      },
      {
        id: 'food-7b',
        name: 'Spicy Chili Garlic Chicken Noodles',
        description: 'Noodles griddled with shredded chicken, chili garlic sauce, bell peppers, and fresh cilantro.',
        price: 185.00,
        image: 'https://images.unsplash.com/photo-1552611052-33e04de081de?w=400',
        isVeg: false,
        isNonVeg: true,
        isHealthy: false,
        isHomemade: false,
        availableQty: 30,
        isAvailable: true,
        restaurantId: 'rest-asian',
        categoryId: 'cat-7'
      },
      {
        id: 'food-9b',
        name: 'Ukdiche Modak (Sweet Dumplings)',
        description: 'Maharashtrian steamed sweet dumplings filled with sweet coconut-jaggery stuffing.',
        price: 120.00,
        image: 'https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: true,
        isHomemade: true,
        availableQty: 20,
        isAvailable: true,
        homeChefId: 'chef-1',
        categoryId: 'cat-9'
      },
      {
        id: 'food-3b',
        name: 'Avocado Chickpea Salad Bowl',
        description: 'Rich avocado slices, chickpeas, cucumber, cherry tomatoes, and feta cheese dressed in olive oil.',
        price: 180.00,
        image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: true,
        isHomemade: true,
        availableQty: 10,
        isAvailable: true,
        homeChefId: 'chef-healthy',
        categoryId: 'cat-3'
      },
      {
        id: 'food-4b',
        name: 'Garlic Butter Naan (Set of 2)',
        description: 'Tandoor-baked flatbread topped with minced garlic and butter.',
        price: 70.00,
        image: 'https://images.unsplash.com/photo-1508746829417-e6f548d8d6ed?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: false,
        isHomemade: false,
        availableQty: 60,
        isAvailable: true,
        restaurantId: 'rest-1',
        categoryId: 'cat-4'
      },
      {
        id: 'food-5b',
        name: 'Corporate Executive Veg Tiffin Pack',
        description: 'Paneer Sabji, Seasonal Veg, Dal Tadka, Jeera Rice, 3 Phulkas, Salad, Pickle, and Sweet.',
        price: 140.00,
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: true,
        isHomemade: true,
        availableQty: 25,
        isAvailable: true,
        homeChefId: 'chef-1',
        categoryId: 'cat-5'
      },
      {
        id: 'food-6c',
        name: 'Crispy Medu Vada (3 pcs)',
        description: 'Crispy deep-fried lentil donuts served with fresh coconut chutney and spicy lentil stew.',
        price: 80.00,
        image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: false,
        isHomemade: false,
        availableQty: 50,
        isAvailable: true,
        restaurantId: 'rest-1',
        categoryId: 'cat-6'
      },
      {
        id: 'food-7c',
        name: 'Classic Steamed Veg Momos (6 pcs)',
        description: 'Delicate hand-folded steamed dumplings filled with finely chopped cabbage, carrots, and onions.',
        price: 110.00,
        image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: true,
        isHomemade: true,
        availableQty: 20,
        isAvailable: true,
        homeChefId: 'chef-healthy',
        categoryId: 'cat-7'
      },
      {
        id: 'food-5c',
        name: 'Corporate Executive Chicken Tiffin Pack',
        description: 'Chicken Masala Gravy, Seasonal Veg Dry, Dal, Rice, 3 Phulkas, Salad, and Sweet.',
        price: 170.00,
        image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400',
        isVeg: false,
        isNonVeg: true,
        isHealthy: false,
        isHomemade: true,
        availableQty: 20,
        isAvailable: true,
        homeChefId: 'chef-1',
        categoryId: 'cat-5'
      },
      {
        id: 'food-4c',
        name: 'Aloo Paratha with Curd & Pickle',
        description: 'Flaky flatbread stuffed with spiced mashed potatoes, griddled with ghee.',
        price: 110.00,
        image: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: false,
        isHomemade: true,
        availableQty: 20,
        isAvailable: true,
        homeChefId: 'chef-1',
        categoryId: 'cat-4'
      },
      {
        id: 'food-2c',
        name: 'Lucknowi Dum Chicken Biryani',
        description: 'Aromatic Basmati rice layered with slow-cooked spiced chicken, fried onions, and saffron.',
        price: 270.00,
        image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=400',
        isVeg: false,
        isNonVeg: true,
        isHealthy: false,
        isHomemade: true,
        availableQty: 15,
        isAvailable: true,
        homeChefId: 'chef-1',
        categoryId: 'cat-2'
      },
      {
        id: 'food-9c',
        name: 'Classic Hot Chocolate Brownie',
        description: 'Rich, dense, warm chocolate brownie loaded with chocolate chips, served fresh.',
        price: 140.00,
        image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400',
        isVeg: true,
        isNonVeg: false,
        isHealthy: false,
        isHomemade: false,
        availableQty: 40,
        isAvailable: true,
        restaurantId: 'rest-bakery',
        categoryId: 'cat-9'
      }
    ];

    // Assign staggered timestamps dynamically
    store.foodItems = foodItemsRaw.map((item, index) => ({
      ...item,
      createdAt: new Date(Date.now() - index * 60000).toISOString(),
      updatedAt: new Date(Date.now() - index * 60000).toISOString()
    }));

    // Seed Coupons
    store.coupons = [
      { id: 'c-1', code: 'WELCOME50', discountType: 'PERCENTAGE', discountVal: 50, minOrderVal: 150, maxDiscount: 100, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), isActive: true },
      { id: 'c-2', code: 'FLAT100', discountType: 'FLAT', discountVal: 100, minOrderVal: 350, maxDiscount: 100, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), isActive: true }
    ];

    // Seed verification records
    store.kitchenVerifications.push({
      id: 'kv-1',
      homeChefId: 'chef-1',
      fssaiNumber: '12345678901234',
      idProofUrl: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400',
      status: 'APPROVED',
      notes: 'Kitchen inspected online and verified successfully.'
    });
    store.kitchenVerifications.push({
      id: 'kv-2',
      homeChefId: 'chef-south',
      fssaiNumber: '98765432101234',
      idProofUrl: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400',
      status: 'APPROVED',
      notes: 'South Indian Home Kitchen verified.'
    });
    store.kitchenVerifications.push({
      id: 'kv-3',
      homeChefId: 'chef-healthy',
      fssaiNumber: '11223344556677',
      idProofUrl: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400',
      status: 'APPROVED',
      notes: 'Healthy Kitchen verified.'
    });
    store.kitchenVerifications.push({
      id: 'kv-4',
      homeChefId: 'chef-italian',
      fssaiNumber: '22334455667788',
      idProofUrl: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=400',
      status: 'APPROVED',
      notes: 'Italian Home Kitchen verified.'
    });
  }

  // Save changes
  if (modified) {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(store, null, 2));
  }
}
