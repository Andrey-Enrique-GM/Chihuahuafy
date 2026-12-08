import React, { useState } from 'react';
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
  IonModal,
  IonInput,
  IonButtons,
  IonActionSheet,
  IonToast,
} from '@ionic/react';
import {
  folderOpen,
  shuffle,
  musicalNotes,
  createOutline,
  heart,
  heartOutline,
  addCircleOutline,
  close,
  imageOutline,
} from 'ionicons/icons';
import { usePlayer } from '../context/PlayerContext';
import { CancionLocal } from '../models/audio.types';
import { ControlesLista } from '../components/ControlesLista';


const Tab1: React.FC = () => {
  const {
    canciones,
    playlists,
    cancionActual,
    estaReproduciendo,
    importarCarpeta,
    editarMetadatos,
    reproducirCancion,
    reproducirAleatorioTotal,
    alternarFavorito,
    esFavorita,
    agregarAPlaylist,
  } = usePlayer();

  // Estado para el modal de edición de metadatos
  const [cancionEditando, setCancionEditando] = useState<CancionLocal | null>(null);
  const [tituloInput, setTituloInput] = useState('');
  const [artistaInput, setArtistaInput] = useState('');
  const [albumInput, setAlbumInput] = useState('');
  const [portadaInput, setPortadaInput] = useState('');

  // Estado para el selector de playlist y notificaciones
  const [cancionParaPlaylist, setCancionParaPlaylist] = useState<CancionLocal | null>(null);
  const [mensajeToast, setMensajeToast] = useState<string>('');



  const abrirModalEdicion = (cancion: CancionLocal, e: React.MouseEvent) => {
    e.stopPropagation();
    setCancionEditando(cancion);
    setTituloInput(cancion.titulo);
    setArtistaInput(cancion.artista);
    setAlbumInput(cancion.album);
    setPortadaInput(cancion.portadaUrl);
  };


  const guardarEdicion = async () => {
    if (!cancionEditando) return;
    await editarMetadatos(cancionEditando.id, {
      titulo: tituloInput.trim() || cancionEditando.nombreArchivo,
      artista: artistaInput.trim() || 'Artista desconocido',
      album: albumInput.trim() || 'Álbum desconocido',
      portadaUrl: portadaInput.trim(),
    });
    setCancionEditando(null);
    setMensajeToast('Información de la canción actualizada');
  };


  // Permite seleccionar una imagen local desde el dispositivo como portada
  const seleccionarImagenLocal = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPortadaInput(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };


  const handleImportar = async () => {
    try {
      await importarCarpeta();
      setMensajeToast('Carpeta escaneada correctamente');
    } catch (error) {
      setMensajeToast('No se pudo acceder a la carpeta');
    }
  };


  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle style={{ fontWeight: 800, letterSpacing: '-0.5px' }}>
            Chihuahua<span style={{ color: '#e53131' }}>fy</span>
          </IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={handleImportar} style={{ '--color': '#e53131' } as React.CSSProperties}>
              <IonIcon slot="start" icon={folderOpen} />
              Importar
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>


      <IonContent fullscreen>
        {/* Cabecera y controles principales */}
        <div style={{ padding: '16px 16px 8px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>Tu Biblioteca</h2>
              <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#9e9e9e' }}>
                {canciones.length} {canciones.length === 1 ? 'canción local' : 'canciones locales'}
              </p>
            </div>

            {canciones.length > 0 && (
              <ControlesLista listaCanciones={canciones} />
            )}
          </div>
        </div>

        {/* Estado vacío si aún no se importa ninguna carpeta */}
        {canciones.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '60px 24px',
            }}
          >
            <div
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                backgroundColor: 'rgba(229, 49, 49, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '20px',
              }}
            >
              <IonIcon icon={folderOpen} style={{ fontSize: '40px', color: '#e53131' }} />
            </div>
            <h3 style={{ margin: '0 0 8px 0', fontWeight: 700 }}>Sin música importada</h3>
            <p style={{ margin: '0 0 24px 0', color: '#9e9e9e', fontSize: '14px', lineHeight: '1.5' }}>
              Selecciona una carpeta con tus archivos de audio. Chihuahuafy los organizará sin modificar tus archivos originales.
            </p>
            <IonButton
              onClick={handleImportar}
              shape="round"
              size="large"
              style={{
                '--background': '#e53131',
                '--color': '#ffffff',
                fontWeight: 700,
              } as React.CSSProperties}
            >
              <IonIcon slot="start" icon={folderOpen} />
              Elegir carpeta de música
            </IonButton>
          </div>
        ) : (
          /* Lista de canciones importadas */
          <IonList lines="none" style={{ background: 'transparent', paddingBottom: '130px' }}>
            {canciones.map((cancion) => {
              const esActual = cancionActual?.id === cancion.id;
              const favorita = esFavorita(cancion.id);

              return (
                <IonItem
                  key={cancion.id}
                  button
                  onClick={() => reproducirCancion(cancion, canciones)}
                  style={{
                    '--background': esActual ? '#221717' : 'transparent',
                    '--padding-start': '16px',
                    '--inner-padding-end': '12px',
                    marginBottom: '4px',
                  } as React.CSSProperties}
                >
                  {/* Portada genérica */}
                  <div slot="start" style={{ marginRight: '12px' }}>
                    {cancion.portadaUrl ? (
                      <img
                        src={cancion.portadaUrl}
                        alt={cancion.titulo}
                        style={{
                          width: '50px',
                          height: '50px',
                          borderRadius: '6px',
                          objectFit: 'cover',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '50px',
                          height: '50px',
                          borderRadius: '6px',
                          backgroundColor: '#242424',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <IonIcon
                          icon={musicalNotes}
                          style={{
                            color: esActual ? '#e53131' : '#757575',
                            fontSize: '24px',
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Título, Artista y Álbum */}
                  <IonLabel>
                    <h3
                      style={{
                        color: esActual ? '#e53131' : '#ffffff',
                        fontWeight: esActual ? 700 : 600,
                        fontSize: '15px',
                        marginBottom: '3px',
                      }}
                    >
                      {cancion.titulo} {esActual && estaReproduciendo ? '• Sonando' : ''}
                    </h3>
                    <p style={{ color: '#9e9e9e', fontSize: '13px', margin: 0 }}>
                      {cancion.artista} • {cancion.album}
                    </p>
                  </IonLabel>

                  {/* Botones de acción rápida por canción */}
                  <div slot="end" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {/* Favorito */}
                    <IonButton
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

                    {/* Agregar a Playlist */}
                    <IonButton
                      fill="clear"
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCancionParaPlaylist(cancion);
                      }}
                    >
                      <IonIcon
                        slot="icon-only"
                        icon={addCircleOutline}
                        style={{ color: '#9e9e9e', fontSize: '20px' }}
                      />
                    </IonButton>

                    {/* Editar metadatos manualmente */}
                    <IonButton
                      fill="clear"
                      size="small"
                      onClick={(e) => abrirModalEdicion(cancion, e)}
                    >
                      <IonIcon
                        slot="icon-only"
                        icon={createOutline}
                        style={{ color: '#9e9e9e', fontSize: '20px' }}
                      />
                    </IonButton>
                  </div>
                </IonItem>
              );
            })}
          </IonList>
        )}


        {/* MODAL: Editar metadatos manualmente dentro de la app */}
        <IonModal isOpen={!!cancionEditando} onDidDismiss={() => setCancionEditando(null)}>
          <IonHeader>
            <IonToolbar>
              <IonTitle>Editar información</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setCancionEditando(null)}>
                  <IonIcon icon={close} />
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>

          <IonContent className="ion-padding">
            <p style={{ fontSize: '12px', color: '#9e9e9e', marginTop: 0 }}>
              Archivo original: <strong>{cancionEditando?.nombreArchivo}</strong> (no se modificará)
            </p>

            {/* Vista previa de portada */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '16px 0' }}>
              {portadaInput ? (
                <img
                  src={portadaInput}
                  alt="Portada"
                  style={{ width: '130px', height: '130px', borderRadius: '10px', objectFit: 'cover' }}
                />
              ) : (
                <div
                  style={{
                    width: '130px',
                    height: '130px',
                    borderRadius: '10px',
                    backgroundColor: '#242424',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IonIcon icon={musicalNotes} style={{ fontSize: '48px', color: '#e53131' }} />
                </div>
              )}

              <label
                style={{
                  marginTop: '12px',
                  padding: '8px 14px',
                  backgroundColor: '#242424',
                  borderRadius: '20px',
                  fontSize: '13px',
                  color: '#ffffff',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <IonIcon icon={imageOutline} style={{ color: '#e53131' }} />
                Elegir imagen desde dispositivo
                <input
                  type="file"
                  accept="image/*"
                  onChange={seleccionarImagenLocal}
                  style={{ display: 'none' }}
                />
              </label>
            </div>


            <IonItem style={{ '--background': '#1e1e1e', borderRadius: '8px', marginBottom: '12px' } as React.CSSProperties}>
              <IonLabel position="stacked" style={{ color: '#b3b3b3' }}>Título de la canción</IonLabel>
              <IonInput
                value={tituloInput}
                onIonInput={(e) => setTituloInput(e.detail.value || '')}
                placeholder="Ej. Mi canción favorita"
              />
            </IonItem>

            <IonItem style={{ '--background': '#1e1e1e', borderRadius: '8px', marginBottom: '12px' } as React.CSSProperties}>
              <IonLabel position="stacked" style={{ color: '#b3b3b3' }}>Artista / Autor</IonLabel>
              <IonInput
                value={artistaInput}
                onIonInput={(e) => setArtistaInput(e.detail.value || '')}
                placeholder="Artista desconocido"
              />
            </IonItem>

            <IonItem style={{ '--background': '#1e1e1e', borderRadius: '8px', marginBottom: '12px' } as React.CSSProperties}>
              <IonLabel position="stacked" style={{ color: '#b3b3b3' }}>Álbum</IonLabel>
              <IonInput
                value={albumInput}
                onIonInput={(e) => setAlbumInput(e.detail.value || '')}
                placeholder="Álbum desconocido"
              />
            </IonItem>

            <IonItem style={{ '--background': '#1e1e1e', borderRadius: '8px', marginBottom: '24px' } as React.CSSProperties}>
              <IonLabel position="stacked" style={{ color: '#b3b3b3' }}>O pega una URL de portada</IonLabel>
              <IonInput
                value={portadaInput}
                onIonInput={(e) => setPortadaInput(e.detail.value || '')}
                placeholder="https://..."
              />
            </IonItem>


            <IonButton
              expand="block"
              shape="round"
              onClick={guardarEdicion}
              style={{
                '--background': '#e53131',
                '--color': '#ffffff',
                fontWeight: 700,
              } as React.CSSProperties}
            >
              Guardar cambios
            </IonButton>
          </IonContent>
        </IonModal>


        {/* BOTTOM SHEET: Elegir a qué playlist agregar la canción */}
        <IonModal
          isOpen={!!cancionParaPlaylist}
          onDidDismiss={() => setCancionParaPlaylist(null)}
          initialBreakpoint={0.45}
          breakpoints={[0, 0.45, 0.75]}
          style={{ '--background': '#1a1a1a' } as React.CSSProperties}
        >
          <div style={{ padding: '16px', backgroundColor: '#1a1a1a', height: '100%' }}>
            {/* Encabezado con el boton de cerrar */}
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
                onClick={() => setCancionParaPlaylist(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <IonIcon icon={close} style={{ fontSize: '24px', color: '#e53131' }} />
              </button>

              <span
                style={{
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '15px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                Agregar "{cancionParaPlaylist?.titulo}" a:
              </span>
            </div>

            {/* Lista de playlists disponibles */}
            <IonList lines="none" style={{ background: 'transparent', marginTop: '8px' }}>
              {playlists.map((pl) => (
                <IonItem
                  key={pl.id}
                  button
                  onClick={async () => {
                    if (cancionParaPlaylist) {
                      await agregarAPlaylist(pl.id, cancionParaPlaylist.id);
                      setMensajeToast(`Agregada a "${pl.nombre}"`);
                      setCancionParaPlaylist(null);
                    }
                  }}
                  style={
                    {
                      '--background': 'transparent',
                      '--padding-start': '4px',
                      marginBottom: '4px',
                    } as React.CSSProperties
                  }
                >
                  <div
                    slot="start"
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '6px',
                      backgroundColor: pl.esFavoritos ? '#e53131' : '#2a2a2a',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '12px',
                    }}
                  >
                    <IonIcon
                      icon={pl.esFavoritos ? heart : musicalNotes}
                      style={{ color: '#ffffff', fontSize: '18px' }}
                    />
                  </div>
                  <IonLabel style={{ color: '#ffffff', fontWeight: 600 }}>{pl.nombre}</IonLabel>
                </IonItem>
              ))}
            </IonList>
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


export default Tab1;
