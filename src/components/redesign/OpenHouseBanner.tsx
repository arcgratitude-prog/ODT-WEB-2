import React from 'react';
import { ArrowRight } from 'lucide-react';
import { OPEN_HOUSE, openHouseIsUpcoming } from '../../data/openHouse';

// One-tap link to the free open house RSVP page. Used on the entry screen
// and the Class page; hides itself once the night is over.
export const OpenHouseBanner: React.FC<{ className?: string }> = ({ className = '' }) => {
  if (!openHouseIsUpcoming()) return null;
  return (
    <a
      href={OPEN_HOUSE.url}
      className={`w-full rounded-3xl bg-[#f5efe8] text-neutral-900 p-2.5 pr-3 flex items-center gap-2.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7)] active:scale-[0.98] transition-transform ${className}`}
    >
      <img src={OPEN_HOUSE.photo} alt="" className="w-14 h-14 rounded-2xl object-cover object-[50%_40%] shrink-0" />
      <span className="flex-1 min-w-0 text-left">
        <span className="block font-anton uppercase text-[21px] leading-none whitespace-nowrap">
          <span className="text-[#d7192a]">Free</span> open house
        </span>
        <span className="block mt-1.5 text-[13px] whitespace-nowrap font-medium text-neutral-700">{OPEN_HOUSE.shortDate} · {OPEN_HOUSE.time}</span>
      </span>
      <span className="shrink-0 rounded-full bg-[#d7192a] text-white text-[13px] font-bold uppercase px-3 h-10 flex items-center gap-1">
        RSVP <ArrowRight className="w-4 h-4" />
      </span>
    </a>
  );
};
