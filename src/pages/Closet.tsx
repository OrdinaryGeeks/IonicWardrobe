import React, { useState } from 'react';
import {
  IonActionSheet, IonButton, IonButtons, IonCard, IonChip, IonCol, IonContent, IonFab, IonFabButton,
  IonGrid, IonHeader, IonIcon, IonInput, IonItem, IonLabel, IonList, IonModal, IonPage, IonRow,
  IonSegment, IonSegmentButton, IonTitle, IonToolbar, useIonAlert, useIonToast,
} from '@ionic/react';
import { camera, images } from 'ionicons/icons';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { CATEGORIES, categoryLabel } from '../data/categories';
import type { Category, ClothingItem } from '../data/types';
import { useWardrobe } from '../data/WardrobeContext';
import { downscale } from '../utils/image';
import './Closet.css';

const Closet: React.FC = () => {
  const { items, addItem, updateItem, removeItem } = useWardrobe();
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const [pendingImage, setPendingImage] = useState<string>();
  const [pendingCategory, setPendingCategory] = useState<Category>();
  const [pendingName, setPendingName] = useState('');
  const [selected, setSelected] = useState<ClothingItem>();
  const [recategorize, setRecategorize] = useState<ClothingItem>();
  const [presentToast] = useIonToast();
  const [presentAlert] = useIonAlert();

  const takePhoto = async (source: CameraSource) => {
    try {
      const photo = await Camera.getPhoto({
        resultType: CameraResultType.DataUrl,
        source,
        quality: 85,
        width: 1000,
        correctOrientation: true,
      });
      if (!photo.dataUrl) return;
      setPendingImage(await downscale(photo.dataUrl));
      setPendingCategory(filter === 'all' ? undefined : filter);
      setPendingName('');
    } catch (e) {
      const msg = String((e as Error)?.message ?? e);
      if (!/cancel/i.test(msg)) presentToast({ message: `Camera error: ${msg}`, duration: 2500, color: 'danger' });
    }
  };

  const closeAddModal = () => {
    setPendingImage(undefined);
    setPendingCategory(undefined);
  };

  const confirmAdd = () => {
    if (!pendingImage || !pendingCategory) return;
    addItem(pendingImage, pendingCategory, pendingName.trim() || categoryLabel(pendingCategory).replace(/s$/, ''));
    presentToast({ message: 'Added to your closet', duration: 1500, color: 'success' });
    closeAddModal();
  };

  const shown = filter === 'all' ? items : items.filter((i) => i.category === filter);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Closet</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSegment scrollable value={filter} onIonChange={(e) => setFilter(e.detail.value as Category | 'all')}>
            <IonSegmentButton value="all"><IonLabel>All ({items.length})</IonLabel></IonSegmentButton>
            {CATEGORIES.map((c) => (
              <IonSegmentButton key={c.id} value={c.id}>
                <IonLabel>{c.emoji} {c.label}</IonLabel>
              </IonSegmentButton>
            ))}
          </IonSegment>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        {shown.length === 0 ? (
          <div className="empty-state">
            <IonIcon icon={camera} />
            <h2>No clothes yet</h2>
            <p>Tap the camera button to photograph a piece of clothing and add it to your closet.</p>
          </div>
        ) : (
          <IonGrid>
            <IonRow>
              {shown.map((item) => (
                <IonCol size="6" sizeMd="4" sizeLg="3" key={item.id}>
                  <IonCard className="item-card" button onClick={() => setSelected(item)}>
                    <img src={item.image} alt={item.name} />
                    <div className="item-meta">
                      <strong>{item.name}</strong>
                      <span>{categoryLabel(item.category)}</span>
                    </div>
                  </IonCard>
                </IonCol>
              ))}
            </IonRow>
          </IonGrid>
        )}

        <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton onClick={() => takePhoto(CameraSource.Camera)} aria-label="Take photo">
            <IonIcon icon={camera} />
          </IonFabButton>
        </IonFab>
        <IonFab slot="fixed" vertical="bottom" horizontal="start">
          <IonFabButton color="light" onClick={() => takePhoto(CameraSource.Photos)} aria-label="Choose from library">
            <IonIcon icon={images} />
          </IonFabButton>
        </IonFab>

        {/* Step 2 after taking a photo: choose a category */}
        <IonModal isOpen={!!pendingImage} onDidDismiss={closeAddModal}>
          <IonHeader>
            <IonToolbar>
              <IonButtons slot="start"><IonButton onClick={closeAddModal}>Cancel</IonButton></IonButtons>
              <IonTitle>New item</IonTitle>
              <IonButtons slot="end">
                <IonButton strong disabled={!pendingCategory} onClick={confirmAdd}>Save</IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding">
            {pendingImage && <img className="pending-preview" src={pendingImage} alt="New clothing item" />}
            <IonList inset>
              <IonItem>
                <IonInput
                  label="Name"
                  labelPlacement="stacked"
                  placeholder="e.g. Blue denim jacket"
                  value={pendingName}
                  onIonInput={(e) => setPendingName(e.detail.value ?? '')}
                />
              </IonItem>
            </IonList>
            <h3 className="section-title">Category</h3>
            <div className="category-picker">
              {CATEGORIES.map((c) => (
                <IonChip
                  key={c.id}
                  outline={pendingCategory !== c.id}
                  color={pendingCategory === c.id ? 'primary' : 'medium'}
                  onClick={() => setPendingCategory(c.id)}
                >
                  <span className="chip-emoji">{c.emoji}</span>
                  <IonLabel>{c.label}</IonLabel>
                </IonChip>
              ))}
            </div>
          </IonContent>
        </IonModal>

        <IonActionSheet
          isOpen={!!selected}
          header={selected?.name}
          onDidDismiss={() => setSelected(undefined)}
          buttons={[
            {
              text: 'Rename',
              handler: () => {
                const item = selected!;
                presentAlert({
                  header: 'Rename',
                  inputs: [{ name: 'name', value: item.name }],
                  buttons: ['Cancel', { text: 'Save', handler: (v) => updateItem(item.id, { name: v.name || item.name }) }],
                });
              },
            },
            { text: 'Change category', handler: () => setRecategorize(selected) },
            { text: 'Delete', role: 'destructive', handler: () => selected && removeItem(selected.id) },
            { text: 'Cancel', role: 'cancel' },
          ]}
        />

        <IonActionSheet
          isOpen={!!recategorize}
          header="Move to category"
          onDidDismiss={() => setRecategorize(undefined)}
          buttons={[
            ...CATEGORIES.map((c) => ({
              text: `${c.emoji} ${c.label}${recategorize?.category === c.id ? ' ✓' : ''}`,
              handler: () => recategorize && updateItem(recategorize.id, { category: c.id }),
            })),
            { text: 'Cancel', role: 'cancel' },
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default Closet;
