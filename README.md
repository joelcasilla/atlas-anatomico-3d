# Atlas Anatómico Humano 3D

<p align="center">
  <strong>Visor interactivo de anatomía humana completa en 3D y atlas visual de patologías para navegador</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5.7" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/WebGL2-4.484%20estructuras-0EA5E9" alt="WebGL2 4.484 estructuras" />
  <img src="https://img.shields.io/badge/Patolog%C3%ADas-32%20%7C%204%20estadios-F43F5E" alt="32 Patologías" />
  <img src="https://img.shields.io/badge/Idiomas-ES%20%C2%B7%20EN%20%C2%B7%20PT%20%C2%B7%20FR%20%C2%B7%20DE%20%C2%B7%20LA-10B981" alt="6 Idiomas" />
</p>

**Atlas Anatómico Humano 3D** es una aplicación web educativa de anatomía y patología clínica construida con **React, TypeScript, Vite y WebGL2** sobre el motor de [`@authorod/svitylo-3d-anatomy-atlas`](https://github.com/authorOd/3d-anatomy-atlas). Permite explorar **~4.484 estructuras anatómicas reales** organizadas en **13 sistemas y capas**, realizar disecciones interactivas en modo **Rayos X**, estudiar **32 enfermedades** a través de una línea de tiempo clínica de **4 estadios** y correlacionar la anatomía 3D directamente con **58 estudios reales de imagen médica** (TC, RM, radiografías, coronariografías, endoscopias e histopatología).

Funciona **100 % en el navegador**, sin backend externo ni telemetría, con interfaz y búsqueda en **6 idiomas** incluida *Terminologia Anatomica* en latín.

![Vista principal del Atlas Anatómico Humano 3D — Anatomía interna completa con 13 sistemas y controles 3D](docs/images/01-vista-principal.png)

---

## Recorrido visual y funcionalidades

### 1. Disección interactiva, Modo Rayos X e Inspector Clínico

Al seleccionar cualquier estructura directamente sobre el modelo 3D, desde el buscador o desde las **10 láminas de disección guiada**, el panel derecho despliega el **Inspector Anatómico**:

- **Nomenclatura trilingüe y lateralidad:** nombre en el idioma activo, nomenclatura oficial en latín (*Terminologia Anatomica*), equivalencia en inglés e indicador de lado (*Izquierdo / Derecho*).
- **Herramientas de disección inmediata:** aislar el órgano seleccionado, activar el **entorno en modo Rayos X** con transparencia regulable de `0 %` a `95 %`, encuadrar la cámara suavemente u ocultar capas estorbosas para acceder a estructuras profundas.
- **Ficha anatómica y clínica:** ruta jerárquica navegable (*breadcrumbs*), descripción anatómica, función fisiológica, relación clínica relevante, listado interactivo de subestructuras hijas y acceso directo a las patologías asociadas al sistema.

![Corazón enfocado en modo Rayos X al 82 % junto a las láminas guiadas y el Inspector Anatómico Clínico](docs/images/02-corazon-rayos-x.png)

---

### 2. Atlas visual de 32 patologías y Evolución Clínica 4D

El módulo de **Patologías** integra **32 enfermedades** distribuidas en **12 sistemas corporales**, con búsqueda instantánea por nombre, síntoma o código **ICD-11 (CIE-11)** y filtros rápidos por sistema.

Al abrir cualquier enfermedad, el visor 3D enfoca automáticamente el órgano afectado dentro de su contexto anatómico en **Rayos X** y muestra un panel clínico interactivo con:

- **Progresión temporal en 4 estadios (`Sano → Inicial → Avanzada → Irreversible`):** diagramas anatómicos vectoriales interactivos que ilustran los cambios macroscópicos y microscópicos en cada fase.
- **Reproducción automática (`Simular`):** recorre progresivamente los 4 estadios para comprender la evolución natural de la enfermedad.
- **Ventana temporal y gravedad:** clasifica cada estadio (*Estado basal*, *Reversible*, *Parcialmente reversible* o *Irreversible*) junto a su ventana clínica habitual.
- **Punto de no retorno y desenlace sin tratamiento:** explica con precisión fisiopatológica cuándo el daño tisular deja de ser reversible y las complicaciones graves potenciales en ausencia de intervención médica.
- **Estructuras 3D clicables:** permite saltar desde el panel patológico a cada estructura anatómica comprometida en el escenario 3D.

![Atlas de Patologías — Evolución Clínica 4D de ACV Isquémico (estadio Irreversible) sincronizada con el polígono de Willis en 3D](docs/images/03-evolucion-4d-acv.png)

---

### 3. Correlación con 58 imágenes clínicas reales y galería multi-modalidad

Cada patología cuenta con una pestaña de **Imagen Real** respaldada por **58 estudios médicos reales** almacenados localmente con licencia abierta (*Public Domain, CC0, CC BY, CC BY-SA*) procedentes de **Wikimedia Commons** y los institutos **NIH / NCI / NHLBI / NEI**:

- **Modalidades diagnósticas:** tomografía computarizada (TC), resonancia magnética (RM), radiografías simples, coronariografías, angio-TC, endoscopias digestivas, fondo de ojo, dermatoscopia e histopatología.
- **Carrusel multi-imagen y visor ampliable (*lightbox*):** alterna entre distintas vistas o modalidades (por ejemplo, TC abdominal axial + anatomía 3D o radiografía + histología) y amplía cualquier estudio a pantalla completa con pie de foto descriptivo y atribución verificable.
- **Protección visual opcional:** filtro difuminado configurable para fotografías endoscópicas o anatómicas sensibles.

| Resonancia Magnética Lumbar T2 + Disco 3D (Hernia Discal) | Galería Multi-Imagen · TC Abdominal Axial (Apendicitis Aguda) |
| :---: | :---: |
| ![Imagen Real RM Lumbar T2 sincronizada con el disco intervertebral L4–L5 en 3D](docs/images/04-imagen-real-rm-lumbar.png) | ![Galería multi-imagen de Apendicitis Aguda con TC abdominal axial real y estructura 3D](docs/images/05-galeria-multimagen-apendicitis.png) |

---

### 4. Árbol anatómico completo (4.484 nodos), Neuroanatomía y 6 idiomas

Para el estudio sistemático en profundidad, el atlas combina tres herramientas complementarias:

- **Árbol jerárquico navegable:** recorre los **4.484 nodos** del catálogo oficial desde sistemas principales hasta vasos, nervios, fascias y subestructuras finas, con control individual de visibilidad y selección.
- **Buscador instantáneo multilingüe (`/`):** encuentra órganos, huesos, músculos, nervios o arterias escribiendo términos comunes, sinónimos o nomenclatura latina.
- **Soporte en 6 idiomas en tiempo real:** cambia al instante toda la interfaz, los nombres anatómicos, las notas clínicas y el atlas de patologías entre **Español (`ES`)**, **English (`EN`)**, **Português (`PT`)**, **Français (`FR`)**, **Deutsch (`DE`)** y **Latina — *Terminologia Anatomica* (`LA`)**.

![Encéfalo, globos oculares y pares craneales en 3D junto al árbol anatómico jerárquico de 4.484 nodos e inspector clínico](docs/images/06-encefalo-arbol.png)

---

## Cobertura anatómica y clínica

### 13 sistemas y capas 3D

| Sistema / Capa | Nombre latino (*TA*) | Ejemplos de estructuras incluidas |
| --- | --- | --- |
| **Sistema Nervioso y Sentidos** | *Systema nervosum et organa sensuum* | Encéfalo, hemisferios, cerebelo, tronco encefálico, médula espinal, 12 pares craneales, plexos, globo ocular y oído |
| **Sistema Circulatorio** | *Systema cardiovasculare* | Corazón (cámaras y válvulas), arterias coronarias, aorta y ramas sistémicas, vasos pulmonares y retorno venoso |
| **Sistema Respiratorio** | *Systema respiratorium* | Cavidad nasal, laringe, tráquea, árbol bronquial, pulmones y pleura torácica |
| **Sistema Esquelético** | *Systema skeletale* | Cráneo, columna vertebral, caja torácica, cintura escapular/pélvica, extremidades y arcadas dentarias |
| **Sistema Digestivo** | *Systema digestorium* | Esófago, estómago, hígado, vesícula biliar, páncreas, intestino delgado, colon y cavidad abdominopélvica |
| **Sistema Urinario** | *Systema urinarium* | Riñones izquierdo y derecho, uréteres y vejiga urinaria |
| **Sistema Endocrino** | *Glandulae endocrinae* | Hipófisis, glándula pineal, tiroides, paratiroides y glándulas suprarrenales |
| **Sistema Linfático e Inmune** | *Organa lymphoidea* | Timo, bazo y cadenas ganglionares linfáticas |
| **Sistema Muscular** | *Systema musculare* | Más de 650 músculos esqueléticos y fascias de cabeza, cuello, tronco y extremidades |
| **Articulaciones y Ligamentos** | *Juncturae et ligamenta* | Discos intervertebrales, cápsulas articulares, meniscos y complejos ligamentarios |
| **Sistema Reproductor** | *Systemata genitalia* | Estructuras reproductoras y órganos pélvicos asociados |
| **Piel y Regiones Corporales** | *Regiones corporis humani* | Envoltura superficial dividida en regiones topográficas corporales |
| **Inserciones Musculares** | *Insertiones musculorum* | Capa de estudio avanzado con orígenes e inserciones óseas |

### 10 láminas de disección guiada

1. **Anatomía Interna Completa** *(vista inicial recomendada)* — esqueleto, nervioso, circulatorio, respiratorio y vísceras.
2. **Cuerpo Humano Completo (100 %)** — carga íntegra de las ~4.484 estructuras, incluida piel y musculatura.
3. **Sistema Nervioso (SNC + SNP)** — encéfalo, médula espinal, pares craneales y red periférica.
4. **Sistema Circulatorio** — corazón, aorta, arterias sistémicas y sistema venoso.
5. **Sistema Respiratorio** — pulmones, árbol traqueobronquial, laringe y pleura.
6. **Corazón en Rayos X** — corazón enfocado dentro de su entorno torácico translúcido al 82 %.
7. **Encéfalo y Pares Craneales** — cerebro, cerebelo, tronco encefálico, 12 pares craneales y vías ópticas.
8. **Complejo Cardiopulmonar** — integración anatómica de corazón, grandes vasos y pulmones.
9. **Aparato Locomotor** — esqueleto completo, articulaciones y musculatura.
10. **Vísceras Abdominales** — digestivo, urinario, glándulas endocrinas y bazo.

<details>
<summary><strong>Ver catálogo completo de las 32 patologías incluidas (con códigos ICD-11)</strong></summary>

| Sistema | Patología | Código ICD-11 | Tipo |
| --- | --- | :---: | :---: |
| **Nervioso** | ACV Isquémico (Ictus) | `8B11` | Aguda |
| **Nervioso** | Enfermedad de Alzheimer | `8A20` | Degenerativa |
| **Nervioso** | Hernia Discal Lumbar y Ciática | `FA80` | Mecánica |
| **Nervioso** | Esclerosis Múltiple | `8A40` | Degenerativa |
| **Nervioso** | Glioblastoma / Tumor Cerebral | `2A00` | Aguda |
| **Circulatorio** | Infarto Agudo de Miocardio | `BA41` | Aguda |
| **Circulatorio** | Aneurisma de Aorta Abdominal | `BD50` | Crónica |
| **Circulatorio** | Tromboembolismo Pulmonar (TEP) | `BB00` | Aguda |
| **Circulatorio** | Insuficiencia Cardíaca Congestiva | `BD10` | Crónica |
| **Circulatorio** | Fibrilación Auricular | `BC81` | Crónica |
| **Respiratorio** | EPOC y Enfisema Pulmonar | `CA22` | Crónica |
| **Respiratorio** | Asma Bronquial | `CA23` | Crónica |
| **Respiratorio** | Neumonía Bacteriana Lobar | `CA40` | Aguda |
| **Respiratorio** | Cáncer de Pulmón (Carcinoma Broncogénico) | `2C25` | Crónica |
| **Respiratorio** | Neumotórax (Colapso Pulmonar) | `CB21` | Aguda |
| **Respiratorio** | Derrame Pleural | `CB27` | Aguda |
| **Digestivo** | Cirrosis Hepática | `DB93` | Crónica |
| **Digestivo** | Úlcera Péptica Gástrica | `DA60` | Crónica |
| **Digestivo** | Colelitiasis (Cálculos Biliares) | `DC11` | Mecánica |
| **Digestivo** | Apendicitis Aguda | `DB10` | Aguda |
| **Digestivo** | Enfermedad de Crohn | `DD70` | Crónica |
| **Digestivo** | Pancreatitis Aguda | `DC31` | Aguda |
| **Urinario** | Litiasis Renal (Cálculos Renales) | `GB70` | Mecánica |
| **Urinario** | Enfermedad Renal Crónica (ERC) | `GB61` | Degenerativa |
| **Esquelético** | Osteoporosis | `FB83` | Degenerativa |
| **Articulaciones** | Artrosis de Rodilla (Osteoartritis) | `FA01` | Degenerativa |
| **Articulaciones** | Artritis Reumatoide | `FA20` | Crónica |
| **Muscular** | Desgarro del Manguito Rotador | `FB53` | Mecánica |
| **Endocrino** | Bocio y Nódulo Tiroideo | `5A01` | Crónica |
| **Endocrino** | Diabetes Mellitus y Microangiopatía | `5A11` | Crónica |
| **Linfático** | Linfoma y Linfadenopatía | `2A80` | Crónica |
| **Tegumentario** | Melanoma Cutáneo | `2C30` | Crónica |

</details>

---

## Arquitectura del proyecto

```text
atlas-anatomico-3d/
├── docs/images/                    # Capturas de pantalla del README
├── public/
│   ├── anatomy-data/               # Modelos GLB y manifiesto 3D (~96 MB, generados en npm install)
│   └── pathology-images/           # 58 estudios médicos reales locales con licencia abierta
├── src/
│   ├── App.tsx                     # Orquestador del visor WebGL2, barra superior, sidebar y cámara
│   ├── components/
│   │   ├── AnatomyTree.tsx         # Árbol jerárquico interactivo de ~4.484 nodos
│   │   ├── InspectorPanel.tsx      # Ficha anatómica, controles de disección y notas clínicas
│   │   ├── PathologyPanel.tsx      # Panel de patologías, evolución 4D, carrusel y lightbox
│   │   ├── PathologyDiagram.tsx    # Diagramas SVG interactivos comparativos por estadio
│   │   └── AttributionDialog.tsx   # Modal de créditos, licencias y atajos de teclado
│   ├── data/
│   │   ├── anatomySpanish.ts       # 13 sistemas, 10 láminas curadas, sinónimos y notas clínicas
│   │   ├── pathologies.ts          # Primer conjunto de 18 patologías clínicas
│   │   ├── extraPathologies.ts     # Ampliación con 14 patologías adicionales (total: 32)
│   │   ├── pathologyProgression.ts # Estadios 4D, tiempos, punto de no retorno y desenlaces
│   │   ├── extraProgression.ts     # Evolución clínica 4D de las patologías ampliadas
│   │   └── pathologyImages.ts      # Metadatos, descripciones y licencias de las 58 imágenes reales
│   ├── i18n/
│   │   ├── translations.ts         # Interfaz y etiquetas traducidas a ES, EN, PT, FR, DE y LA
│   │   ├── pathologyTranslations.ts# Traducciones de patologías y estadios clínicos
│   │   └── helpers.ts              # Resolución de idioma, etiquetas y búsqueda multilingüe
│   └── styles/
│       └── atlas.css               # Sistema de diseño oscuro de alta precisión y diseño responsivo
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Requisitos, instalación y desarrollo

### Requisitos previos

- **Node.js 18+** y **npm**
- Navegador moderno con soporte para **WebGL2** (Chrome, Edge, Firefox o Safari recientes)

### Puesta en marcha local

```bash
git clone https://github.com/joelcasilla/atlas-anatomico-3d.git
cd atlas-anatomico-3d
npm install
npm run dev
```

> **Nota sobre los modelos 3D (`public/anatomy-data/`):** Los archivos binarios GLB (~96 MB) no se suben a Git para mantener el repositorio ligero y rápido de clonar. Al ejecutar `npm install`, el script `postinstall` ejecuta automáticamente `svitylo-anatomy export-assets public/anatomy-data --prune` y extrae la geometría 3D compatible desde el paquete npm instalado.

### Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo local con recarga instantánea (Vite) |
| `npm run build` | Ejecuta la verificación estricta de TypeScript (`tsc -b`) y genera el bundle en `dist/` |
| `npm run preview` | Sirve localmente el build de producción para verificación previa al despliegue |
| `npm run export-assets` | Exporta o actualiza manualmente los modelos 3D en `public/anatomy-data/` |

---

## Controles 3D y atajos de teclado

| Acción | Control / Atajo |
| --- | --- |
| **Rotar modelo 3D** | Arrastrar con clic izquierdo |
| **Desplazar cámara (Pan)** | Arrastrar con clic derecho |
| **Acercar / Alejar (Zoom)** | Rueda del ratón o pellizco en trackpad |
| **Seleccionar estructura** | Clic izquierdo sobre cualquier órgano, hueso, vaso o nervio |
| **Cambiar ángulo estándar** | Botones `Ant.`, `Post.`, `Izq.`, `Der.`, `Sup.`, `Inf.` y `Encuadrar` |
| **Ajustar modo Rayos X** | Control deslizante `Rayos X` (`0 % – 95 %`) en la barra inferior |
| **Alternar calidad gráfica** | Botón `HD` / `Ligero` (`standard` vs. `economy`) |
| **Búsqueda rápida** | Tecla `/` |
| **Limpiar selección / cerrar diálogo** | Tecla `Esc` |

---

## Atribución, licencias y aviso educativo

- **Motor WebGL2 y catálogo anatómico:** basados en [Svitylo 3D Anatomy Atlas](https://github.com/authorOd/3d-anatomy-atlas) (`CPAL-1.0`, © authorOd).
- **Geometría 3D humana:** derivada del proyecto abierto [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) (`CC BY-SA 4.0`) y **BodyParts3D / Anatomography** (© The Database Center for Life Science, `CC BY-SA 2.1 Japan`).
- **Imágenes clínicas reales (`public/pathology-images/`):** 58 estudios de imagenología e histopatología procedentes de **Wikimedia Commons** y **NIH / NCI / NHLBI / NEI** bajo licencias abiertas (*Public Domain, CC0, CC BY, CC BY-SA*), con atribución y enlace de origen individual tanto en la interfaz como en [src/data/pathologyImages.ts](src/data/pathologyImages.ts).

> **Aviso:** Esta aplicación tiene fines estrictamente educativos, académicos e informativos. No sustituye la evaluación, el diagnóstico ni el tratamiento de un profesional de la salud.
