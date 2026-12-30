import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { FLAT_SHIPPING_FEE, FREE_SHIPPING_THRESHOLD } from '../data/products';
import type { CartItem, OrderRecord, Product, SiteConfig } from '../types';

interface BagDrawerProps {
  open: boolean;
  items: CartItem[];
  products: Product[];
  siteConfig?: SiteConfig;
  onClose: () => void;
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onCompleteOrder: (order: OrderRecord) => void;
  recentOrder: OrderRecord | null;
}

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

export function BagDrawer({
  open,
  items,
  products,
  siteConfig,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCompleteOrder,
  recentOrder,
}: BagDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [paymentMethod, setPaymentMethod] = useState<OrderRecord['paymentMethod']>('COD');
  const [paymentRef, setPaymentRef] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [formError, setFormError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);

  if (!open) return null;

  const enriched = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is CartItem & { product: Product } => entry !== null);

  const subtotal = enriched.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shipping = enriched.length === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const total = subtotal + shipping;

  const handleClose = () => {
    if (step === 'confirmed') setStep('bag');
    onClose();
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !address.trim() || !city.trim()) {
      setFormError('Please fill in your name, phone number, street address, and city.');
      return;
    }
    setFormError('');
    const orderNumber = `BH-${Math.floor(1000 + Math.random() * 9000)}`;
    const order: OrderRecord = {
      orderNumber,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      items: enriched.map((entry) => ({
        name: entry.product.name,
        size: entry.size,
        quantity: entry.quantity,
        price: entry.product.price,
        image: entry.product.image,
        color: entry.product.color,
      })),
      subtotal,
      shipping,
      total,
      paymentMethod,
      paymentRef: paymentRef.trim() || undefined,
      customer: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
      },
    };
    setPlacedOrder(order);
    onCompleteOrder(order);
    setPaymentRef('');
    setStep('confirmed');
  };

  const activeOrder = placedOrder ?? recentOrder;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={handleClose}
    >
      <aside
        className="w-full max-w-[460px] h-full bg-[#110F0F] text-[#F5EFE8] flex flex-col border-l border-white/12 animate-fade-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-16 px-6 flex items-center justify-between border-b border-white/12 shrink-0">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to bag"
                className="p-1 text-[#A69C93] hover:text-[#F5EFE8] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-[22px] font-normal">
              {step === 'bag'
                ? 'Your Bag'
                : step === 'checkout'
                  ? 'Checkout'
                  : 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="w-9 h-9 flex items-center justify-center text-[#A69C93] hover:text-[#F5EFE8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 'bag' && enriched.length > 0 && (
          <div className="px-6 py-3 bg-[#181414] border-b border-white/10 shrink-0">
            <p className="text-[12px] text-[#A69C93] tabular-nums">
              {freeShippingRemaining > 0
                ? `Add $${freeShippingRemaining} more for complimentary express shipping`
                : 'Complimentary express shipping unlocked'}
            </p>
            <div className="mt-2 w-full h-1 bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#C9A96E] transition-all duration-300"
                style={{
                  width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 'bag' && (
            <>
              {enriched.length === 0 ? (
                <div className="py-20 text-center">
                  <p className="font-display text-2xl text-[#F5EFE8]">Your bag is empty</p>
                  <p className="text-[14px] text-[#A69C93] mt-2">
                    Explore our 2026 resort swimwear and sheer intimates to add pieces.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-6 px-6 py-3 bg-[#9E1B28] text-[#F5EFE8] text-[13px] font-medium hover:bg-[#C12B3A] transition-colors cursor-pointer"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-white/10">
                  {enriched.map(({ product, size, quantity }) => (
                    <li key={`${product.id}-${size}`} className="py-5 first:pt-0 flex gap-4">
                      <div className="w-20 h-[106px] bg-[#181414] border border-white/10 shrink-0 overflow-hidden">
                        <img
                          src={product.image}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-[14px] font-medium text-[#F5EFE8] leading-snug">
                              {product.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(product.id, size)}
                              aria-label={`Remove ${product.name}`}
                              className="text-[#A69C93] hover:text-[#E04F5F] p-0.5 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-[12px] text-[#A69C93] mt-1">
                            {product.color}
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            Size {size}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-3">
                          <div className="inline-flex items-center border border-white/15">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, size, -1)}
                              aria-label="Decrease quantity"
                              className="w-8 h-8 flex items-center justify-center hover:bg-white/10 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-[13px] tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, size, 1)}
                              aria-label="Increase quantity"
                              className="w-8 h-8 flex items-center justify-center hover:bg-white/10 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="text-[14px] font-medium text-[#F5EFE8] tabular-nums">
                            ${product.price * quantity}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              <div className="pb-2 border-b border-white/10">
                <p className="text-[12px] uppercase tracking-[0.1em] text-[#C9A96E]">
                  18+ Discreet Delivery Details
                </p>
                <p className="text-[12px] text-[#A69C93] mt-1">
                  Ships unmarked in matte black packaging. Billing appears discreetly as BH Atelier.
                </p>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#F5EFE8] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nadia Rahman"
                  className="w-full h-11 px-3 bg-[#181414] border border-white/15 text-[14px] text-[#F5EFE8] placeholder:text-[#A69C93]/60 focus:border-[#C9A96E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#F5EFE8] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 17XX-XXXXXX"
                    className="w-full h-11 px-3 bg-[#181414] border border-white/15 text-[14px] text-[#F5EFE8] placeholder:text-[#A69C93]/60 focus:border-[#C9A96E]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#F5EFE8] mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full h-11 px-3 bg-[#181414] border border-white/15 text-[14px] text-[#F5EFE8] placeholder:text-[#A69C93]/60 focus:border-[#C9A96E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#F5EFE8] mb-1.5">
                  Street Address *
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House 14, Road 7, Banani"
                  className="w-full h-11 px-3 bg-[#181414] border border-white/15 text-[14px] text-[#F5EFE8] placeholder:text-[#A69C93]/60 focus:border-[#C9A96E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#F5EFE8] mb-1.5">
                    City *
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Dhaka"
                    className="w-full h-11 px-3 bg-[#181414] border border-white/15 text-[14px] text-[#F5EFE8] placeholder:text-[#A69C93]/60 focus:border-[#C9A96E]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#F5EFE8] mb-1.5">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="1213"
                    className="w-full h-11 px-3 bg-[#181414] border border-white/15 text-[14px] text-[#F5EFE8] placeholder:text-[#A69C93]/60 focus:border-[#C9A96E]"
                  />
                </div>
              </div>

              <div className="pt-4 space-y-3">
                <p className="text-[12px] font-medium text-[#F5EFE8]">
                  Payment Method
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(
                    [
                      ['COD', 'Cash on Delivery'],
                      ['BKASH', 'bKash'],
                      ['NAGAD', 'Nagad'],
                      ['ROCKET', 'Rocket'],
                      ['CARD', 'Visa / Card'],
                    ] as const
                  ).map(([code, label]) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setPaymentMethod(code)}
                      className={`h-10 px-2.5 text-[12px] font-medium border transition-colors cursor-pointer ${
                        paymentMethod === code
                          ? 'bg-[#F5EFE8] text-[#0A0909] border-[#F5EFE8]'
                          : 'bg-[#181414] text-[#F5EFE8] border-white/15 hover:border-[#C9A96E]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {(paymentMethod === 'BKASH' ||
                  paymentMethod === 'NAGAD' ||
                  paymentMethod === 'ROCKET') && (
                  <div className="p-3 bg-[#181414] border border-[#C9A96E]/35 space-y-2">
                    <p className="text-[12px] text-[#C9A96E]">
                      {(() => {
                        const num =
                          paymentMethod === 'BKASH'
                            ? siteConfig?.bkashNumber
                            : paymentMethod === 'NAGAD'
                              ? siteConfig?.nagadNumber
                              : siteConfig?.rocketNumber;
                        const label =
                          paymentMethod === 'BKASH'
                            ? 'bKash'
                            : paymentMethod === 'NAGAD'
                              ? 'Nagad'
                              : 'Rocket';
                        return num?.trim()
                          ? `Send $${total} to ${label}: ${num.trim()}`
                          : `${label} merchant number will be sent by ${siteConfig?.contactEmail || 'ahammedratul77@gmail.com'}.`;
                      })()}
                    </p>
                    <input
                      type="text"
                      value={paymentRef}
                      onChange={(e) => setPaymentRef(e.target.value)}
                      placeholder="Transaction ID (TrxID) or sender number (optional)"
                      className="w-full h-9 px-3 bg-[#0E0B0B] border border-white/15 text-[12px] text-[#F5EFE8] focus:border-[#C9A96E]"
                    />
                  </div>
                )}

                <p className="text-[12px] text-[#A69C93]">
                  {paymentMethod === 'COD'
                    ? 'Pay in cash upon discreet delivery. Exact total shown below.'
                    : paymentMethod === 'CARD'
                      ? `Select card preference — concierge (${siteConfig?.contactEmail || 'ahammedratul77@gmail.com'}) will confirm discreetly.`
                      : 'Enter your TrxID if already paid, or confirm after receiving payment details.'}
                </p>
              </div>

              {formError && (
                <p className="text-[13px] text-[#E04F5F] font-medium pt-1">
                  {formError}
                </p>
              )}
            </form>
          )}

          {step === 'confirmed' && activeOrder && (
            <div className="py-6 space-y-6">
              <div className="flex items-start gap-3 pb-5 border-b border-white/12">
                <CheckCircle2 className="w-6 h-6 text-[#C9A96E] shrink-0 mt-0.5" />
                <div>
                  <p className="font-mono text-[12px] text-[#A69C93] tabular-nums">
                    Order #{activeOrder.orderNumber} · {activeOrder.createdAt}
                  </p>
                  <h3 className="font-display text-2xl text-[#F5EFE8] mt-1">
                    Preparing your shipment
                  </h3>
                  <p className="text-[13px] text-[#A69C93] mt-1">
                    Saved for {activeOrder.customer.fullName} (
                    {activeOrder.paymentMethod === 'COD'
                      ? 'Cash on Delivery'
                      : activeOrder.paymentMethod === 'BKASH'
                        ? 'bKash'
                        : activeOrder.paymentMethod === 'NAGAD'
                          ? 'Nagad'
                          : activeOrder.paymentMethod === 'ROCKET'
                            ? 'Rocket'
                            : 'Card'}
                    {activeOrder.paymentRef ? ` · ${activeOrder.paymentRef}` : ''}).
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-[12px] uppercase tracking-[0.08em] text-[#C9A96E]">
                  Items Ordered
                </p>
                {activeOrder.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[13px] gap-2">
                    <span className="truncate text-[#F5EFE8]">
                      {item.quantity}× {item.name} ({item.size})
                    </span>
                    <span className="tabular-nums text-[#A69C93] shrink-0">
                      ${item.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-white/12 space-y-2 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-[#A69C93]">Deliver to</span>
                  <span className="text-right text-[#F5EFE8]">
                    {activeOrder.customer.address}, {activeOrder.customer.city}
                  </span>
                </div>
                <div className="flex justify-between font-medium text-[15px] pt-2 border-t border-white/12">
                  <span>Total</span>
                  <span className="tabular-nums">${activeOrder.total}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {(step === 'bag' && enriched.length > 0) && (
          <div className="px-6 py-5 border-t border-white/12 bg-[#0D0B0B] shrink-0 space-y-3">
            <div className="space-y-1.5 text-[13px]">
              <div className="flex justify-between text-[#A69C93]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#F5EFE8]">${subtotal}</span>
              </div>
              <div className="flex justify-between text-[#A69C93]">
                <span>Express Shipping</span>
                <span className="tabular-nums text-[#F5EFE8]">{shipping === 0 ? 'Complimentary' : `$${shipping}`}</span>
              </div>
              <div className="flex justify-between text-[16px] font-medium text-[#F5EFE8] pt-2 border-t border-white/12">
                <span>Total</span>
                <span className="tabular-nums">${total}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStep('checkout')}
              className="w-full h-12 bg-[#9E1B28] hover:bg-[#C12B3A] text-[#F5EFE8] text-[13px] font-medium tracking-[0.06em] uppercase transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}

        {step === 'checkout' && (
          <div className="px-6 py-5 border-t border-white/12 bg-[#0D0B0B] shrink-0 space-y-3">
            <div className="flex justify-between text-[15px] font-medium">
              <span>Order Total ({paymentMethod})</span>
              <span className="tabular-nums">${total}</span>
            </div>
            <button
              type="submit"
              form="checkout-form"
              className="w-full h-12 bg-[#9E1B28] hover:bg-[#C12B3A] text-[#F5EFE8] text-[13px] font-medium tracking-[0.06em] uppercase transition-colors cursor-pointer"
            >
              Place Order — ${total}
            </button>
          </div>
        )}

        {step === 'confirmed' && (
          <div className="px-6 py-5 border-t border-white/12 bg-[#0D0B0B] shrink-0">
            <button
              type="button"
              onClick={handleClose}
              className="w-full h-12 bg-[#F5EFE8] hover:bg-[#C9A96E] text-[#0A0909] text-[13px] font-medium tracking-[0.06em] uppercase transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
