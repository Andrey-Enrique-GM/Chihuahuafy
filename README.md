# Chihuahuafy 🎶

**Chihuahuafy** es una aplicación móvil enfocada en **Android** para administrar y reproducir tu *biblioteca de audio local* de forma **100% offline**, desarrollada con **Ionic + Capacitor** utilizando el framework **React** (TypeScript) bajo una arquitectura local-first.

---

## Características y módulos incluidos

- **Importación local no destructiva (`Tu Música` / `/tab1`):** Escaneo e importación de carpetas de audio locales (`.mp3`, `.wav`, `.m4a`, `.ogg`, `.flac`, `.aac`) directamente desde el dispositivo o navegador, indexando las pistas dentro de la aplicación sin mover, duplicar ni modificar los archivos originales.
- **Edición manual de metadatos:** Personalización interna del **título**, **artista**, **álbum** y **portada** (seleccionando una imagen desde el dispositivo o mediante URL) para aquellas canciones descargadas que no cuentan con etiquetas previas, conservando intacto el archivo físico.
- **Reproductor global y controles:** Mini-reproductor flotante persistente entre pestañas con barra de progreso interactiva, controles de reproducción (*Play/Pause*, *Next*, *Back*), modo aleatorio (*Shuffle*) y acceso rápido a favoritos.
- **Búsqueda y descubrimiento local (`Buscar` / `/tab2`):** Filtrado instantáneo e insensible a acentos por título, artista, álbum o nombre de archivo, acompañado de etiquetas dinámicas de filtro rápido por artista.
- **Gestión de Playlists virtuales (`Playlists` / `/tab3`):** Creación de playlists personalizadas, lista predeterminada **"Tus Me Gusta"**, asignación o eliminación de pistas en múltiples listas sin afectar el almacenamiento del teléfono y eliminación de playlists creadas por el usuario.

---

## Arquitectura y almacenamiento local

A diferencia de las plataformas de streaming en la nube, **Chihuahuafy** opera de manera autónoma en el dispositivo mediante una arquitectura modular en `src/`:

1. `models/audio.types.ts` — Definición de interfaces para pistas locales (`CancionLocal`) y listas virtuales (`PlaylistLocal`).
2. `services/scanner.service.ts` — Escáner híbrido que utiliza `@capacitor/filesystem` en Android y la API de selección de directorios en navegador web, generando identificadores estables por archivo.
3. `services/storage.service.ts` — Persistencia local mediante `@capacitor/preferences` para guardar metadatos personalizados, biblioteca indexada y playlists virtuales.
4. `context/PlayerContext.tsx` — Estado global de reproducción, cola dinámica, modo aleatorio y sincronización en tiempo real entre vistas.
5. `components/` & `pages/` — Interfaz construida con componentes nativos de Ionic (`Tab1`, `Tab2`, `Tab3`, `MiniPlayer` y `ControlesLista`).

---

## Requisitos previos

- [Node.js](https://nodejs.org/) (v18 o superior) y `npm`.
- [Ionic CLI](https://ionicframework.com/docs/cli) instalado globalmente (`npm install -g @ionic/cli`).
- [Android Studio](https://developer.android.com/studio) con Android SDK configurado (para compilar y generar el APK en Android).

---

## Configuración e instalación

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/Andrey-Enrique-GM/Chihuahuafy
   cd Chihuahuafy
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Ejecutar en entorno de desarrollo (Navegador):**
   ```bash
   ionic serve
   ```
   Abre tu navegador en `http://localhost:8100`.

---

## Compilación para Android con Capacitor

1. **Construir la aplicación web de producción:**
   ```bash
   npm run build
   ```

2. **Agregar y sincronizar la plataforma Android:**
   ```bash
   npx cap add android
   npx cap sync android
   ```

3. **Abrir en Android Studio para probar o generar el APK:**
   ```bash
   npx cap open android
   ```

---

## Salu2
Chihuahua!