import React, { useMemo, useState } from 'react';
import {
  IonButton, IonButtons, IonCard, IonCardContent, IonContent, IonDatetime, IonHeader, IonIcon,
  IonItem, IonItemOption, IonItemOptions, IonItemSliding, IonLabel, IonList, IonListHeader, IonModal,
  IonNote, IonPage, IonTitle, IonToolbar, useIonAlert,
} from '@ionic/react';
import { add, calendar, shirt, trash } from 'ionicons/icons';
import Mannequin from '../components/Mannequin';
import type { Outfit } from '../data/types';
import { useWardrobe } from '../data/WardrobeContext';
import { formatDateKey, toDateKey } from '../utils/image';
import './Outfits.css';

const Outfits: React.FC = () => {
  const { outfits, schedule, scheduleOutfit, unschedule, removeOutfit, getOutfit } = useWardrobe();
  const [date, setDate] = useState(toDateKey());
  const [picking, setPicking] = useState(false);
  const [presentAlert] = useIonAlert();

  const highlighted = useMemo(() => {
    const dates = Array.from(new Set(schedule.map((s) => s.date)));
    return dates.map((d) => ({
      date: d,
      textColor: 'var(--ion-color-primary-contrast)',
      backgroundColor: 'var(--ion-color-primary)',
    }));
  }, [schedule]);

  const today = toDateKey();
  const dayEntries = schedule.filter((s) => s.date === date);
  const upcoming = schedule
    .filter((s) => s.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 7);

  const pickOutfit = (outfit: Outfit) => {
    scheduleOutfit(date, outfit.id);
    setPicking(false);
  };

  const confirmDeleteOutfit = (outfit: Outfit) => {
    presentAlert({
      header: `Delete "${outfit.name}"?`,
      message: 'This also removes it from your calendar.',
      buttons: ['Cancel', { text: 'Delete', role: 'destructive', handler: () => removeOutfit(outfit.id) }],
    });
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Outfits</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => setDate(today)}>Today</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <IonDatetime
          className="outfit-calendar"
          presentation="date"
          value={date}
          highlightedDates={highlighted}
          onIonChange={(e) => {
            const v = e.detail.value;
            if (typeof v === 'string') setDate(v.slice(0, 10));
          }}
        />

        <IonList inset>
          <IonListHeader>
            <IonLabel>{formatDateKey(date)}</IonLabel>
            <IonButton onClick={() => setPicking(true)} disabled={!outfits.length}>
              <IonIcon slot="start" icon={add} />Schedule
            </IonButton>
          </IonListHeader>
          {dayEntries.length === 0 && (
            <IonItem lines="none">
              <IonLabel color="medium">
                {outfits.length ? 'Nothing planned. Tap Schedule to pick an outfit.' : 'Save an outfit in the Mirror tab first.'}
              </IonLabel>
            </IonItem>
          )}
        </IonList>

        <div className="day-outfits">
          {dayEntries.map((entry) => {
            const outfit = getOutfit(entry.outfitId);
            if (!outfit) return null;
            return (
              <IonCard key={entry.id} className="outfit-card">
                <Mannequin slots={outfit.slots} width={110} />
                <IonCardContent>
                  <strong>{outfit.name}</strong>
                  <IonButton fill="clear" color="danger" size="small" onClick={() => unschedule(entry.id)}>
                    <IonIcon slot="start" icon={trash} />Remove
                  </IonButton>
                </IonCardContent>
              </IonCard>
            );
          })}
        </div>

        {upcoming.length > 0 && (
          <IonList inset>
            <IonListHeader><IonLabel>Upcoming</IonLabel></IonListHeader>
            {upcoming.map((s) => (
              <IonItem key={s.id} button detail={false} onClick={() => setDate(s.date)}>
                <IonIcon slot="start" icon={calendar} color="primary" />
                <IonLabel>
                  <h3>{getOutfit(s.outfitId)?.name}</h3>
                  <p>{formatDateKey(s.date)}</p>
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        )}

        <IonList inset>
          <IonListHeader><IonLabel>Saved outfits ({outfits.length})</IonLabel></IonListHeader>
          {outfits.map((o) => (
            <IonItemSliding key={o.id}>
              <IonItem>
                <IonIcon slot="start" icon={shirt} color="medium" />
                <IonLabel>{o.name}</IonLabel>
                <IonNote slot="end">{schedule.filter((s) => s.outfitId === o.id).length} scheduled</IonNote>
              </IonItem>
              <IonItemOptions side="end">
                <IonItemOption color="danger" onClick={() => confirmDeleteOutfit(o)}>Delete</IonItemOption>
              </IonItemOptions>
            </IonItemSliding>
          ))}
        </IonList>

        <IonModal isOpen={picking} onDidDismiss={() => setPicking(false)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Pick an outfit</IonTitle>
              <IonButtons slot="end"><IonButton onClick={() => setPicking(false)}>Close</IonButton></IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            <p className="picker-date">For {formatDateKey(date)}</p>
            <div className="outfit-picker">
              {outfits.map((o) => (
                <button key={o.id} className="outfit-pick" onClick={() => pickOutfit(o)}>
                  <Mannequin slots={o.slots} width={100} />
                  <span>{o.name}</span>
                </button>
              ))}
            </div>
          </IonContent>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default Outfits;
