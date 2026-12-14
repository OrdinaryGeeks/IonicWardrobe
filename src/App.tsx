import React from 'react';
import { Redirect, Route } from 'react-router-dom';
import {
  IonApp, IonIcon, IonLabel, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs, setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { calendarOutline, personOutline, shirtOutline } from 'ionicons/icons';

import Closet from './pages/Closet';
import Mirror from './pages/Mirror';
import Outfits from './pages/Outfits';
import { WardrobeProvider } from './data/WardrobeContext';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';
import '@ionic/react/css/palettes/dark.system.css';
import './theme/variables.css';

setupIonicReact();

const App: React.FC = () => (
  <IonApp>
    <WardrobeProvider>
      <IonReactRouter>
        <IonTabs>
          <IonRouterOutlet>
            <Route exact path="/closet" component={Closet} />
            <Route exact path="/mirror" component={Mirror} />
            <Route exact path="/outfits" component={Outfits} />
            <Route exact path="/"><Redirect to="/closet" /></Route>
          </IonRouterOutlet>
          <IonTabBar slot="bottom">
            <IonTabButton tab="closet" href="/closet">
              <IonIcon icon={shirtOutline} />
              <IonLabel>Closet</IonLabel>
            </IonTabButton>
            <IonTabButton tab="mirror" href="/mirror">
              <IonIcon icon={personOutline} />
              <IonLabel>Mirror</IonLabel>
            </IonTabButton>
            <IonTabButton tab="outfits" href="/outfits">
              <IonIcon icon={calendarOutline} />
              <IonLabel>Outfits</IonLabel>
            </IonTabButton>
          </IonTabBar>
        </IonTabs>
      </IonReactRouter>
    </WardrobeProvider>
  </IonApp>
);

export default App;
