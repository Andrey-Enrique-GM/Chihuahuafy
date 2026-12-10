import React, { useState, useMemo } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSearchbar,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonChip,
  IonButton,
} from '@ionic/react';
import { musicalNotes, heart, heartOutline, searchOutline } from 'ionicons/icons';
import { usePlayer } from '../context/PlayerContext';


// Normaliza texto quitando acentos y pasando a minúsculas
function normalizar(texto: string): string {
  return (texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}


const Tab2: React.FC = () => {
  const {
    canciones,
    cancionActual,
    estaReproduciendo,
    reproducirCancion,
    alternarFavorito,
    esFavorita,
  } = usePlayer();

  const [textoBusqueda, setTextoBusqueda] = useState<string>('');
  const [artistaSeleccionado, setArtistaSeleccionado] = useState<string>('');



  // Extraer artistas únicos (ignorando "Artista desconocido")
  const artistasUnicos = useMemo(() => {
    const nombres = canciones
      .map((c) => c.artista)
      .filter((a) => a && a !== 'Artista desconocido');
    return Array.from(new Set(nombres));
  }, [canciones]);

  // Filtrar canciones en tiempo real sin importar acentos
  const resultados = useMemo(() => {
    const query = normalizar(textoBusqueda);
    return canciones.filter((c) => {
      const coincideArtista = artistaSeleccionado ? c.artista === artistaSeleccionado : true;
      const coincideTexto = query
        ? normalizar(c.titulo).includes(query) ||
          normalizar(c.artista).includes(query) ||
          normalizar(c.album).includes(query) ||
          normalizar(c.nombreArchivo).includes(query)
        : true;
      return coincideArtista && coincideTexto;
    });
  }, [canciones, textoBusqueda, artistaSeleccionado]);



  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle style={{ fontWeight: 800 }}>Buscar</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSearchbar
            value={textoBusqueda}
            onIonInput={(e) => setTextoBusqueda(e.detail.value ?? '')}
            onIonClear={() => setTextoBusqueda('')}
            placeholder="Canciones, artistas o álbumes..."
            debounce={0}
            style={
              {
                '--background': '#242424',
                '--color': '#ffffff',
                '--placeholder-color': '#9e9e9e',
                '--icon-color': '#e53131',
                '--clear-button-color': '#e53131',
                '--border-radius': '10px',
              } as React.CSSProperties
            }
          />
        </IonToolbar>
      </IonHeader>


      <IonContent fullscreen>
        {/* Chips de filtro rápido por artista */}
        {artistasUnicos.length > 0 && (
          <div
            style={{
              display: 'flex',
              gap: '8px',
              overflowX: 'auto',
              padding: '8px 16px 4px 16px',
            }}
          >
            {artistasUnicos.map((artista) => {
              const activo = artistaSeleccionado === artista;
              return (
                <IonChip
                  key={artista}
                  onClick={() => setArtistaSeleccionado(activo ? '' : artista)}
                  style={{
                    backgroundColor: activo ? '#e53131' : '#242424',
                    color: '#ffffff',
                    fontWeight: activo ? 700 : 500,
                    flexShrink: 0,
                  }}
                >
                  {artista}
                </IonChip>
              );
            })}
          </div>
        )}

        {/* Resultados */}
        {canciones.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', color: '#9e9e9e' }}>
            <IonIcon icon={searchOutline} style={{ fontSize: '48px', color: '#e53131', marginBottom: '12px' }} />
            <p>Importa una carpeta en "Tu Música" para poder buscar entre tus canciones.</p>
          </div>
        ) : resultados.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', color: '#9e9e9e' }}>
            <p>No se encontraron canciones para "{textoBusqueda || artistaSeleccionado}".</p>
          </div>
        ) : (
          <IonList lines="none" style={{ background: 'transparent', paddingBottom: '130px' }}>
            {resultados.map((cancion) => {
              const esActual = cancionActual?.id === cancion.id;
              const favorita = esFavorita(cancion.id);

              return (
                <IonItem
                  key={cancion.id}
                  button
                  onClick={() => reproducirCancion(cancion, resultados)}
                  style={
                    {
                      '--background': esActual ? '#221717' : 'transparent',
                      '--padding-start': '16px',
                      '--inner-padding-end': '12px',
                    } as React.CSSProperties
                  }
                >
                  <div slot="start" style={{ marginRight: '12px' }}>
                    {cancion.portadaUrl ? (
                      <img
                        src={cancion.portadaUrl}
                        alt={cancion.titulo}
                        style={{ width: '48px', height: '48px', borderRadius: '6px', objectFit: 'cover' }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '6px',
                          backgroundColor: '#242424',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <IonIcon
                          icon={musicalNotes}
                          style={{ color: esActual ? '#e53131' : '#757575', fontSize: '22px' }}
                        />
                      </div>
                    )}
                  </div>

                  <IonLabel>
                    <h3
                      style={{
                        color: esActual ? '#e53131' : '#ffffff',
                        fontWeight: esActual ? 700 : 600,
                        fontSize: '15px',
                      }}
                    >
                      {cancion.titulo} {esActual && estaReproduciendo ? '• Sonando' : ''}
                    </h3>
                    <p style={{ color: '#9e9e9e', fontSize: '13px', margin: 0 }}>
                      {cancion.artista} • {cancion.album}
                    </p>
                  </IonLabel>

                  <IonButton
                    slot="end"
                    fill="clear"
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      alternarFavorito(cancion.id);
                    }}
                  >
                    <IonIcon
                      slot="icon-only"
                      icon={favorita ? heart : heartOutline}
                      style={{ color: favorita ? '#e53131' : '#9e9e9e', fontSize: '20px' }}
                    />
                  </IonButton>
                </IonItem>
              );
            })}
          </IonList>
        )}
      </IonContent>
    </IonPage>
  );
};


export default Tab2;
