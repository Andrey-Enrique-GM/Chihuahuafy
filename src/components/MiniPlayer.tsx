import React from 'react';
import { IonIcon, IonRange } from '@ionic/react';
import {
  play,
  pause,
  playSkipForward,
  playSkipBack,
  heart,
  heartOutline,
  musicalNotes,
} from 'ionicons/icons';
import { usePlayer } from '../context/PlayerContext';

function formatearTiempo(segundos: number): string {
  if (!segundos || isNaN(segundos)) return '0:00';
  const min = Math.floor(segundos / 60);
  const seg = Math.floor(segundos % 60);
  return `${min}:${seg < 10 ? '0' : ''}${seg}`;
}

export const MiniPlayer: React.FC = () => {
  const {
    cancionActual,
    estaReproduciendo,
    tiempoActual,
    duracionTotal,
    alternarPlayPause,
    siguienteCancion,
    anteriorCancion,
    buscarTiempo,
    alternarFavorito,
    esFavorita,
  } = usePlayer();

  // Si aún no se ha elegido ninguna canción, no mostramos la barra
  if (!cancionActual) return null;

  const favorita = esFavorita(cancionActual.id);

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '56px', // Justo encima de la barra de pestañas de Ionic
        left: 0,
        right: 0,
        backgroundColor: '#1f1f1f',
        borderTop: '1px solid #2e2e2e',
        padding: '8px 14px 4px 14px',
        zIndex: 1000,
        boxShadow: '0 -4px 12px rgba(0, 0, 0, 0.5)',
      }}
    >
      {/* Fila superior: Portada + Info + Controles */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Portada y Textos */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
          {cancionActual.portadaUrl ? (
            <img
              src={cancionActual.portadaUrl}
              alt={cancionActual.titulo}
              style={{ width: '44px', height: '44px', borderRadius: '6px', objectFit: 'cover' }}
            />
          ) : (
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '6px',
                backgroundColor: '#2a2a2a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <IonIcon icon={musicalNotes} style={{ color: '#e53131', fontSize: '22px' }} />
            </div>
          )}

          <div style={{ overflow: 'hidden' }}>
            <div
              style={{
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '14px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {cancionActual.titulo}
            </div>
            <div
              style={{
                color: '#b3b3b3',
                fontSize: '12px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {cancionActual.artista}
            </div>
          </div>
        </div>

        {/* Controles */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <IonIcon
            icon={favorita ? heart : heartOutline}
            onClick={() => alternarFavorito(cancionActual.id)}
            style={{
              fontSize: '22px',
              color: favorita ? '#e53131' : '#b3b3b3',
              cursor: 'pointer',
            }}
          />

          <IonIcon
            icon={playSkipBack}
            onClick={anteriorCancion}
            style={{ fontSize: '20px', color: '#ffffff', cursor: 'pointer' }}
          />

          <button
            onClick={alternarPlayPause}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: '#e53131',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <IonIcon
              icon={estaReproduciendo ? pause : play}
              style={{ fontSize: '18px', color: '#ffffff', marginLeft: estaReproduciendo ? '0' : '2px' }}
            />
          </button>

          <IonIcon
            icon={playSkipForward}
            onClick={siguienteCancion}
            style={{ fontSize: '20px', color: '#ffffff', cursor: 'pointer' }}
          />
        </div>
      </div>

      {/* Barra de progreso */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
        <span style={{ fontSize: '10px', color: '#9e9e9e', minWidth: '28px' }}>
          {formatearTiempo(tiempoActual)}
        </span>
        <IonRange
          min={0}
          max={duracionTotal || 100}
          value={tiempoActual}
          onIonChange={(e) => buscarTiempo(Number(e.detail.value))}
          style={
            {
              '--bar-background': '#404040',
              '--bar-background-active': '#e53131',
              '--knob-background': '#e53131',
              '--knob-size': '12px',
              padding: 0,
              height: '20px',
              flex: 1,
            } as React.CSSProperties
          }
        />
        <span style={{ fontSize: '10px', color: '#9e9e9e', minWidth: '28px', textAlign: 'right' }}>
          {formatearTiempo(duracionTotal)}
        </span>
      </div>
    </div>
  );
};