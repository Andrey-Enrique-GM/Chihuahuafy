import React from 'react';
import { IonIcon } from '@ionic/react';
import {
  shuffle,
  playSkipBack,
  play,
  pause,
  playSkipForward,
} from 'ionicons/icons';
import { usePlayer } from '../context/PlayerContext';
import { CancionLocal } from '../models/audio.types';

interface ControlesListaProps {
  listaCanciones: CancionLocal[];
}

export const ControlesLista: React.FC<ControlesListaProps> = ({ listaCanciones }) => {
  const {
    estaReproduciendo,
    aleatorio,
    alternarAleatorio,
    anteriorCancion,
    alternarPlayPause,
    siguienteCancion,
  } = usePlayer();

  if (listaCanciones.length === 0) return null;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
      {/* Botón Aleatorio ON / OFF */}
      <button
        onClick={alternarAleatorio}
        title={aleatorio ? 'Aleatorio activado' : 'Aleatorio desactivado'}
        style={{
          background: 'transparent',
          border: 'none',
          padding: '6px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          cursor: 'pointer',
          position: 'relative',
        }}
      >
        <IonIcon
          icon={shuffle}
          style={{
            fontSize: '22px',
            color: aleatorio ? '#e53131' : '#8e8e8e',
          }}
        />
        {/* Puntito indicador rojo debajo cuando está activo, igual que Spotify */}
        {aleatorio && (
          <span
            style={{
              width: '4px',
              height: '4px',
              borderRadius: '50%',
              backgroundColor: '#e53131',
              position: 'absolute',
              bottom: '0px',
            }}
          />
        )}
      </button>

      {/* Botón Atrás */}
      <button
        onClick={anteriorCancion}
        style={{
          background: 'transparent',
          border: 'none',
          padding: '6px',
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
        }}
      >
        <IonIcon icon={playSkipBack} style={{ fontSize: '22px', color: '#ffffff' }} />
      </button>

      {/* Botón Play / Pause principal rojo */}
      <button
        onClick={() => alternarPlayPause(listaCanciones)}
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          backgroundColor: '#e53131',
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(229, 49, 49, 0.4)',
        }}
      >
        <IonIcon
          icon={estaReproduciendo ? pause : play}
          style={{
            fontSize: '24px',
            color: '#ffffff',
            marginLeft: estaReproduciendo ? '0' : '3px',
          }}
        />
      </button>

      {/* Botón Siguiente */}
      <button
        onClick={siguienteCancion}
        style={{
          background: 'transparent',
          border: 'none',
          padding: '6px',
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
        }}
      >
        <IonIcon icon={playSkipForward} style={{ fontSize: '22px', color: '#ffffff' }} />
      </button>
    </div>
  );
};
