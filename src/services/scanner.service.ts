import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { CancionLocal } from '../models/audio.types';
import { StorageService } from './storage.service';

const EXTENSIONES_AUDIO = ['.mp3', '.wav', '.m4a', '.ogg', '.flac', '.aac'];


// Genera un ID único basado en el nombre del archivo
function generarIdEstable(nombreArchivo: string): string {
  return `song-${btoa(encodeURIComponent(nombreArchivo)).replace(/[^a-zA-Z0-9]/g, '')}`;
}


// Función auxiliar para quitar la extensión (.mp3) y limpiar guiones bajos
function limpiarNombreArchivo(nombreArchivo: string): string {
  const sinExtension = nombreArchivo.replace(/\.[^/.]+$/, '');
  return sinExtension.replace(/_/g, ' ').trim();
}


// Verifica si el archivo es de audio válido
function esArchivoAudio(nombreArchivo: string): boolean {
  const lower = nombreArchivo.toLowerCase();
  return EXTENSIONES_AUDIO.some((ext) => lower.endsWith(ext));
}


export const ScannerService = {
  /**
   * Abre el selector de carpeta en navegador (PC) y procesa los archivos de audio
   * sin modificarlos ni subirlos a ningún servidor.
   */
  importarDesdeNavegador(): Promise<CancionLocal[]> {
    return new Promise((resolve, reject) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.setAttribute('webkitdirectory', '');
      input.setAttribute('directory', '');
      input.multiple = true;

      input.onchange = async (event: Event) => {
        const target = event.target as HTMLInputElement;
        const archivos = target.files;

        if (!archivos || archivos.length === 0) {
          resolve(await StorageService.obtenerCanciones());
          return;
        }

        try {
          const cancionesPrevias = await StorageService.obtenerCanciones();
          const mapaPrevias = new Map(
            cancionesPrevias.map((c) => [c.nombreArchivo, c])
          );

          const nuevasCanciones: CancionLocal[] = [];

          for (let i = 0; i < archivos.length; i++) {
            const archivo = archivos[i];
            if (!esArchivoAudio(archivo.name)) continue;

            const rutaVirtual = archivo.webkitRelativePath || archivo.name;
            const urlReproduccion = URL.createObjectURL(archivo);
            const existente = mapaPrevias.get(archivo.name);

            if (existente) {
              // Conserva título, artista, álbum y portada que el usuario ya editó
              nuevasCanciones.push({
                ...existente,
                rutaOriginal: urlReproduccion,
              });
            } else {
              // Valores genéricos por defecto (editables luego por el usuario)
              nuevasCanciones.push({
                id: generarIdEstable(archivo.name),
                nombreArchivo: archivo.name,
                rutaOriginal: urlReproduccion,
                titulo: limpiarNombreArchivo(archivo.name),
                artista: 'Artista desconocido',
                album: 'Álbum desconocido',
                portadaUrl: '',
                duracion: 0,
                fechaAgregada: new Date().toISOString(),
              });
            }
          }

          await StorageService.guardarCanciones(nuevasCanciones);
          resolve(nuevasCanciones);
        } catch (error) {
          reject(error);
        }
      };

      input.click();
    });
  },


  // Escanea la carpeta Music del dispositivo Android/iOS usando Capacitor Filesystem
  async importarDesdeDispositivoNativo(subcarpeta: string = ''): Promise<CancionLocal[]> {
    // Solicita permisos de almacenamiento en Android
    const permisos = await Filesystem.requestPermissions();
    if (permisos.publicStorage !== 'granted') {
      throw new Error('Permiso de lectura de archivos denegado por el usuario.');
    }

    const resultado = await Filesystem.readdir({
      path: subcarpeta,
      directory: Directory.ExternalStorage,
    });

    const cancionesPrevias = await StorageService.obtenerCanciones();
    const mapaPrevias = new Map(
      cancionesPrevias.map((c) => [c.nombreArchivo, c])
    );

    const cancionesDetectadas: CancionLocal[] = [];

    for (let i = 0; i < resultado.files.length; i++) {
      const item = resultado.files[i];
      if (item.type === 'file' && esArchivoAudio(item.name)) {
        const uriConvertida = Capacitor.convertFileSrc(item.uri);
        const existente = mapaPrevias.get(item.name);

        if (existente) {
          cancionesDetectadas.push({
            ...existente,
            rutaOriginal: uriConvertida,
          });
        } else {
          cancionesDetectadas.push({
            id: generarIdEstable(item.name),
            nombreArchivo: item.name,
            rutaOriginal: uriConvertida,
            titulo: limpiarNombreArchivo(item.name),
            artista: 'Artista desconocido',
            album: 'Álbum desconocido',
            portadaUrl: '',
            duracion: 0,
            fechaAgregada: new Date().toISOString(),
          });
        }
      }
    }

    await StorageService.guardarCanciones(cancionesDetectadas);
    return cancionesDetectadas;
  },


  // Método unificado que detecta automáticamente si estás en celular o navegador
  async seleccionarEImportarCarpeta(rutaNativa: string = 'Music'): Promise<CancionLocal[]> {
    if (Capacitor.isNativePlatform()) {
      return await this.importarDesdeDispositivoNativo(rutaNativa);
    } else {
      return await this.importarDesdeNavegador();
    }
  },
};