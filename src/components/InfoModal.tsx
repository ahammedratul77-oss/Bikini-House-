import { useState } from 'react';
import { Check, Copy, CreditCard, Mail, ShieldCheck, X } from 'lucide-react';
import type { SiteConfig } from '../types';

export type InfoModalTopic =
  | 'size-guide'
  | 'shipping'
  | 'care'
  | 'payment'
  | 'contact'
  | 'terms-18'
  | null;

interface InfoModalProps {
  topic: InfoModalTopic;
  siteConfig?: SiteConfig;
  onClose: () => void;
}

export function InfoModal({ topic, siteConfig, onClose }: InfoModalProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderMsg, setSenderMsg] = useState('');
  const [sentNote, setSentNote] = useState(false);

  if (!topic) return null;

  const contactEmail = siteConfig?.contactEmail || 'ahammedratul77@gmail.com';
  const contactHours = siteConfig?.contactHours || 'Mon–Sun · 10:00 AM – 10:00 PM';
  const bkashNumber = siteConfig?.bkashNumber?.trim();
  const nagadNumber = siteConfig?.nagadNumber?.trim();
  const rocketNumber = siteConfig?.rocketNumber?.trim();

  const handleCopyEmail = () => {
    void navigator.clipboard?.writeText(contactEmail);
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleSendInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderMsg.trim()) return;
    try {
      const existing = JSON.parse(localStorage.getItem('sexhouse_inquiries_v1') || '[]');
      existing.unshift({
        id: `inq-${Date.now()}`,
        name: senderName.trim() || 'Guest',
        email: senderEmail.trim(),
        message: senderMsg.trim(),
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('sexhouse_inquiries_v1', JSON.stringify(existing.slice(0, 50)));
    } catch {
      // ignore storage errors
    }
    const subject = encodeURIComponent(`BIKINI HOUSE Inquiry from ${senderName.trim() || 'Customer'}`);
    const body = encodeURIComponent(
      `${senderMsg.trim()}\n\nReply to: ${senderEmail.trim() || 'Not provided'}`
    );
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    setSentNote(true);
    setSenderName('');
    setSenderEmail('');
    setSenderMsg('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[640px] max-h-[85vh] overflow-y-auto bg-[#110F0F] text-[#F5EFE8] p-6 sm:p-8 border border-white/15 relative animate-fade-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center text-[#A69C93] hover:text-[#F5EFE8] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {topic === 'size-guide' && (
          <div>
            <p className="text-[12px] tracking-[0.12em] uppercase text-[#C9A96E] mb-1">
              Fit Reference
            </p>
            <h3 className="font-display text-[28px] font-normal">Size Guide</h3>
            <p className="text-[14px] text-[#A69C93] mt-2">
              Swimwear fits true to size. If between sizes on structured underwire or bandeau silhouettes, size up for comfort.
            </p>

            <h4 className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#C9A96E] mt-6 mb-2">
              Swimwear (Inches)
            </h4>
            <div className="overflow-x-auto border-t border-white/12">
              <table className="w-full text-[13px] text-left tabular-nums">
                <thead>
                  <tr className="border-b border-white/12 text-[#A69C93]">
                    <th className="py-2.5 pr-4 font-medium">Size</th>
                    <th className="py-2.5 pr-4 font-medium">Bust</th>
                    <th className="py-2.5 pr-4 font-medium">Waist</th>
                    <th className="py-2.5 font-medium">Hip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  <tr><td className="py-2.5 pr-4 font-medium">XS</td><td className="py-2.5 pr-4">31–32</td><td className="py-2.5 pr-4">24–25</td><td className="py-2.5">34–35</td></tr>
                  <tr><td className="py-2.5 pr-4 font-medium">S</td><td className="py-2.5 pr-4">33–34</td><td className="py-2.5 pr-4">26–27</td><td className="py-2.5">36–37</td></tr>
                  <tr><td className="py-2.5 pr-4 font-medium">M</td><td className="py-2.5 pr-4">35–36</td><td className="py-2.5 pr-4">28–29</td><td className="py-2.5">38–39</td></tr>
                  <tr><td className="py-2.5 pr-4 font-medium">L</td><td className="py-2.5 pr-4">37–39</td><td className="py-2.5 pr-4">30–32</td><td className="py-2.5">40–42</td></tr>
                  <tr><td className="py-2.5 pr-4 font-medium">XL</td><td className="py-2.5 pr-4">40–42</td><td className="py-2.5 pr-4">33–35</td><td className="py-2.5">43–45</td></tr>
                </tbody>
              </table>
            </div>

            <h4 className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#C9A96E] mt-6 mb-2">
              Intimates &amp; Bras
            </h4>
            <p className="text-[13px] text-[#A69C93] leading-[1.6]">
              Available in <span className="tabular-nums text-[#F5EFE8]">32B, 34B, 34C, 36C, 36D, 38D</span>. Measure snugly under the bust for band size and at the fullest point of the bust for cup depth.
            </p>
          </div>
        )}

        {topic === 'shipping' && (
          <div className="space-y-4">
            <p className="text-[12px] tracking-[0.12em] uppercase text-[#C9A96E]">Client Care</p>
            <h3 className="font-display text-[28px] font-normal">Shipping &amp; Returns</h3>
            <p className="text-[14px] text-[#A69C93] leading-[1.65]">
              All orders ship in discreet, unbranded matte obsidian packaging. Express delivery is complimentary on orders over $180; standard flat-rate shipping is $12.
            </p>
            <p className="text-[14px] text-[#A69C93] leading-[1.65]">
              Cash on Delivery (COD), bKash, Nagad, Rocket, and Visa/Mastercard options are available at checkout. Unworn garments with tags and protective hygiene liners intact qualify for exchange or store refund within 21 days.
            </p>
            <p className="text-[13px] text-[#C9A96E] pt-2 border-t border-white/12">
              Need help with an order? Email{' '}
              <a href={`mailto:${contactEmail}`} className="underline underline-offset-4 hover:text-[#F5EFE8]">
                {contactEmail}
              </a>
            </p>
          </div>
        )}

        {topic === 'care' && (
          <div className="space-y-4">
            <p className="text-[12px] tracking-[0.12em] uppercase text-[#C9A96E]">Garment Longevity</p>
            <h3 className="font-display text-[28px] font-normal">Care Instructions</h3>
            <p className="text-[14px] text-[#A69C93] leading-[1.65]">
              Rinse swimwear in cool fresh water immediately after swimming in saltwater or chlorinated pools. Hand wash gently with mild soap and dry flat in shade to protect elastane recovery and metallic lurex luster.
            </p>
            <p className="text-[14px] text-[#A69C93] leading-[1.65]">
              For sheer tulle and cotton intimates, place in a fine mesh bag on a delicate cold wash or hand wash, avoiding bleach and tumble drying.
            </p>
          </div>
        )}

        {topic === 'payment' && (
          <div className="space-y-5">
            <div>
              <p className="text-[12px] tracking-[0.12em] uppercase text-[#C9A96E] mb-1">
                Discreet Billing &amp; Checkout
              </p>
              <h3 className="font-display text-[28px] font-normal">Payment Methods</h3>
              <p className="text-[14px] text-[#A69C93] mt-2 leading-[1.65]">
                Every order is billed discreetly under <span className="text-[#F5EFE8]">&ldquo;BH Atelier&rdquo;</span> with no explicit product names shown on courier slips or receipts.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="p-4 bg-[#171113] border border-white/12">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[14px] font-medium text-[#F5EFE8]">Cash on Delivery (COD)</p>
                  <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#D4B276]">Available</span>
                </div>
                <p className="text-[12px] text-[#A69C93] mt-1">
                  Pay in cash when your unmarked matte parcel arrives at your door.
                </p>
              </div>

              <div className="p-4 bg-[#171113] border border-white/12 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[14px] font-medium text-[#F5EFE8]">Mobile Banking (bKash · Nagad · Rocket)</p>
                  <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#FF4260]">Instant</span>
                </div>
                <p className="text-[12px] text-[#A69C93]">
                  Select bKash, Nagad, or Rocket during checkout and enter your Transaction ID (TrxID) for quick verification.
                </p>
                {(bkashNumber || nagadNumber || rocketNumber) ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[12px] font-mono">
                    {bkashNumber && (
                      <div className="p-2 bg-black/40 border border-white/10">
                        <span className="text-[#FF4260] block text-[10px]">bKash</span>
                        <span className="text-[#F5EFE8] tabular-nums">{bkashNumber}</span>
                      </div>
                    )}
                    {nagadNumber && (
                      <div className="p-2 bg-black/40 border border-white/10">
                        <span className="text-[#F59E0B] block text-[10px]">Nagad</span>
                        <span className="text-[#F5EFE8] tabular-nums">{nagadNumber}</span>
                      </div>
                    )}
                    {rocketNumber && (
                      <div className="p-2 bg-black/40 border border-white/10">
                        <span className="text-[#A855F7] block text-[10px]">Rocket</span>
                        <span className="text-[#F5EFE8] tabular-nums">{rocketNumber}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-[12px] text-[#C9A96E]">
                    Payment numbers are shared securely upon order confirmation via{' '}
                    <a href={`mailto:${contactEmail}`} className="underline underline-offset-4">
                      {contactEmail}
                    </a>{' '}
                    (or add your merchant numbers anytime in Live Builder → Footer &amp; Contact).
                  </p>
                )}
              </div>

              <div className="p-4 bg-[#171113] border border-white/12">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#C9A96E]" />
                  <p className="text-[14px] font-medium text-[#F5EFE8]">Visa / Mastercard (Debit &amp; Credit)</p>
                </div>
                <p className="text-[12px] text-[#A69C93] mt-1">
                  Submit your order with card preference selected; our concierge follows up privately to finalize payment discreetly.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[12px] text-[#A69C93] pt-2 border-t border-white/12">
              <ShieldCheck className="w-4 h-4 text-[#C9A96E] shrink-0" />
              <span>Discreet billing statement · Questions? {contactEmail}</span>
            </div>
          </div>
        )}

        {topic === 'contact' && (
          <div className="space-y-5">
            <div>
              <p className="text-[12px] tracking-[0.12em] uppercase text-[#C9A96E]">Private Concierge</p>
              <h3 className="font-display text-[28px] font-normal">Contact BIKINI HOUSE</h3>
              <p className="text-[14px] text-[#A69C93] mt-2 leading-[1.65]">
                For sizing help, custom vault orders, payment verification, or discreet delivery inquiries, reach us directly below.
              </p>
            </div>

            <div className="p-4 bg-[#171113] border border-[#C9A96E]/35 space-y-2.5 text-[14px]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-2 text-[#F5EFE8] hover:text-[#C9A96E] font-medium break-all"
                >
                  <Mail className="w-4 h-4 text-[#C9A96E] shrink-0" />
                  {contactEmail}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-1 border border-white/20 hover:border-[#C9A96E] text-[11px] uppercase tracking-[0.08em] text-[#C9A96E] cursor-pointer"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedEmail ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="text-[13px] text-[#A69C93]">
                <span className="text-[#C6BCB3]">Hours:</span> {contactHours}
              </p>
            </div>

            <form onSubmit={handleSendInquiry} className="space-y-3 pt-2 border-t border-white/12">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#C9A96E]">
                Send a Quick Message
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your name"
                  className="h-10 px-3 bg-[#181414] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#C9A96E]"
                />
                <input
                  type="email"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="Your email"
                  className="h-10 px-3 bg-[#181414] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#C9A96E]"
                />
              </div>
              <textarea
                required
                rows={3}
                value={senderMsg}
                onChange={(e) => setSenderMsg(e.target.value)}
                placeholder="Write your question about sizing, orders, or payment..."
                className="w-full p-3 bg-[#181414] border border-white/15 text-[13px] text-[#F5EFE8] focus:border-[#C9A96E]"
              />
              <button
                type="submit"
                className="h-11 px-6 bg-[#A8162C] hover:bg-[#D6203C] text-white text-[12px] font-medium uppercase tracking-[0.1em] transition-colors cursor-pointer"
              >
                Email Concierge
              </button>
              {sentNote && (
                <p className="text-[12px] text-[#D4B276]">
                  Message prepared in your email app for {contactEmail}.
                </p>
              )}
            </form>
          </div>
        )}

        {topic === 'terms-18' && (
          <div className="space-y-4">
            <p className="text-[12px] tracking-[0.12em] uppercase text-[#C9A96E]">Adults Only · 18+</p>
            <h3 className="font-display text-[28px] font-normal">18+ Access &amp; Discreet Privacy</h3>
            <p className="text-[14px] text-[#A69C93] leading-[1.65]">
              BIKINI HOUSE is an adults-only luxury swimwear, dark couture, and sheer intimates boutique strictly for visitors aged 18 and older.
            </p>
            <p className="text-[14px] text-[#A69C93] leading-[1.65]">
              Every shipment arrives inside an unbranded matte obsidian parcel with no external product descriptions. Bank and courier statements appear discreetly under &ldquo;BH Atelier&rdquo;.
            </p>
            <p className="text-[14px] text-[#A69C93] leading-[1.65]">
              Your age confirmation, saved edit, and shopping bag are stored locally on your device only. For privacy requests, contact{' '}
              <a href={`mailto:${contactEmail}`} className="text-[#C9A96E] underline underline-offset-4">
                {contactEmail}
              </a>
              .
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
