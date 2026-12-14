import React, { useState } from 'react';
import {
  IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonLabel, IonPage, IonSegment,
  IonSegmentButton, IonTitle, IonToolbar, useIonAlert, useIonToast,
} from '@ionic/react';
import { refresh, save, shuffle } from 'ionicons/icons';
import Mannequin from '../components/Mannequin';
import { CATEGORIES } from '../data/categories';
import type { Category, OutfitSlots } from '../data/types';
import { useWardrobe } from '../data/WardrobeContext';
import './Mirror.css';

/** A dress replaces a separate top + bottom, and vice versa. */
const CONFLICTS: Partial<Record<Category, Category[]>> = {
  dress: ['top', 'bottom'],
  top: ['dress'],
  bottom: ['dress'],
};

const Mirror: React.FC = () => {
  const { items, saveOutfit } = useWardrobe();
  const [slots, setSlots] = useState<OutfitSlots>({});
  const [active, setActive] = useState<Category>('top');
  const [presentAlert] = useIonAlert();
  const [presentToast] = useIonToast();

  const choices = items.filter((i) => i.category === active);
  const hasAny = Object.values(slots).some(Boolean);

  const toggle = (category: Category, id: string) => {
    setSlots((prev) => {
      const next = { ...prev };
      if (next[category] === id) {
        delete next[category];
      } else {
        next[category] = id;
        CONFLICTS[category]?.forEach((c) => delete next[c]);
      }
      return next;
    });
  };

  const randomize = () => {
    const pick = (c: Category) => {
      const pool = items.filter((i) => i.category === c);
      return pool.length ? pool[Math.floor(Math.random() * pool.length)].id : undefined;
    };
    const next: OutfitSlots = {};
    const useDress = items.some((i) => i.category === 'dress') && Math.random() < 0.3;
    const cats: Category[] = useDress ? ['dress', 'shoes', 'hat', 'outerwear'] : ['top', 'bottom', 'shoes', 'hat', 'outerwear'];
    cats.forEach((c) => {
      // Optional layers only sometimes.
      if ((c === 'hat' || c === 'outerwear') && Math.random() < 0.5) return;
      const id = pick(c);
      if (id) next[c] = id;
    });
    setSlots(next);
  };

  const promptSave = () => {
    presentAlert({
      header: 'Save outfit',
      inputs: [{ name: 'name', placeholder: 'e.g. Friday casual' }],
      buttons: [
        'Cancel',
        {
          text: 'Save',
          handler: (v) => {
            saveOutfit(v.name?.trim() || `Outfit ${new Date().toLocaleDateString()}`, slots);
            presentToast({ message: 'Outfit saved, so you can schedule it on the Outfits tab', duration: 2000, color: 'success' });
          },
        },
      ],
    });
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Mirror</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={randomize} disabled={!items.length} aria-label="Randomize"><IonIcon icon={shuffle} /></IonButton>
            <IonButton onClick={() => setSlots({})} disabled={!hasAny} aria-label="Clear"><IonIcon icon={refresh} /></IonButton>
            <IonButton strong onClick={promptSave} disabled={!hasAny}><IonIcon slot="start" icon={save} />Save</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <div className="mirror-stage">
          <Mannequin slots={slots} width={220} activeSlot={active} onSlotTap={setActive} />
        </div>

        <div className="mirror-drawer">
          <IonSegment scrollable value={active} onIonChange={(e) => setActive(e.detail.value as Category)}>
            {CATEGORIES.map((c) => (
              <IonSegmentButton key={c.id} value={c.id}>
                <IonLabel>{c.emoji} {c.label}</IonLabel>
              </IonSegmentButton>
            ))}
          </IonSegment>

          <div className="rack">
            {choices.length === 0 ? (
              <p className="rack-empty">No {CATEGORIES.find((c) => c.id === active)?.label.toLowerCase()} yet. Add some from the Closet tab.</p>
            ) : (
              choices.map((item) => (
                <button
                  key={item.id}
                  className={`rack-item ${slots[active] === item.id ? 'worn' : ''}`}
                  onClick={() => toggle(active, item.id)}
                >
                  <img src={item.image} alt={item.name} />
                  <span>{item.name}</span>
                </button>
              ))
            )}
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Mirror;
