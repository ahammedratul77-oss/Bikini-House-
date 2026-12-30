import { CreditCard, PackageCheck, RefreshCw, Truck } from 'lucide-react';
import type { InfoModalTopic } from './InfoModal';

interface TrustStripProps {
  onOpenInfo: (topic: InfoModalTopic) => void;
}

export function TrustStrip({ onOpenInfo }: TrustStripProps) {
  const items: {
    id: string;
    index: string;
    title: string;
    detail: string;
    icon: React.ReactNode;
    topic?: InfoModalTopic;
  }[] = [
    {
      id: 'packaging',
      index: '01',
      title: 'Discreet Matte Packaging',
      detail: 'Unmarked obsidian parcels with private BH Atelier billing.',
      icon: <PackageCheck className="w-4 h-4 text-[#D4B276]" />,
      topic: 'terms-18',
    },
    {
      id: 'payment',
      index: '02',
      title: 'COD · bKash · Nagad · Rocket',
      detail: 'Flexible mobile banking, Cash on Delivery, and Visa / Mastercard.',
      icon: <CreditCard className="w-4 h-4 text-[#FF4260]" />,
      topic: 'payment',
    },
    {
      id: 'shipping',
      index: '03',
      title: 'Free Express Over $180',
      detail: 'Priority tracked dispatch worldwide with careful silk wrapping.',
      icon: <Truck className="w-4 h-4 text-[#D4B276]" />,
      topic: 'shipping',
    },
    {
      id: 'exchange',
      index: '04',
      title: '21-Day Private Exchanges',
      detail: 'Unworn pieces with hygiene liner intact swap effortlessly.',
      icon: <RefreshCw className="w-4 h-4 text-[#FF4260]" />,
      topic: 'contact',
    },
  ];

  return (
    <section
      aria-label="Boutique guarantees"
      className="w-full bg-[#090406] border-b border-white/10"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-7">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 lg:divide-x lg:divide-white/10">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => item.topic && onOpenInfo(item.topic)}
              className="group text-left lg:px-6 first:lg:pl-0 last:lg:pr-0 flex items-start gap-3.5 cursor-pointer"
            >
              <span className="mt-0.5 shrink-0 opacity-90 group-hover:opacity-100 transition-opacity">
                {item.icon}
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-[#F5EFE8] group-hover:text-[#D4B276] transition-colors leading-snug">
                  {item.title}
                </p>
                <p className="text-[12px] text-[#A69C93] leading-[1.5] mt-1">
                  {item.detail}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
