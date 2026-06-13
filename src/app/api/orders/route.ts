import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { calculateDistance } from '@/lib/integrations';

export async function GET(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get('id');

    if (orderId) {
      const order = await db.order.findUnique({
        where: { id: orderId },
        include: {
          items: true,
          customer: { include: { user: true } },
          homeChef: { include: { user: true } },
          restaurant: { include: { user: true } },
          deliveryPartner: { include: { user: true } },
          deliveryAddress: true,
          payment: true,
        },
      });
      return NextResponse.json(order);
    }

    // Filter by role
    let orders = [];
    if (authUser.role === 'CUSTOMER') {
      const cust = await db.customer.findUnique({ where: { userId: authUser.id } });
      if (!cust) return NextResponse.json([], { status: 404 });
      orders = await db.order.findMany({
        where: { customerId: cust.id },
        include: { items: true, homeChef: true, restaurant: true, deliveryPartner: true },
        orderBy: { createdAt: 'desc' },
      });
    } else if (authUser.role === 'HOME_CHEF') {
      const chef = await db.homeChef.findUnique({ where: { userId: authUser.id } });
      if (!chef) return NextResponse.json([], { status: 404 });
      orders = await db.order.findMany({
        where: { homeChefId: chef.id },
        include: { items: true, customer: { include: { user: true } }, deliveryAddress: true },
        orderBy: { createdAt: 'desc' },
      });
    } else if (authUser.role === 'RESTAURANT_OWNER') {
      const rest = await db.restaurant.findUnique({ where: { userId: authUser.id } });
      if (!rest) return NextResponse.json([], { status: 404 });
      orders = await db.order.findMany({
        where: { restaurantId: rest.id },
        include: { items: true, customer: { include: { user: true } }, deliveryAddress: true },
        orderBy: { createdAt: 'desc' },
      });
    } else if (authUser.role === 'DELIVERY_PARTNER') {
      const del = await db.deliveryPartner.findUnique({ where: { userId: authUser.id } });
      if (!del) return NextResponse.json([], { status: 404 });
      // Return orders assigned to this partner OR pending orders waiting for pickup
      orders = await db.order.findMany({
        where: {
          OR: [
            { deliveryPartnerId: del.id },
            { status: 'ACCEPTED', deliveryPartnerId: null }
          ]
        },
        include: {
          items: true,
          customer: { include: { user: true } },
          deliveryAddress: true,
          homeChef: true,
          restaurant: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    } else if (authUser.role === 'ADMIN') {
      orders = await db.order.findMany({
        include: { items: true, customer: { include: { user: true } }, homeChef: true, restaurant: true, deliveryPartner: true },
        orderBy: { createdAt: 'desc' },
      });
    }

    return NextResponse.json(orders);
  } catch (e: any) {
    console.error('Fetch orders API error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser || authUser.role !== 'CUSTOMER') {
      return NextResponse.json({ error: 'Unauthorized customer access required' }, { status: 401 });
    }

    const customer = await db.customer.findUnique({
      where: { userId: authUser.id },
      include: { addresses: true }
    });
    if (!customer) {
      return NextResponse.json({ error: 'Customer profile not found' }, { status: 404 });
    }

    const { items, deliveryAddressId, couponCode, paymentMethod } = await req.json();

    if (!items || !Array.isArray(items) || items.length === 0 || !deliveryAddressId) {
      return NextResponse.json({ error: 'Missing items or address' }, { status: 400 });
    }

    const address = customer.addresses.find((addr: any) => addr.id === deliveryAddressId);
    if (!address) {
      return NextResponse.json({ error: 'Selected address not found' }, { status: 404 });
    }

    // Resolve food items
    const foodItemIds = items.map((i: any) => i.foodItemId);
    const dbFoodItems = await db.foodItem.findMany({
      where: { id: { in: foodItemIds } },
      include: { homeChef: true, restaurant: true },
    });

    if (dbFoodItems.length === 0) {
      return NextResponse.json({ error: 'No valid food items found' }, { status: 400 });
    }

    // Determine vendor (all items in cart must belong to the same home chef or restaurant)
    const sampleItem = dbFoodItems[0];
    const isHomemade = sampleItem.isHomemade;
    const vendorId = isHomemade ? sampleItem.homeChefId : sampleItem.restaurantId;

    if (!vendorId) {
      return NextResponse.json({ error: 'Invalid item vendor configuration' }, { status: 400 });
    }

    for (const food of dbFoodItems) {
      const currentVendor = isHomemade ? food.homeChefId : food.restaurantId;
      if (currentVendor !== vendorId) {
        return NextResponse.json({ error: 'All items must belong to the same kitchen or restaurant' }, { status: 400 });
      }
    }

    // Calculate subtotal
    let subtotal = 0;
    const orderItemsData = [];

    for (const item of items) {
      const food = dbFoodItems.find((f: any) => f.id === item.foodItemId);
      if (!food) return NextResponse.json({ error: 'Food item not found' }, { status: 404 });
      if (food.availableQty < item.quantity) {
        return NextResponse.json({ error: `Insufficient quantity for ${food.name}` }, { status: 400 });
      }
      
      subtotal += food.price * item.quantity;
      orderItemsData.push({
        foodItemId: food.id,
        quantity: item.quantity,
        price: food.price,
      });
    }

    // Calculate distance and delivery fee
    let distance = 3.0; // default
    if (isHomemade) {
      const chef = dbFoodItems[0].homeChef;
      if (chef && chef.kitchenPhotos) {
        // Mock coordinates for chef since coordinates are nullable
        const chefLocation = { latitude: 19.076, longitude: 72.877 };
        distance = calculateDistance(address, chefLocation);
      }
    } else {
      const rest = dbFoodItems[0].restaurant;
      if (rest) {
        const restLocation = { latitude: 19.082, longitude: 72.882 };
        distance = calculateDistance(address, restLocation);
      }
    }

    const deliveryFee = 25.00; // Flat reasonable delivery fee
    const taxAmount = isHomemade ? 0.00 : parseFloat((subtotal * 0.05).toFixed(2)); // 0% GST for homemade, 5% for restaurants

    // Coupon discount logic
    let discount = 0;
    if (couponCode) {
      const coupon = await db.coupon.findUnique({ where: { code: couponCode } });
      if (coupon && coupon.isActive && new Date(coupon.expiresAt) > new Date() && subtotal >= coupon.minOrderVal) {
        if (coupon.discountType === 'PERCENTAGE') {
          discount = (subtotal * coupon.discountVal) / 100;
          if (coupon.maxDiscount && discount > coupon.maxDiscount) {
            discount = coupon.maxDiscount;
          }
        } else {
          discount = coupon.discountVal;
        }
      }
    }

    const totalAmount = subtotal;
    const netAmount = Math.max(0, subtotal + taxAmount + deliveryFee - discount);

    // Validate Wallet balance if selected
    if (paymentMethod === 'WALLET') {
      const wallet = await db.wallet.findUnique({ where: { userId: authUser.id } });
      if (!wallet || wallet.balance < netAmount) {
        return NextResponse.json({ error: 'Insufficient wallet balance' }, { status: 400 });
      }
      // Deduct wallet balance
      await db.wallet.update({
        where: { userId: authUser.id },
        data: { balance: wallet.balance - netAmount }
      });
    }

    // Deduct quantity of items
    for (const item of items) {
      const food = dbFoodItems.find((f: any) => f.id === item.foodItemId);
      if (food) {
        await db.foodItem.update({
          where: { id: food.id },
          data: { availableQty: food.availableQty - item.quantity }
        });
      }
    }

    // Create unique Order Number
    const orderNumber = `BTZ-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    const orderData: any = {
      orderNumber,
      customerId: customer.id,
      status: 'PENDING',
      totalAmount,
      taxAmount,
      deliveryFee,
      discountAmount: discount,
      netAmount,
      deliveryAddressId,
    };

    if (isHomemade) {
      orderData.homeChefId = vendorId;
    } else {
      orderData.restaurantId = vendorId;
    }

    const order = await db.order.create({
      data: {
        ...orderData,
        items: {
          create: orderItemsData,
        },
      },
    });

    // Create Payment record
    await db.payment.create({
      data: {
        orderId: order.id,
        paymentMethod: paymentMethod || 'COD',
        amount: netAmount,
        status: paymentMethod === 'WALLET' ? 'COMPLETED' : 'PENDING',
      },
    });

    // Credit Loyalty points to customer
    const pointsEarned = Math.floor(netAmount / 10);
    await db.customer.update({
      where: { id: customer.id },
      data: { loyaltyPoints: customer.loyaltyPoints + pointsEarned }
    });

    // Create notification for vendor
    const vendorProfile = isHomemade 
      ? await db.homeChef.findUnique({ where: { id: vendorId } })
      : await db.restaurant.findUnique({ where: { id: vendorId } });

    if (vendorProfile) {
      await db.notification.create({
        data: {
          userId: vendorProfile.userId,
          title: 'New Order Received',
          message: `You have received a new order ${orderNumber} for Rs. ${netAmount}.`,
        }
      });
    }

    // Log action
    await db.auditLog.create({
      data: {
        userId: authUser.id,
        action: `Placed order ${orderNumber} using ${paymentMethod || 'COD'}.`,
      }
    });

    return NextResponse.json({ success: true, orderId: order.id, orderNumber });
  } catch (e: any) {
    console.error('Order placement API error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}

// Update order status (accept, reject, prepare, deliver)
export async function PUT(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { orderId, status, deliveryPartnerId } = await req.json();
    if (!orderId || !status) {
      return NextResponse.json({ error: 'Missing orderId or status' }, { status: 400 });
    }

    const order = await db.order.findUnique({
      where: { id: orderId },
      include: { customer: { include: { user: true } } }
    });
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    const data: any = { status };

    if (deliveryPartnerId) {
      data.deliveryPartnerId = deliveryPartnerId;
    }

    const updatedOrder = await db.order.update({
      where: { id: orderId },
      data,
    });

    // If order is delivered, capture payouts and earnings
    if (status === 'DELIVERED') {
      // Create payment completed if not already
      await db.payment.update({
        where: { orderId },
        data: { status: 'COMPLETED' }
      });

      // Calculate Vendor share and admin commission (10% commission for homemade, 15% for restaurants)
      const commissionRate = order.homeChefId ? 0.10 : 0.15;
      const commission = order.totalAmount * commissionRate;
      const netPay = order.totalAmount - commission;

      if (order.homeChefId) {
        await db.earning.create({
          data: {
            homeChefId: order.homeChefId,
            amount: order.totalAmount,
            commission,
            netPay,
            payoutStatus: 'PENDING',
          }
        });
        // Credit Chef's wallet
        const chef = await db.homeChef.findUnique({ where: { id: order.homeChefId } });
        if (chef) {
          const w = await db.wallet.findUnique({ where: { userId: chef.userId } });
          if (w) {
            await db.wallet.update({
              where: { userId: chef.userId },
              data: { balance: w.balance + netPay }
            });
          }
        }
      } else if (order.restaurantId) {
        await db.earning.create({
          data: {
            restaurantId: order.restaurantId,
            amount: order.totalAmount,
            commission,
            netPay,
            payoutStatus: 'PENDING',
          }
        });
        // Credit Restaurant owner wallet
        const rest = await db.restaurant.findUnique({ where: { id: order.restaurantId } });
        if (rest) {
          const w = await db.wallet.findUnique({ where: { userId: rest.userId } });
          if (w) {
            await db.wallet.update({
              where: { userId: rest.userId },
              data: { balance: w.balance + netPay }
            });
          }
        }
      }

      // Pay delivery partner (Rs. 25 base + delivery fee)
      if (order.deliveryPartnerId) {
        const partnerEarn = 25 + order.deliveryFee;
        const partner = await db.deliveryPartner.findUnique({ where: { id: order.deliveryPartnerId } });
        if (partner) {
          const w = await db.wallet.findUnique({ where: { userId: partner.userId } });
          if (w) {
            await db.wallet.update({
              where: { userId: partner.userId },
              data: { balance: w.balance + partnerEarn }
            });
          }
        }
      }
    }

    // Send notifications to customer
    await db.notification.create({
      data: {
        userId: order.customer.userId,
        title: `Order Status Updated`,
        message: `Your order ${order.orderNumber} is now ${status}.`,
      }
    });

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (e: any) {
    console.error('Order status update error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}
