import React, { useState, useEffect } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonButtons,
  IonModal,
  IonInput,
  IonToast,
} from '@ionic/react';
import {
  add,
  heart,
  musicalNotes,
  trashOutline,
  removeCircleOutline,
  close,
} from 'ionicons/icons';
import { usePlayer } from '../context/PlayerContext';
import { PlaylistLocal } from '../models/audio.types';
import { ControlesLista } from '../components/ControlesLista';

const Tab3: React.FC = () => {
  const {
    canciones,
    playlists,
    cancionActual,
    crearPlaylist,
    eliminarPlaylist,
    quitarDePlaylist,
    reproducirCancion,
  } = usePlayer();

  const [mostrarAlertaCrear, setMostrarAlertaCrear] = useState(false);
  const [playlistAbiertaId, setPlaylistAbiertaId] = useState<string | null>(null);
  const [mensajeToast, setMensajeToast] = useState('');
  const [mostrarModalCrear, setMostrarModalCrear] = useState(false);
  const [nombreNuevaPlaylist, setNombreNuevaPlaylist] = useState('');

  // Escucha cuando el usuario vuelve a tocar el botón inferior "Playlists" para regresar a la lista
  useEffect(() => {
    const regresarALista = () => setPlaylistAbiertaId(null);
    window.addEventListener('chihuahuafy:reset-playlists', regresarALista);
    return () => window.removeEventListener('chihuahuafy:reset-playlists', regresarALista);
  }, []);

  const playlistSeleccionada: PlaylistLocal | undefined = playlists.find(
    (p) => p.id === playlistAbiertaId
  );

  const cancionesDePlaylist = playlistSeleccionada
    ? canciones.filter((c) => playlistSeleccionada.cancionesIds.includes(c.id))
    : [];

  return (
    <IonPage>
      {/* Solo mostramos la barra superior cuando estás en la vista general de Playlists */}
      {!playlistSeleccionada && (
        <IonHeader className="ion-no-border">
          <IonToolbar>
            <IonTitle style={{ fontWeight: 800 }}>Tus Playlists</IonTitle>
            <IonButtons slot="end">
              <IonButton
                onClick={() => setMostrarModalCrear(true)}
                style={{ '--color': '#e53131', fontWeight: 600 } as React.CSSProperties}
              >
                <IonIcon slot="start" icon={add} />
                Nueva
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
      )}

      <IonContent fullscreen>
        {!playlistSeleccionada ? (
          /* ================= VISTA 1: LISTA DE PLAYLISTS ================= */
          <IonList lines="none" style={{ background: 'transparent', padding: '8px 0 130px 0' }}>
            {playlists.map((pl) => (
              <IonItem
                key={pl.id}
                button
                onClick={() => setPlaylistAbiertaId(pl.id)}
                style={
                  {
                    '--background': 'transparent',
                    '--padding-start': '16px',
                    '--inner-padding-end': '12px',
                    marginBottom: '8px',
                  } as React.CSSProperties
                }
              >
                <div
                  slot="start"
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '8px',
                    background: pl.esFavoritos
                      ? 'linear-gradient(135deg, #e53131 0%, #6e1414 100%)'
                      : '#242424',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '14px',
                  }}
                >
                  <IonIcon
                    icon={pl.esFavoritos ? heart : musicalNotes}
                    style={{ color: '#ffffff', fontSize: '26px' }}
                  />
                </div>

                <IonLabel>
                  <h2 style={{ color: '#ffffff', fontWeight: 700, fontSize: '16px' }}>{pl.nombre}</h2>
                  <p style={{ color: '#9e9e9e', fontSize: '13px', marginTop: '4px' }}>
                    {pl.cancionesIds.length}{' '}
                    {pl.cancionesIds.length === 1 ? 'canción' : 'canciones'}
                  </p>
                </IonLabel>

                {!pl.esFavoritos && (
                  <IonButton
                    slot="end"
                    fill="clear"
                    onClick={(e) => {
                      e.stopPropagation();
                      eliminarPlaylist(pl.id);
                      setMensajeToast(`Playlist "${pl.nombre}" eliminada`);
                    }}
                  >
                    <IonIcon slot="icon-only" icon={trashOutline} style={{ color: '#9e9e9e' }} />
                  </IonButton>
                )}
              </IonItem>
            ))}
          </IonList>
        ) : (
          /* ================= VISTA 2: DENTRO DE LA PLAYLIST (Sin barra superior) ================= */
          <div>
            <div
              style={{
                padding: '24px 16px 16px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontWeight: 800, fontSize: '26px' }}>
                  {playlistSeleccionada.nombre}
                </h2>
                <p style={{ margin: '4px 0 0 0', color: '#9e9e9e', fontSize: '13px' }}>
                  {cancionesDePlaylist.length}{' '}
                  {cancionesDePlaylist.length === 1 ? 'canción' : 'canciones'}
                </p>
              </div>

              {cancionesDePlaylist.length > 0 && (
                <ControlesLista listaCanciones={cancionesDePlaylist} />
              )}
            </div>

            {cancionesDePlaylist.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 24px', color: '#9e9e9e' }}>
                <p>Esta playlist aún no tiene canciones.</p>
                <p style={{ fontSize: '13px' }}>
                  Ve a <strong>Tu Música</strong> y toca el botón <strong>+</strong> o el corazón en
                  cualquier canción para agregarla aquí.
                </p>
              </div>
            ) : (
              <IonList lines="none" style={{ background: 'transparent', paddingBottom: '130px' }}>
                {cancionesDePlaylist.map((cancion) => {
                  const esActual = cancionActual?.id === cancion.id;
                  return (
                    <IonItem
                      key={cancion.id}
                      button
                      onClick={() => reproducirCancion(cancion, cancionesDePlaylist)}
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
                            style={{
                              width: '46px',
                              height: '46px',
                              borderRadius: '6px',
                              objectFit: 'cover',
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: '46px',
                              height: '46px',
                              borderRadius: '6px',
                              backgroundColor: '#242424',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <IonIcon
                              icon={musicalNotes}
                              style={{ color: esActual ? '#e53131' : '#757575', fontSize: '20px' }}
                            />
                          </div>
                        )}
                      </div>

                      <IonLabel>
                        <h3 style={{ color: esActual ? '#e53131' : '#ffffff', fontWeight: 600 }}>
                          {cancion.titulo}
                        </h3>
                        <p style={{ color: '#9e9e9e', fontSize: '13px', margin: 0 }}>
                          {cancion.artista}
                        </p>
                      </IonLabel>

                      <IonButton
                        slot="end"
                        fill="clear"
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          quitarDePlaylist(playlistSeleccionada.id, cancion.id);
                          setMensajeToast('Quitada de la playlist');
                        }}
                      >
                        <IonIcon
                          slot="icon-only"
                          icon={removeCircleOutline}
                          style={{ color: '#9e9e9e', fontSize: '20px' }}
                        />
                      </IonButton>
                    </IonItem>
                  );
                })}
              </IonList>
            )}
          </div>
        )}


        {/* BOTTOM SHEET: Crear nueva playlist */}
        <IonModal
          isOpen={mostrarModalCrear}
          onDidDismiss={() => {
            setMostrarModalCrear(false);
            setNombreNuevaPlaylist('');
          }}
          initialBreakpoint={0.38}
          breakpoints={[0, 0.38]}
          style={{ '--background': '#1a1a1a' } as React.CSSProperties}
        >
          <div style={{ padding: '16px', backgroundColor: '#1a1a1a', height: '100%' }}>
            {/* Encabezado con cruz roja arriba a la izquierda */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                paddingBottom: '12px',
                borderBottom: '1px solid #2c2c2c',
              }}
            >
              <button
                onClick={() => {
                  setMostrarModalCrear(false);
                  setNombreNuevaPlaylist('');
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <IonIcon icon={close} style={{ fontSize: '24px', color: '#e53131' }} />
              </button>
              <span style={{ color: '#ffffff', fontWeight: 700, fontSize: '16px' }}>
                Nueva Playlist
              </span>
            </div>

            {/* Campo de texto controlado por React */}
            <div style={{ marginTop: '16px' }}>
              <IonItem
                style={
                  {
                    '--background': '#262626',
                    borderRadius: '10px',
                    marginBottom: '18px',
                  } as React.CSSProperties
                }
              >
                <IonInput
                  value={nombreNuevaPlaylist}
                  onIonInput={(e) => setNombreNuevaPlaylist(e.detail.value || '')}
                  placeholder="Ej. Canciones con olor a Chihuahua"
                  style={{ color: '#ffffff' }}
                />
              </IonItem>

              <IonButton
                expand="block"
                shape="round"
                disabled={!nombreNuevaPlaylist.trim()}
                onClick={async () => {
                  const nombreLimpio = nombreNuevaPlaylist.trim();
                  if (!nombreLimpio) return;
                  await crearPlaylist(nombreLimpio);
                  setNombreNuevaPlaylist('');
                  setMostrarModalCrear(false);
                  setMensajeToast(`Playlist "${nombreLimpio}" creada`);
                }}
                style={
                  {
                    '--background': '#e53131',
                    '--color': '#ffffff',
                    fontWeight: 700,
                  } as React.CSSProperties
                }
              >
                Crear Playlist
              </IonButton>
            </div>
          </div>
        </IonModal>


        <IonToast
          isOpen={!!mensajeToast}
          message={mensajeToast}
          duration={2000}
          onDidDismiss={() => setMensajeToast('')}
        />
      </IonContent>
    </IonPage>
  );
};

export default Tab3;
