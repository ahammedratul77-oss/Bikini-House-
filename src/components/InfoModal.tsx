import { X } from 'lucide-react';

export type InfoModalTopic = 'size-guide' | 'shipping' | 'care' | 'contact' | 'terms-18' | null;

interface InfoModalProps {
  topic: InfoModalTopic;
  onClose: () => void;
}

export function InfoModal({ topic, onClose }: InfoModalProps) {
  if (!topic) return null;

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
              Cash on Delivery (COD) is available for domestic orders. Unworn garments with tags and protective hygiene liners intact qualify for exchange or store refund within 21 days.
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

        {topic === 'contact' && (
          <div className="space-y-4">
            <p className="text-[12px] tracking-[0.12em] uppercase text-[#C9A96E]">Private Concierge</p>
            <h3 className="font-display text-[28px] font-normal">Contact BIKINI HOUSE</h3>
            <p className="text-[14px] text-[#A69C93] leading-[1.65]">
              For sizing consultations, bridal resort edits, or order assistance, reach our client concierge daily from 10:00 AM to 8:00 PM.
            </p>
            <div className="pt-3 border-t border-white/12 space-y-2 text-[14px]">
              <p><span className="text-[#A69C93]">Email:</span> concierge@bikinihouse.studio</p>
              <p><span className="text-[#A69C93]">Press &amp; Styling:</span> press@bikinihouse.studio</p>
              <p><span className="text-[#A69C93]">Hours:</span> Mon–Sun · 10:00 – 20:00</p>
            </div>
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
              Your age confirmation, saved edit, and shopping bag are stored locally on your device only.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
