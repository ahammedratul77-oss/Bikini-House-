import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  Minus,
  Plus,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { FLAT_SHIPPING_FEE, FREE_SHIPPING_THRESHOLD } from '../data/products';
import type { CartItem, OrderRecord, Product, SiteConfig } from '../types';

interface BagDrawerProps {
  open: boolean;
  initialStep?: 'bag' | 'checkout';
  items: CartItem[];
  products: Product[];
  siteConfig?: SiteConfig;
  onClose: () => void;
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onQuickAdd: (product: Product, size: string) => void;
  onCompleteOrder: (order: OrderRecord) => void;
  recentOrder: OrderRecord | null;
}

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

const PROMO_CODES: Record<string, { percent: number; minSubtotal: number; label: string }> = {
  VIP10: { percent: 10, minSubtotal: 0, label: '10% off your order' },
  MIDNIGHT15: { percent: 15, minSubtotal: 150, label: '15% off orders $150+' },
  HOUSE20: { percent: 20, minSubtotal: 250, label: '20% off orders $250+' },
};

export function BagDrawer({
  open,
  initialStep = 'bag',
  items,
  products,
  siteConfig,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onQuickAdd,
  onCompleteOrder,
  recentOrder,
}: BagDrawerProps) {
  const [step, setStep] = useState<DrawerStep>(initialStep);
  const [paymentMethod, setPaymentMethod] = useState<OrderRecord['paymentMethod']>('COD');
  const [paymentRef, setPaymentRef] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string>('');
  const [promoMessage, setPromoMessage] = useState<string>('');
  const [promoError, setPromoError] = useState<string>('');
  const [copiedOrder, setCopiedOrder] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [formError, setFormError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (open) {
      setStep(initialStep);
      setCopiedOrder(false);
    }
  }, [open, initialStep]);

  const enriched = useMemo(
    () =>
      items
        .map((item) => {
          const product = products.find((p) => p.id === item.productId);
          return product ? { ...item, product } : null;
        })
        .filter((entry): entry is CartItem & { product: Product } => entry !== null),
    [items, products]
  );

  const upsellProducts = useMemo(() => {
    const inBag = new Set(items.map((i) => i.productId));
    return products
      .filter((p) => !inBag.has(p.id))
      .sort((a, b) => a.price - b.price)
      .slice(0, 2);
  }, [items, products]);

  if (!open) return null;

  const subtotal = enriched.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  const promoRule = appliedPromo ? PROMO_CODES[appliedPromo] : undefined;
  const discount =
    promoRule && subtotal >= promoRule.minSubtotal
      ? Math.round((subtotal * promoRule.percent) / 100)
      : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);
  const shipping =
    enriched.length === 0 ? 0 : discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const total = discountedSubtotal + shipping;

  const contactEmail = siteConfig?.contactEmail || 'ahammedratul77@gmail.com';

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    setPromoError('');
    setPromoMessage('');
    if (!code) {
      setPromoError('Enter a promo code (e.g. VIP10).');
      return;
    }
    const rule = PROMO_CODES[code];
    if (!rule) {
      setAppliedPromo('');
      setPromoError('Invalid code. Try VIP10, MIDNIGHT15, or HOUSE20.');
      return;
    }
    if (subtotal < rule.minSubtotal) {
      setAppliedPromo('');
      setPromoError(`${code} requires a subtotal of $${rule.minSubtotal}+.`);
      return;
    }
    setAppliedPromo(code);
    setPromoMessage(`${code} applied — ${rule.label}`);
  };

  const handleRemovePromo = () => {
    setAppliedPromo('');
    setPromoInput('');
    setPromoMessage('');
    setPromoError('');
  };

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
      discount: discount > 0 ? discount : undefined,
      promoCode: discount > 0 ? appliedPromo : undefined,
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
    setAppliedPromo('');
    setPromoInput('');
    setPromoMessage('');
    setPromoError('');
    setStep('confirmed');
  };

  const activeOrder = placedOrder ?? recentOrder;

  const formatOrderText = (order: OrderRecord) => {
    const lines = [
      `BIKINI HOUSE Order #${order.orderNumber} (${order.createdAt})`,
      `Customer: ${order.customer.fullName} | ${order.customer.phone}`,
      order.customer.email ? `Email: ${order.customer.email}` : '',
      `Address: ${order.customer.address}, ${order.customer.city} ${order.customer.postalCode}`,
      `Payment: ${order.paymentMethod}${order.paymentRef ? ` (Ref: ${order.paymentRef})` : ''}`,
      '',
      'Items:',
      ...order.items.map(
        (it) => `- ${it.quantity}x ${it.name} (${it.size}, ${it.color}) — $${it.price * it.quantity}`
      ),
      '',
      `Subtotal: $${order.subtotal}`,
      order.discount ? `Discount (${order.promoCode}): -$${order.discount}` : '',
      `Shipping: ${order.shipping === 0 ? 'Complimentary' : `$${order.shipping}`}`,
      `Total: $${order.total}`,
    ];
    return lines.filter(Boolean).join('\n');
  };

  const handleCopyOrder = () => {
    if (!activeOrder) return;
    void navigator.clipboard?.writeText(formatOrderText(activeOrder));
    setCopiedOrder(true);
    window.setTimeout(() => setCopiedOrder(false), 2200);
  };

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
                <>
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

                {upsellProducts.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-white/12">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#D4B276] mb-3">
                      Complete the Look
                    </p>
                    <div className="space-y-3">
                      {upsellProducts.map((up) => (
                        <div
                          key={up.id}
                          className="flex items-center gap-3 p-2.5 bg-[#171013] border border-white/10"
                        >
                          <img
                            src={up.image}
                            alt={up.name}
                            referrerPolicy="no-referrer"
                            className="w-12 h-16 object-cover object-top shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-medium text-[#F5EFE8] truncate">
                              {up.name}
                            </p>
                            <p className="text-[11px] text-[#A69C93] tabular-nums">
                              {up.color} · ${up.price}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onQuickAdd(up, up.sizes[1] ?? up.sizes[0])}
                            className="h-8 px-3 bg-[#A8162C] hover:bg-[#D6203C] text-[11px] font-medium uppercase tracking-[0.08em] text-[#F5EFE8] shrink-0 cursor-pointer transition-colors"
                          >
                            + Add
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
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
                {activeOrder.discount && activeOrder.discount > 0 && (
                  <div className="flex justify-between text-[#D4B276]">
                    <span>Discount ({activeOrder.promoCode})</span>
                    <span className="tabular-nums">−${activeOrder.discount}</span>
                  </div>
                )}
                <div className="flex justify-between font-medium text-[15px] pt-2 border-t border-white/12">
                  <span>Total</span>
                  <span className="tabular-nums">${activeOrder.total}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleCopyOrder}
                  className="h-10 px-3 bg-[#181013] hover:border-[#D4B276] border border-white/15 text-[12px] text-[#F5EFE8] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  {copiedOrder ? <Check className="w-3.5 h-3.5 text-[#D4B276]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedOrder ? 'Copied Details' : 'Copy Order'}
                </button>
                <a
                  href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                    `Order #${activeOrder.orderNumber} — ${activeOrder.customer.fullName}`
                  )}&body=${encodeURIComponent(formatOrderText(activeOrder))}`}
                  className="h-10 px-3 bg-[#A8162C]/25 hover:bg-[#A8162C] border border-[#A8162C]/60 text-[12px] text-[#F5EFE8] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#D4B276]" />
                  Email to Concierge
                </a>
              </div>
            </div>
          )}
        </div>

        {(step === 'bag' && enriched.length > 0) && (
          <div className="px-6 py-5 border-t border-white/12 bg-[#0D0B0B] shrink-0 space-y-3">
            {/* Promo code input */}
            <div className="space-y-1.5">
              {appliedPromo ? (
                <div className="flex items-center justify-between px-3 py-2 bg-[#1A1013] border border-[#D4B276]/45 text-[12px]">
                  <span className="inline-flex items-center gap-1.5 text-[#D4B276]">
                    <Tag className="w-3.5 h-3.5" />
                    {promoMessage || `${appliedPromo} applied`}
                  </span>
                  <button
                    type="button"
                    onClick={handleRemovePromo}
                    className="text-[11px] text-[#A69C93] hover:text-[#FF4260] cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (try VIP10)"
                    aria-label="Promo code"
                    className="flex-1 h-9 px-3 bg-[#181013] border border-white/15 text-[12px] text-[#F5EFE8] uppercase placeholder:normal-case placeholder:text-[#A69C93]/70 focus:border-[#D4B276]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="h-9 px-4 border border-[#D4B276]/55 hover:bg-[#D4B276] hover:text-[#0A0909] text-[#D4B276] text-[11px] font-medium uppercase tracking-[0.08em] transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              )}
              {promoError && <p className="text-[11px] text-[#FF4260]">{promoError}</p>}
            </div>

            <div className="space-y-1.5 text-[13px]">
              <div className="flex justify-between text-[#A69C93]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#F5EFE8]">${subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#D4B276]">
                  <span>Discount ({appliedPromo})</span>
                  <span className="tabular-nums">−${discount}</span>
                </div>
              )}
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
              className="crimson-glow-btn w-full h-12 bg-[#A8162C] hover:bg-[#D6203C] text-[#F5EFE8] text-[13px] font-medium tracking-[0.08em] uppercase transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}

        {step === 'checkout' && (
          <div className="px-6 py-5 border-t border-white/12 bg-[#0D0B0B] shrink-0 space-y-2.5">
            {discount > 0 && (
              <div className="flex justify-between text-[12px] text-[#D4B276]">
                <span>Promo Savings ({appliedPromo})</span>
                <span className="tabular-nums">−${discount}</span>
              </div>
            )}
            <div className="flex justify-between text-[15px] font-medium">
              <span>Order Total ({paymentMethod})</span>
              <span className="tabular-nums">${total}</span>
            </div>
            <button
              type="submit"
              form="checkout-form"
              className="crimson-glow-btn w-full h-12 bg-[#A8162C] hover:bg-[#D6203C] text-[#F5EFE8] text-[13px] font-medium tracking-[0.08em] uppercase transition-colors cursor-pointer"
            >
              Place Order — ${total}
            </button>
            <p className="text-[11px] text-center text-[#A69C93]">
              Discreet matte parcel · Private &ldquo;BH Atelier&rdquo; billing
            </p>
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
