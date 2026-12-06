import { Preferences } from '@capacitor/preferences';
import { CancionLocal, PlaylistLocal } from '../models/audio.types';

const KEYS = {
  CANCIONES: 'chihuahuafy_canciones',
  PLAYLISTS: 'chihuahuafy_playlists',
};



export const StorageService = {
  // ================= CANCIONES =================

  async obtenerCanciones(): Promise<CancionLocal[]> {
    const { value } = await Preferences.get({ key: KEYS.CANCIONES });
    return value ? JSON.parse(value) : [];
  },


  async guardarCanciones(canciones: CancionLocal[]): Promise<void> {
    await Preferences.set({
      key: KEYS.CANCIONES,
      value: JSON.stringify(canciones),
    });
  },


  // Permite al usuario editar título, artista, álbum o portada sin alterar el archivo real
  async actualizarMetadatosCancion(
    id: string,
    cambios: Partial<Pick<CancionLocal, 'titulo' | 'artista' | 'album' | 'portadaUrl'>>
  ): Promise<CancionLocal[]> {
    const canciones = await this.obtenerCanciones();
    const actualizadas = canciones.map((cancion) =>
      cancion.id === id ? { ...cancion, ...cambios } : cancion
    );
    await this.guardarCanciones(actualizadas);
    return actualizadas;
  },



  // ================= PLAYLISTS =================

  async obtenerPlaylists(): Promise<PlaylistLocal[]> {
    const { value } = await Preferences.get({ key: KEYS.PLAYLISTS });
    if (value) {
      return JSON.parse(value);
    }

    // Si es la primera vez que abre la app, crea el album "Tus Me Gusta" por defecto
    const playlistInicial: PlaylistLocal[] = [
      {
        id: 'playlist-favoritos',
        nombre: 'Tus Me Gusta',
        esFavoritos: true,
        cancionesIds: [],
        fechaCreacion: new Date().toISOString(),
      },
    ];
    await this.guardarPlaylists(playlistInicial);
    return playlistInicial;
  },


  async guardarPlaylists(playlists: PlaylistLocal[]): Promise<void> {
    await Preferences.set({
      key: KEYS.PLAYLISTS,
      value: JSON.stringify(playlists),
    });
  },


  async crearPlaylist(nombre: string): Promise<PlaylistLocal[]> {
    const playlists = await this.obtenerPlaylists();
    const nueva: PlaylistLocal = {
      id: `pl-${Date.now()}`,
      nombre: nombre.trim(),
      esFavoritos: false,
      cancionesIds: [],
      fechaCreacion: new Date().toISOString(),
    };
    const actualizadas = [...playlists, nueva];
    await this.guardarPlaylists(actualizadas);
    return actualizadas;
  },


  async eliminarPlaylist(playlistId: string): Promise<PlaylistLocal[]> {
    const playlists = await this.obtenerPlaylists();
    // Protege "Tus Me Gusta" para que no pueda eliminarse
    const actualizadas = playlists.filter(
      (pl) => pl.id !== playlistId || pl.esFavoritos
    );
    await this.guardarPlaylists(actualizadas);
    return actualizadas;
  },


  async agregarCancionAPlaylist(playlistId: string, cancionId: string): Promise<PlaylistLocal[]> {
    const playlists = await this.obtenerPlaylists();
    const actualizadas = playlists.map((pl) => {
      if (pl.id === playlistId && !pl.cancionesIds.includes(cancionId)) {
        return { ...pl, cancionesIds: [...pl.cancionesIds, cancionId] };
      }
      return pl;
    });
    await this.guardarPlaylists(actualizadas);
    return actualizadas;
  },


  async quitarCancionDePlaylist(playlistId: string, cancionId: string): Promise<PlaylistLocal[]> {
    const playlists = await this.obtenerPlaylists();
    const actualizadas = playlists.map((pl) => {
      if (pl.id === playlistId) {
        return {
          ...pl,
          cancionesIds: pl.cancionesIds.filter((id) => id !== cancionId),
        };
      }
      return pl;
    });
    await this.guardarPlaylists(actualizadas);
    return actualizadas;
  },
};