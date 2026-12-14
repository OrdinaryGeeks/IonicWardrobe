import React from 'react';
import type { Category, OutfitSlots } from '../data/types';
import { useWardrobe } from '../data/WardrobeContext';
import './Mannequin.css';

interface Props {
  slots: OutfitSlots;
  /** Width in px; height scales at 1:2. */
  width?: number;
  onSlotTap?: (slot: Category) => void;
  activeSlot?: Category;
}

// Draw order, back to front.
const LAYER_ORDER: Category[] = ['bottom', 'dress', 'top', 'outerwear', 'shoes', 'hat', 'accessory'];

const Mannequin: React.FC<Props> = ({ slots, width = 240, onSlotTap, activeSlot }) => {
  const { getItem } = useWardrobe();

  return (
    <div className="mannequin" style={{ width, height: width * 2 }}>
      <svg className="mannequin-body" viewBox="0 0 240 480" aria-hidden="true">
        <defs>
          <linearGradient id="skin" x1="0" x2="1">
            <stop offset="0" stopColor="var(--mannequin-skin-dark)" />
            <stop offset="0.5" stopColor="var(--mannequin-skin)" />
            <stop offset="1" stopColor="var(--mannequin-skin-dark)" />
          </linearGradient>
        </defs>
        <g fill="url(#skin)">
          {/* head + neck */}
          <ellipse cx="120" cy="40" rx="24" ry="29" />
          <rect x="110" y="64" width="20" height="18" rx="6" />
          {/* torso */}
          <path d="M72 88 Q120 76 168 88 L174 150 Q168 190 160 214 L80 214 Q72 190 66 150 Z" />
          {/* arms */}
          <path d="M72 90 Q56 96 52 120 L40 210 Q38 222 46 224 Q54 224 56 212 L72 132 Z" />
          <path d="M168 90 Q184 96 188 120 L200 210 Q202 222 194 224 Q186 224 184 212 L168 132 Z" />
          {/* hips + legs */}
          <path d="M80 212 L160 212 Q166 240 162 260 L150 400 Q148 410 140 410 Q132 410 131 400 L122 270 L118 270 L109 400 Q108 410 100 410 Q92 410 90 400 L78 260 Q74 240 80 212 Z" />
          {/* feet */}
          <ellipse cx="100" cy="414" rx="14" ry="8" />
          <ellipse cx="140" cy="414" rx="14" ry="8" />
        </g>
      </svg>

      {LAYER_ORDER.map((slot) => {
        const item = getItem(slots[slot]);
        return (
          <div
            key={slot}
            className={`mannequin-slot slot-${slot} ${activeSlot === slot ? 'active' : ''} ${onSlotTap ? 'tappable' : ''}`}
            onClick={onSlotTap ? () => onSlotTap(slot) : undefined}
          >
            {item && <img src={item.image} alt={item.name} draggable={false} />}
          </div>
        );
      })}
    </div>
  );
};

export default Mannequin;
