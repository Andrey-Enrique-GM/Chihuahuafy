import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { CancionLocal, PlaylistLocal } from '../models/audio.types';
import { StorageService } from '../services/storage.service';
import { ScannerService } from '../services/scanner.service';



interface PlayerContextProps {
  // Biblioteca y Playlists
  canciones: CancionLocal[];
  playlists: PlaylistLocal[];
  importarCarpeta: () => Promise<void>;
  editarMetadatos: (
    id: string,
    cambios: Partial<Pick<CancionLocal, 'titulo' | 'artista' | 'album' | 'portadaUrl'>>
  ) => Promise<void>;
  crearPlaylist: (nombre: string) => Promise<void>;
  eliminarPlaylist: (playlistId: string) => Promise<void>;
  agregarAPlaylist: (playlistId: string, cancionId: string) => Promise<void>;
  quitarDePlaylist: (playlistId: string, cancionId: string) => Promise<void>;
  alternarFavorito: (cancionId: string) => Promise<void>;
  esFavorita: (cancionId: string) => boolean;

  // Controles del Reproductor
  cancionActual: CancionLocal | null;
  estaReproduciendo: boolean;
  tiempoActual: number;
  duracionTotal: number;
  aleatorio: boolean;
  reproducirCancion: (cancion: CancionLocal, listaContexto?: CancionLocal[]) => void;
  alternarPlayPause: (listaPorDefecto?: CancionLocal[]) => void;
  siguienteCancion: () => void;
  anteriorCancion: () => void;
  buscarTiempo: (segundos: number) => void;
  alternarAleatorio: () => void;
  reproducirAleatorioTotal: () => void;
}

const PlayerContext = createContext<PlayerContextProps | undefined>(undefined);


export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [canciones, setCanciones] = useState<CancionLocal[]>([]);
  const [playlists, setPlaylists] = useState<PlaylistLocal[]>([]);
  const [cola, setCola] = useState<CancionLocal[]>([]);
  const [cancionActual, setCancionActual] = useState<CancionLocal | null>(null);
  const [estaReproduciendo, setEstaReproduciendo] = useState<boolean>(false);
  const [tiempoActual, setTiempoActual] = useState<number>(0);
  const [duracionTotal, setDuracionTotal] = useState<number>(0);
  const [aleatorio, setAleatorio] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);


  // Cargar canciones y playlists guardadas al abrir la app
  useEffect(() => {
    const cargarDatosIniciales = async () => {
      const cancionesGuardadas = await StorageService.obtenerCanciones();
      const playlistsGuardadas = await StorageService.obtenerPlaylists();
      setCanciones(cancionesGuardadas);
      setCola(cancionesGuardadas);
      setPlaylists(playlistsGuardadas);
    };
    cargarDatosIniciales();

    // Inicializar el elemento de audio HTML5
    const audio = new Audio();
    audioRef.current = audio;

    const onTimeUpdate = () => setTiempoActual(audio.currentTime);
    const onLoadedMetadata = () => setDuracionTotal(audio.duration || 0);

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
    };
  }, []);


  // Pasar automáticamente a la siguiente canción al terminar la actual
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onEnded = () => {
      siguienteCancion();
    };

    audio.addEventListener('ended', onEnded);
    return () => audio.removeEventListener('ended', onEnded);
  }, [cancionActual, cola, aleatorio]);



  // ================= ACCIONES DE BIBLIOTECA Y METADATOS =================

  const importarCarpeta = async () => {
    const nuevas = await ScannerService.seleccionarEImportarCarpeta();
    setCanciones(nuevas);
    if (cola.length === 0) {
      setCola(nuevas);
    }
  };


  const editarMetadatos = async (
    id: string,
    cambios: Partial<Pick<CancionLocal, 'titulo' | 'artista' | 'album' | 'portadaUrl'>>
  ) => {
    const actualizadas = await StorageService.actualizarMetadatosCancion(id, cambios);
    setCanciones(actualizadas);
    setCola((prev) => prev.map((c) => (c.id === id ? { ...c, ...cambios } : c)));

    // Si la canción editada es la que está sonando ahora mismo, actualizamos el MiniPlayer
    if (cancionActual && cancionActual.id === id) {
      setCancionActual({ ...cancionActual, ...cambios });
    }
  };



  // ================= ACCIONES DE PLAYLISTS =================

  const crearPlaylist = async (nombre: string) => {
    if (!nombre.trim()) return;
    const actualizadas = await StorageService.crearPlaylist(nombre);
    setPlaylists(actualizadas);
  };


  const eliminarPlaylist = async (playlistId: string) => {
    const actualizadas = await StorageService.eliminarPlaylist(playlistId);
    setPlaylists(actualizadas);
  };


  const agregarAPlaylist = async (playlistId: string, cancionId: string) => {
    const actualizadas = await StorageService.agregarCancionAPlaylist(playlistId, cancionId);
    setPlaylists(actualizadas);
  };


  const quitarDePlaylist = async (playlistId: string, cancionId: string) => {
    const actualizadas = await StorageService.quitarCancionDePlaylist(playlistId, cancionId);
    setPlaylists(actualizadas);
  };


  const esFavorita = (cancionId: string): boolean => {
    const fav = playlists.find((pl) => pl.esFavoritos);
    return fav ? fav.cancionesIds.includes(cancionId) : false;
  };


  const alternarFavorito = async (cancionId: string) => {
    const fav = playlists.find((pl) => pl.esFavoritos);
    if (!fav) return;

    if (fav.cancionesIds.includes(cancionId)) {
      await quitarDePlaylist(fav.id, cancionId);
    } else {
      await agregarAPlaylist(fav.id, cancionId);
    }
  };



  // ================= ACCIONES DE REPRODUCCIÓN =================

  const reproducirCancion = (cancion: CancionLocal, listaContexto?: CancionLocal[]) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (listaContexto) {
      setCola(listaContexto);
    }

    setCancionActual(cancion);
    audio.src = cancion.rutaOriginal;
    audio
      .play()
      .then(() => setEstaReproduciendo(true))
      .catch((err) => {
        console.error('Error al reproducir audio:', err);
        setEstaReproduciendo(false);
      });
  };


  const alternarPlayPause = (listaPorDefecto?: CancionLocal[]) => {
    const audio = audioRef.current;
    if (!audio) return;

    // Si no hay ninguna canción cargada todavía, arranca con la lista actual
    if (!cancionActual) {
      const lista = listaPorDefecto && listaPorDefecto.length > 0 ? listaPorDefecto : canciones;
      if (lista.length === 0) return;
      const indiceInicial = aleatorio ? Math.floor(Math.random() * lista.length) : 0;
      reproducirCancion(lista[indiceInicial], lista);
      return;
    }

    if (estaReproduciendo) {
      audio.pause();
      setEstaReproduciendo(false);
    } else {
      audio.play().then(() => setEstaReproduciendo(true));
    }
  };


  const siguienteCancion = () => {
    if (!cancionActual || cola.length === 0) return;

    if (aleatorio && cola.length > 1) {
      const indiceRandom = Math.floor(Math.random() * cola.length);
      reproducirCancion(cola[indiceRandom]);
      return;
    }

    const indiceActual = cola.findIndex((c) => c.id === cancionActual.id);
    const siguienteIndice = (indiceActual + 1) % cola.length;
    reproducirCancion(cola[siguienteIndice]);
  };


  const anteriorCancion = () => {
    const audio = audioRef.current;
    if (!cancionActual || cola.length === 0) return;

    // Si lleva más de 3 segundos, reinicia la canción actual
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }

    const indiceActual = cola.findIndex((c) => c.id === cancionActual.id);
    const anteriorIndice = (indiceActual - 1 + cola.length) % cola.length;
    reproducirCancion(cola[anteriorIndice]);
  };

  const buscarTiempo = (segundos: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = segundos;
    setTiempoActual(segundos);
  };


  const alternarAleatorio = () => setAleatorio((prev) => !prev);


  const reproducirAleatorioTotal = () => {
    if (canciones.length === 0) return;
    setAleatorio(true);
    const indiceRandom = Math.floor(Math.random() * canciones.length);
    reproducirCancion(canciones[indiceRandom], canciones);
  };

  
  return (
    <PlayerContext.Provider
      value={{
        canciones,
        playlists,
        importarCarpeta,
        editarMetadatos,
        crearPlaylist,
        eliminarPlaylist,
        agregarAPlaylist,
        quitarDePlaylist,
        alternarFavorito,
        esFavorita,
        cancionActual,
        estaReproduciendo,
        tiempoActual,
        duracionTotal,
        aleatorio,
        reproducirCancion,
        alternarPlayPause,
        siguienteCancion,
        anteriorCancion,
        buscarTiempo,
        alternarAleatorio,
        reproducirAleatorioTotal,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};


export const usePlayer = (): PlayerContextProps => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer debe usarse dentro de un PlayerProvider');
  }
  return context;
};