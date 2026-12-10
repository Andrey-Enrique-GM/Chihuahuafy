export interface CancionLocal {
  id: string;               // Identificador único generado a partir de la ruta/nombre del archivo
  nombreArchivo: string;    // Ej: "this_fffire.mp3" (nunca cambia)
  rutaOriginal: string;     // Ruta o URI en el dispositivo para reproducirla sin moverla
  titulo: string;           // Por defecto: el nombre del archivo sin ".mp3" (editable)
  artista: string;          // Por defecto: "Artista desconocido" (editable)
  album: string;            // Por defecto: "Álbum desconocido" (editable)
  portadaUrl: string;       // Por defecto: "" (si está vacío, muestra una imagen genérica; editable)
  duracion: number;         // Duración en segundos
  fechaAgregada: string;    // Fecha en que se importó a la app
}


export interface PlaylistLocal {
  id: string;
  nombre: string;
  esFavoritos?: boolean;    // Para identificar "Tus Me Gusta" y evitar que se borre
  cancionesIds: string[];   // Solo guarda los IDs de las canciones; los archivos reales siguen intactos
  fechaCreacion: string;
}
