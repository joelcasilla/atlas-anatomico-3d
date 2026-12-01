# Atlas Anatómico Humano 3D

Visor interactivo de anatomía humana completa en 3D y atlas visual de patologías para navegador, desarrollado con React, TypeScript, Vite y el motor WebGL2 de `@authorod/svitylo-3d-anatomy-atlas` (~4.484 estructuras anatómicas reales).

![Vista principal del Atlas Anatómico Humano 3D](docs/images/01-vista-principal.png)

## Características principales

- **Cuerpo humano completo en 3D (WebGL2):** 13 sistemas y capas anatómicas (*Nervioso, Circulatorio, Respiratorio, Esquelético, Muscular, Digestivo, Urinario, Endocrino, Linfático, Articulaciones, Reproductor, Tegumentario e Inserciones*) con rotación, pan, zoom, 6 vistas estándar y calidad **HD / Ligero**.
- **Atlas visual de 32 patologías con evolución en 4 estadios:**
  - Progresión interactiva **Sano → Inicial → Avanzada → Irreversible** con simulación automática (`Simular`), diagramas anatómicos comparativos, ventana temporal, **punto de no retorno** y **posible desenlace final sin tratamiento**.
  - Sincronización directa con el cuerpo 3D en modo Rayos X enfocando las estructuras exactas afectadas.
  - Buscador instantáneo de enfermedades por nombre, síntoma o código **ICD-11**, y filtro por los 12 sistemas.
- **Galerías de imágenes clínicas reales (58 estudios locales con licencia abierta):**
  - TC, RM, radiografías, coronariografías, angio-TC, endoscopias, fondo de ojo e histopatología real procedente de Wikimedia Commons y NIH (*Public Domain, CC0, CC BY, CC BY-SA*).
  - Carrusel multi-imagen con miniaturas por modalidad, **visor ampliable (lightbox)** a pantalla completa y filtro difuminado opcional para fotografías anatómicas/endoscópicas sensibles.
- **Soporte multiidioma (6 idiomas):** selector en tiempo real para **Español (`ES`), English (`EN`), Português (`PT`), Français (`FR`), Deutsch (`DE`) y Latina — *Terminologia Anatomica* (`LA`)**, incluyendo búsqueda multilingüe (atajo `/`).
- **Disección interactiva:** aislamiento de órganos, modo **Rayos X** regulable (0–95%), ocultación por capas y 10 láminas guiadas.

## Capturas

| Corazón en Rayos X e Inspector Clínico | Evolución 4D (Estado Irreversible · ACV) |
| :---: | :---: |
| ![Corazón en Rayos X](docs/images/02-corazon-rayos-x.png) | ![Evolución 4D ACV Isquémico](docs/images/03-evolucion-4d-acv.png) |

| Imagen Clínica Real (RM Lumbar T2 + 3D) | Galería Multi-Imagen (32 Patologías · TC Real) |
| :---: | :---: |
| ![Imagen Real RM Lumbar](docs/images/04-imagen-real-rm-lumbar.png) | ![Galería Multi-Imagen Apendicitis](docs/images/05-galeria-multimagen-apendicitis.png) |

## Requisitos

- Node.js 18+ y npm
- Navegador compatible con WebGL2

## Instalación y desarrollo

```bash
git clone https://github.com/joelcasilla/atlas-anatomico-3d.git
cd atlas-anatomico-3d
npm install
npm run dev
```

> **Nota sobre los modelos 3D:** La carpeta `public/anatomy-data/` (~96 MB) no se incluye en el repositorio y se genera automáticamente durante `npm install` mediante el script `postinstall` (`npm run export-assets`).

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo de Vite |
| `npm run build` | Verifica tipos con TypeScript y genera el bundle de producción en `dist/` |
| `npm run preview` | Previsualiza el build de producción |
| `npm run export-assets` | Exporta los modelos 3D y metadatos anatómicos a `public/anatomy-data/` |

## Atajos de teclado y controles

- **Rotar cuerpo:** Arrastrar clic izquierdo
- **Desplazar (Pan):** Arrastrar clic derecho
- **Zoom:** Rueda del ratón / pellizco
- **Seleccionar órgano:** Clic izquierdo
- **Buscar estructura:** `/`
- **Limpiar selección:** `Esc`

## Atribución y licencias

- Motor WebGL2 y catálogo de estructuras basados en [Svitylo 3D Anatomy Atlas](https://github.com/authorOd/3d-anatomy-atlas) (`CPAL-1.0`, © authorOd).
- Geometría 3D derivada de [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) (`CC BY-SA 4.0`) y **BodyParts3D / Anatomography** (© The Database Center for Life Science, `CC BY-SA 2.1 Japan`).
- Imágenes clínicas reales en `public/pathology-images/` procedentes de **Wikimedia Commons** y **NIH / NCI / NHLBI / NEI** bajo licencias abiertas (*Public Domain, CC0, CC BY, CC BY-SA*) con atribución individual en la interfaz y en [src/data/pathologyImages.ts](src/data/pathologyImages.ts).

Uso educativo e informativo; no sustituye evaluación ni diagnóstico médico profesional.
