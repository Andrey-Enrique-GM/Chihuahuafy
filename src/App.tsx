import { Navigate, Route, Routes } from 'react-router-dom';
import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { musicalNotes, search, albums } from 'ionicons/icons';
import Tab1 from './pages/Tab1';
import Tab2 from './pages/Tab2';
import Tab3 from './pages/Tab3';
import { PlayerProvider } from './context/PlayerContext';
import { MiniPlayer } from './components/MiniPlayer';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/* Theme variables */
import './theme/variables.css';

setupIonicReact();


const App: React.FC = () => (
  <IonApp>
    <PlayerProvider>
      <IonReactRouter>
        <IonTabs>
          <IonRouterOutlet>
            <Routes>
              <Route path="/tab1" element={<Tab1 />} />
              <Route path="/tab2" element={<Tab2 />} />
              <Route path="/tab3" element={<Tab3 />} />
              <Route path="/" element={<Navigate to="/tab1" replace />} />
            </Routes>
          </IonRouterOutlet>

          <IonTabBar slot="bottom">
            <IonTabButton tab="tab1" href="/tab1">
              <IonIcon aria-hidden="true" icon={musicalNotes} />
              <IonLabel>Tu Música</IonLabel>
            </IonTabButton>
            <IonTabButton tab="tab2" href="/tab2">
              <IonIcon aria-hidden="true" icon={search} />
              <IonLabel>Buscar</IonLabel>
            </IonTabButton>
            <IonTabButton
              tab="tab3"
              href="/tab3"
              onClick={() => window.dispatchEvent(new Event('chihuahuafy:reset-playlists'))}
            >
              <IonIcon aria-hidden="true" icon={albums} />
              <IonLabel>Playlists</IonLabel>
            </IonTabButton>
          </IonTabBar>
        </IonTabs>

        {/* Mini-reproductor flotante global */}
        <MiniPlayer />
      </IonReactRouter>
    </PlayerProvider>
  </IonApp>
);


export default App;
