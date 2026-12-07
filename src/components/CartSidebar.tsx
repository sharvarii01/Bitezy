'use client';

import React, { useState } from 'react';
import {
  ShoppingBag,
  MapPin,
  CreditCard,
  ArrowLeft,
  ArrowRight,
  Trash2,
  Plus,
  Minus,
  Home,
  Briefcase,
  Check,
  CheckCircle2,
  Truck,
  Smartphone,
  Banknote,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '@/context/CartContext';
import { Address } from '@/types';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

const SAVED_ADDRESSES: Address[] = [
  {
    label: 'Home',
    line1: '123 Koregaon Park',
    line2: 'Near Ruby Hall Clinic',
    city: 'Pune',
    pincode: '411001',
    isDefault: true,
  },
  {
    label: 'Work',
    line1: '456 Hinjewadi Phase 1',
    line2: 'Tower B, InfoPark',
    city: 'Pune',
    pincode: '411057',
  },
  {
    label: 'Other',
    line1: '789 Baner Road',
    city: 'Pune',
    pincode: '411045',
  },
];

interface CartSidebarProps {
  onClose: () => void;
}

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=200&h=200&fit=crop';

export default function CartSidebar({ onClose }: CartSidebarProps) {
  const {
    items,
    removeItem,
    updateQty,
    total,
    deliveryFee,
    gst,
    grandTotal,
    setDeliveryAddress,
  } = useCart();

  const [step, setStep] = useState<'cart' | 'address' | 'payment'>('cart');
  const [selectedAddress, setSelectedAddress] = useState<Address>(
    SAVED_ADDRESSES.find(a => a.isDefault) || SAVED_ADDRESSES[0]
  );
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddr, setNewAddr] = useState<Partial<Address>>({});
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');
  const [orderPlaced, setOrderPlaced] = useState(false);

  const handleAddressConfirm = () => {
    setDeliveryAddress(selectedAddress);
    setStep('payment');
  };

  const handlePlaceOrder = () => {
    setOrderPlaced(true);
    toast.success('Order placed successfully! Your food is being prepared.');
    setTimeout(() => {
      onClose();
    }, 3000);
  };

  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const stepOrder = ['cart', 'address', 'payment'] as const;
  const currentStepIdx = stepOrder.indexOf(step);

  return (
    <Sheet open={true} onOpenChange={open => !open && onClose()}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 border-l border-[#E5E7EB] bg-white p-0 text-[#111827] sm:max-w-[440px]"
      >
        {/* Header */}
        <SheetHeader className="border-b border-[#E5E7EB] px-6 py-4 pr-12">
          <div className="flex items-center gap-3">
            {step !== 'cart' && !orderPlaced && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setStep(step === 'payment' ? 'address' : 'cart')}
                aria-label="Go back"
                className="text-[#64748B] hover:text-[#111827]"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            <div>
              <SheetTitle className="flex items-center gap-2 text-base font-bold text-[#111827]">
                {step === 'cart' && (
                  <>
                    <ShoppingBag className="h-4 w-4 text-[#EA580C]" />
                    Your Cart
                  </>
                )}
                {step === 'address' && (
                  <>
                    <MapPin className="h-4 w-4 text-[#EA580C]" />
                    Delivery Address
                  </>
                )}
                {step === 'payment' && (
                  <>
                    <CreditCard className="h-4 w-4 text-[#EA580C]" />
                    Payment
                  </>
                )}
              </SheetTitle>
              <SheetDescription className="text-xs text-[#64748B]">
                {step === 'cart'
                  ? `${totalItems} ${totalItems === 1 ? 'item' : 'items'} in cart`
                  : step === 'address'
                  ? 'Select or add a delivery address'
                  : 'Review summary and complete payment'}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {/* Progress Steps */}
        {!orderPlaced && (
          <div className="flex items-center gap-2 border-b border-[#E5E7EB] bg-[#F8FAFC] px-6 py-3">
            {stepOrder.map((s, i) => {
              const isCompleted = currentStepIdx > i;
              const isCurrent = step === s;
              return (
                <React.Fragment key={s}>
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        'flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold transition-colors',
                        isCurrent
                          ? 'bg-[#111827] text-white'
                          : isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'border border-[#E5E7EB] bg-white text-[#64748B]'
                      )}
                    >
                      {isCompleted ? <Check className="h-3.5 w-3.5" /> : i + 1}
                    </div>
                    <span
                      className={cn(
                        'text-xs font-medium capitalize',
                        isCurrent ? 'text-[#111827]' : 'text-[#64748B]'
                      )}
                    >
                      {s}
                    </span>
                  </div>
                  {i < 2 && <div className="h-px flex-1 bg-[#E5E7EB]" />}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* Body */}
        <ScrollArea className="flex-1 px-6 py-5">
          {/* ── CART STEP ── */}
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8FAFC] text-[#64748B]">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-semibold text-[#111827]">Your cart is empty</h3>
                  <p className="mt-1 max-w-xs text-sm text-[#64748B]">
                    Browse dishes from restaurants and home chefs to start your order.
                  </p>
                  <Button
                    onClick={onClose}
                    className="mt-5 bg-[#111827] text-white hover:bg-[#1f2937]"
                  >
                    Browse Menu
                  </Button>
                </div>
              ) : (
                <div className="divide-y divide-[#E5E7EB]">
                  {items.map(item => {
                    const effectivePrice = item.food.discount
                      ? Math.round(item.food.price * (1 - item.food.discount / 100))
                      : item.food.price;
                    return (
                      <div key={item.food.id} className="flex gap-3.5 py-4 first:pt-0">
                        <img
                          src={item.food.image}
                          alt={item.food.name}
                          className="h-16 w-16 shrink-0 rounded-lg border border-[#E5E7EB] object-cover"
                          onError={e => {
                            (e.target as HTMLImageElement).src = FALLBACK_IMG;
                          }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate text-sm font-semibold text-[#111827]">
                              {item.food.name}
                            </p>
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              onClick={() => removeItem(item.food.id)}
                              aria-label={`Remove ${item.food.name}`}
                              className="text-[#64748B] hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                          <p className="mt-0.5 text-xs text-[#64748B]">{item.food.vendorName}</p>
                          <div className="mt-2.5 flex items-center justify-between">
                            <span className="text-sm font-bold text-[#111827]">
                              ₹{effectivePrice * item.quantity}
                            </span>
                            <div className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-0.5">
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                onClick={() => updateQty(item.food.id, item.quantity - 1)}
                                aria-label="Decrease quantity"
                                className="h-6 w-6 rounded-md text-[#111827] hover:bg-white"
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="min-w-[24px] text-center text-xs font-semibold text-[#111827]">
                                {item.quantity}
                              </span>
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                onClick={() => updateQty(item.food.id, item.quantity + 1)}
                                aria-label="Increase quantity"
                                className="h-6 w-6 rounded-md text-[#111827] hover:bg-white"
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* ── ADDRESS STEP ── */}
          {step === 'address' && (
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Saved Addresses
              </p>
              <RadioGroup
                value={selectedAddress.label}
                onValueChange={val => {
                  const found = SAVED_ADDRESSES.find(a => a.label === val);
                  if (found) setSelectedAddress(found);
                }}
                className="space-y-2.5"
              >
                {SAVED_ADDRESSES.map(addr => {
                  const isSelected = selectedAddress?.label === addr.label;
                  const AddrIcon =
                    addr.label === 'Home' ? Home : addr.label === 'Work' ? Briefcase : MapPin;
                  return (
                    <label
                      key={addr.label}
                      className={cn(
                        'flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors',
                        isSelected
                          ? 'border-[#111827] bg-[#F8FAFC]'
                          : 'border-[#E5E7EB] bg-white hover:bg-[#F8FAFC]'
                      )}
                    >
                      <RadioGroupItem value={addr.label} className="mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <AddrIcon className="h-4 w-4 text-[#64748B]" />
                          <span className="text-sm font-semibold text-[#111827]">{addr.label}</span>
                          {addr.isDefault && (
                            <Badge className="border border-emerald-200 bg-emerald-50 text-[10px] font-medium text-emerald-700 hover:bg-emerald-50">
                              Default
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                          {addr.line1}
                          {addr.line2 && `, ${addr.line2}`}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {addr.city} – {addr.pincode}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </RadioGroup>

              <Button
                type="button"
                variant="outline"
                onClick={() => setShowNewAddress(!showNewAddress)}
                className="w-full border-dashed border-[#E5E7EB] text-[#111827] hover:bg-[#F8FAFC]"
              >
                <Plus className="mr-1.5 h-4 w-4" />
                Add New Address
              </Button>

              {showNewAddress && (
                <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-[#111827]">Label</Label>
                    <Input
                      placeholder="Home, Work, Studio..."
                      className="h-9 border-[#E5E7EB] bg-white"
                      onChange={e => setNewAddr(p => ({ ...p, label: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-[#111827]">Address Line 1</Label>
                    <Input
                      placeholder="Street, building, landmark"
                      className="h-9 border-[#E5E7EB] bg-white"
                      onChange={e => setNewAddr(p => ({ ...p, line1: e.target.value }))}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <Label className="text-xs text-[#111827]">City</Label>
                      <Input
                        placeholder="Pune"
                        className="h-9 border-[#E5E7EB] bg-white"
                        onChange={e => setNewAddr(p => ({ ...p, city: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-[#111827]">Pincode</Label>
                      <Input
                        placeholder="411001"
                        className="h-9 border-[#E5E7EB] bg-white"
                        onChange={e => setNewAddr(p => ({ ...p, pincode: e.target.value }))}
                      />
                    </div>
                  </div>
                  <Button
                    type="button"
                    className="w-full bg-[#111827] text-white hover:bg-[#1f2937]"
                    onClick={() => {
                      if (newAddr.label && newAddr.line1 && newAddr.city && newAddr.pincode) {
                        setSelectedAddress(newAddr as Address);
                        setShowNewAddress(false);
                        toast.success('New delivery address selected');
                      } else {
                        toast.error('Please fill in all address fields');
                      }
                    }}
                  >
                    Save & Use This Address
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* ── PAYMENT STEP ── */}
          {step === 'payment' && !orderPlaced && (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />
                  Delivering to
                </div>
                <p className="text-sm font-semibold text-[#111827]">{selectedAddress?.label}</p>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  {selectedAddress?.line1}, {selectedAddress?.city} – {selectedAddress?.pincode}
                </p>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Order Summary
                </p>
                <div className="space-y-2">
                  {items.map(item => {
                    const ep = item.food.discount
                      ? Math.round(item.food.price * (1 - item.food.discount / 100))
                      : item.food.price;
                    return (
                      <div
                        key={item.food.id}
                        className="flex items-center justify-between text-xs text-[#64748B]"
                      >
                        <span className="truncate pr-2 text-[#111827]">
                          {item.food.name} × {item.quantity}
                        </span>
                        <span className="font-medium text-[#111827]">₹{ep * item.quantity}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Payment Method
                </p>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={v => setPaymentMethod(v as 'upi' | 'card' | 'cod')}
                  className="space-y-2"
                >
                  {[
                    { id: 'upi', label: 'UPI / QR Code', icon: Smartphone },
                    { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
                    { id: 'cod', label: 'Cash on Delivery', icon: Banknote },
                  ].map(method => {
                    const MIcon = method.icon;
                    const active = paymentMethod === method.id;
                    return (
                      <label
                        key={method.id}
                        className={cn(
                          'flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors',
                          active
                            ? 'border-[#111827] bg-[#F8FAFC]'
                            : 'border-[#E5E7EB] bg-white hover:bg-[#F8FAFC]'
                        )}
                      >
                        <RadioGroupItem value={method.id} />
                        <MIcon className="h-4 w-4 text-[#64748B]" />
                        <span className="text-sm font-medium text-[#111827]">{method.label}</span>
                      </label>
                    );
                  })}
                </RadioGroup>
              </div>
            </div>
          )}

          {/* ── ORDER PLACED SUCCESS ── */}
          {orderPlaced && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="text-xl font-bold text-[#111827]">Order Placed!</h2>
              <p className="mt-2 max-w-xs text-sm text-[#64748B]">
                Your food is being prepared and will arrive in 30–45 minutes.
              </p>
              <div className="mt-6 inline-flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                <Truck className="h-4 w-4" />
                Estimated delivery: 35 min
              </div>
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        {!orderPlaced && items.length > 0 && (
          <div className="border-t border-[#E5E7EB] bg-white px-6 py-4">
            <div className="mb-4 space-y-1.5 text-xs">
              <div className="flex justify-between text-[#64748B]">
                <span>Subtotal</span>
                <span className="font-medium text-[#111827]">₹{Math.round(total)}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Delivery Fee</span>
                <span className="font-medium text-[#111827]">₹{deliveryFee}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>GST (5%)</span>
                <span className="font-medium text-[#111827]">₹{gst}</span>
              </div>
              <Separator className="my-2 bg-[#E5E7EB]" />
              <div className="flex justify-between text-base font-bold text-[#111827]">
                <span>Grand Total</span>
                <span className="text-[#EA580C]">₹{Math.round(grandTotal)}</span>
              </div>
            </div>

            {step === 'cart' && (
              <Button
                id="proceed-to-address"
                onClick={() => setStep('address')}
                className="h-11 w-full bg-[#111827] text-sm font-semibold text-white hover:bg-[#1f2937]"
              >
                Select Delivery Address
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}

            {step === 'address' && (
              <Button
                id="confirm-address"
                onClick={handleAddressConfirm}
                className="h-11 w-full bg-[#111827] text-sm font-semibold text-white hover:bg-[#1f2937]"
              >
                Confirm Address & Pay
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}

            {step === 'payment' && (
              <Button
                id="place-order"
                onClick={handlePlaceOrder}
                className="h-11 w-full bg-[#EA580C] text-sm font-semibold text-white hover:bg-[#c2410c]"
              >
                Place Order – ₹{Math.round(grandTotal)}
              </Button>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
