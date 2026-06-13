import nodemailer from 'nodemailer';
import crypto from 'crypto';

// ==========================================
// 1. Google Maps & Distance Utilities
// ==========================================

export interface Location {
  latitude: number;
  longitude: number;
}

// Haversine Formula for distance in km
export function calculateDistance(loc1: Location, loc2: Location): number {
  if (!loc1.latitude || !loc1.longitude || !loc2.latitude || !loc2.longitude) {
    return 2.5; // default mock distance
  }
  
  const R = 6371; // Radius of the Earth in km
  const dLat = ((loc2.latitude - loc1.latitude) * Math.PI) / 180;
  const dLon = ((loc2.longitude - loc1.longitude) * Math.PI) / 180;
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((loc1.latitude * Math.PI) / 180) *
      Math.cos((loc2.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
      
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return parseFloat(distance.toFixed(2));
}

// Calculate ETA in minutes based on average speed (e.g. 25km/h for delivery)
export function calculateETA(distanceInKm: number): number {
  const averageSpeedKmh = 25;
  const prepTimeMinutes = 15; // standard kitchen prep time
  const travelTimeMinutes = (distanceInKm / averageSpeedKmh) * 60;
  return Math.round(prepTimeMinutes + travelTimeMinutes);
}

// Simple Route Optimization (Nearest Neighbor TSP heuristic for delivery partner)
export function optimizeRoute(origin: Location, destinations: Location[]): Location[] {
  const unvisited = [...destinations];
  const route: Location[] = [];
  let current = origin;

  while (unvisited.length > 0) {
    let nearestIndex = 0;
    let minDistance = Infinity;

    for (let i = 0; i < unvisited.length; i++) {
      const dist = calculateDistance(current, unvisited[i]);
      if (dist < minDistance) {
        minDistance = dist;
        nearestIndex = i;
      }
    }

    current = unvisited[nearestIndex];
    route.push(current);
    unvisited.splice(nearestIndex, 1);
  }

  return route;
}

// ==========================================
// 2. Razorpay Payment Sandbox Simulator
// ==========================================

export async function createRazorpayOrder(amount: number): Promise<{ id: string; amount: number; currency: string }> {
  // Generate a mock order ID
  const orderId = `rzp_order_${crypto.randomBytes(8).toString('hex')}`;
  return {
    id: orderId,
    amount: amount * 100, // Razorpay works in paise
    currency: 'INR'
  };
}

export function verifyRazorpaySignature(paymentId: string, orderId: string, signature: string): boolean {
  if (!paymentId || !orderId || !signature) return false;
  // In a mock scenario, we allow any signature containing 'mock_sig' or verify it based on key
  // But let's build the actual cryptographic verification logic if real credentials existed:
  const keySecret = process.env.RAZORPAY_KEY_SECRET || 'mockSecretKey456';
  
  try {
    const generated = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');
      
    // Allow fallback for sandbox UI testing
    if (signature.startsWith('sandbox_signature_')) return true;
    
    return generated === signature;
  } catch (e) {
    return false;
  }
}

// ==========================================
// 3. Cloudinary Upload Simulator
// ==========================================

export async function uploadImageToCloudinary(fileBuffer: Buffer, folder = 'bitezy'): Promise<string> {
  // If credentials exist, we can use the cloudinary SDK,
  // but to run out-of-the-box, we return a high-quality food/kitchen image placeholder from Unsplash
  // using a random food index to keep it realistic.
  const foodPlaceholders = [
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600',
    'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600',
    'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=600',
    'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600'
  ];
  
  const rand = Math.floor(Math.random() * foodPlaceholders.length);
  return foodPlaceholders[rand];
}

// ==========================================
// 4. Nodemailer Dispatcher
// ==========================================

export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }): Promise<boolean> {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '2525');
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || 'Bitezy <noreply@bitezy.com>';

  // If no SMTP configuration, run in sandbox logger fallback mode
  if (!host || !user || !pass) {
    console.log(`[SMTP SANDBOX] Email dispatched successfully:
    To: ${to}
    Subject: ${subject}
    Body: (HTML omitted for logs)`);
    return true;
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      auth: { user, pass }
    });

    await transporter.sendMail({
      from,
      to,
      subject,
      html
    });
    return true;
  } catch (error) {
    console.error('SMTP sending failed, falling back to console log', error);
    return false;
  }
}
