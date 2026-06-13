import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { createRazorpayOrder, verifyRazorpaySignature } from '@/lib/integrations';
import { db } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { action, amount, orderId, paymentId, signature } = body;

    // 1. Create order
    if (action === 'create') {
      if (!amount) return NextResponse.json({ error: 'Amount is required' }, { status: 400 });
      const order = await createRazorpayOrder(parseFloat(amount.toString()));
      return NextResponse.json({ success: true, order });
    }

    // 2. Verify payment signature
    if (action === 'verify') {
      if (!paymentId || !orderId || !signature) {
        return NextResponse.json({ error: 'Missing signature check parameters' }, { status: 400 });
      }

      const isValid = verifyRazorpaySignature(paymentId, orderId, signature);
      if (!isValid) {
        return NextResponse.json({ error: 'Cryptographic signature verification failed' }, { status: 400 });
      }

      // Find local order record and mark payment as completed
      const localOrder = await db.order.findUnique({
        where: { orderNumber: body.localOrderNumber },
      });

      if (localOrder) {
        await db.payment.update({
          where: { orderId: localOrder.id },
          data: {
            transactionId: paymentId,
            status: 'COMPLETED',
          },
        });
      }

      return NextResponse.json({ success: true, verified: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (e: any) {
    console.error('Razorpay API Error', e);
    return NextResponse.json({ error: e.message || 'Internal Server Error' }, { status: 500 });
  }
}
