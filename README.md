# Atlas Anatómico Humano 3D

Visor interactivo de anatomía humana en 3D para navegador, desarrollado con React, TypeScript, Vite y el motor WebGL2 de `@authorod/svitylo-3d-anatomy-atlas`.

## Características

- **Exploración 3D interactiva (WebGL2):** rotación, desplazamiento (pan), zoom, vistas estándar y modos de calidad (`standard` / `economy`).
- **Interfaz en español:** sistemas anatómicos, láminas curadas, árbol jerárquico de estructuras e inspector detallado con terminología en español y latín.
- **Búsqueda rápida:** búsqueda instantánea de órganos y estructuras anatómicas (atajo `/`).
- **Aislamiento y transparencia:** aísla estructuras específicas, ajusta la transparencia del entorno o muestra/oculta sistemas completos.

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

Uso educativo e informativo; no sustituye diagnóstico médico.
