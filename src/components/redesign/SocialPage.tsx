import React from 'react';
import { SocialEvents } from './SocialEvents';

interface SocialPageProps {
  initialTab?: 'invasion' | 'locura' | 'labnight';
  onOpenBooking: (passTypeId?: string, quantity?: number) => void;
  onGoToClass: () => void;
}

export const SocialPage: React.FC<SocialPageProps> = ({ initialTab, onOpenBooking, onGoToClass }) => (
  <div>
    <SocialEvents initialId={initialTab} onOpenBooking={onOpenBooking} />

    <section className="px-5 pb-14 max-w-md mx-auto">
      <button onClick={onGoToClass} className="w-full odt-glass rounded-3xl p-5 flex items-center justify-between text-left">
        <span>
          <span className="block font-anton uppercase text-2xl text-white leading-none">Want to learn?</span>
          <span className="block text-sm text-white/65 mt-1.5">Bachata classes every Wednesday</span>
        </span>
        <span className="font-anton uppercase text-lg text-[#2ee8ff]">Classes →</span>
      </button>
    </section>
  </div>
);
