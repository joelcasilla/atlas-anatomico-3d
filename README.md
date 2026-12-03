# Atlas Anatómico Humano 3D

<p align="center">
  <strong>Visor interactivo de anatomía humana 3D multi-cuerpo (Hombre · Mujer · Niño), degradado independiente por capas, fisiología GPU en vivo (8 sistemas) y atlas clínico 4D de 38 patologías</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5.7" />
  <img src="https://img.shields.io/badge/Three.js-WebGL2%20%7C%20GLSL3-0EA5E9" alt="Three.js WebGL2 GLSL3" />
  <img src="https://img.shields.io/badge/Perfiles-Hombre%20%C2%B7%20Mujer%20%C2%B7%20Ni%C3%B1o-EC4899" alt="Perfiles Hombre Mujer Niño" />
  <img src="https://img.shields.io/badge/Fisiolog%C3%ADa%203D-8%20sistemas%20en%20vivo-22C55E" alt="Fisiología 3D 8 sistemas" />
  <img src="https://img.shields.io/badge/Patolog%C3%ADas-38%20%7C%204D%20en%20vivo-F43F5E" alt="38 Patologías 4D" />
  <img src="https://img.shields.io/badge/Idiomas-ES%20%C2%B7%20EN%20%C2%B7%20PT%20%C2%B7%20FR%20%C2%B7%20DE%20%C2%B7%20LA-10B981" alt="6 Idiomas" />
</p>

**Atlas Anatómico Humano 3D** es una aplicación web educativa de anatomía, fisiología dinámica y patología clínica construida con **React, TypeScript, Vite, Three.js y WebGL2 (GLSL3)** sobre el catálogo de [`@authorod/svitylo-3d-anatomy-atlas`](https://github.com/authorOd/3d-anatomy-atlas). Permite explorar **~4.484 estructuras anatómicas reales** organizadas en **13 sistemas y capas** en **3 perfiles corporales** (**Hombre**, **Mujer** con órganos reproductores/mamarios 3D y **Niño** con alometría pediátrica), observar **animaciones fisiológicas 3D en tiempo real** con deformación orgánica en GPU y flujos hemodinámicos/neuronales/viscerales en **8 sistemas**, regular el **degradado (opacidad `0 %–100 %`) independiente por cada capa anatómica**, estudiar **38 enfermedades** (incluidas 4 femeninas y 2 pediátricas) con simulación 3D acoplada a **4 estadios evolutivos** y correlacionar la anatomía con **58 estudios reales de imagen médica** (TC, RM, radiografías, coronariografías, endoscopias e histopatología).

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

### 2. Atlas visual de 38 patologías y Evolución Clínica 4D

El módulo de **Patologías** integra **38 enfermedades** distribuidas en **13 sistemas corporales** (incluyendo 4 condiciones femeninas/materno-fetales y 2 pediátricas con auto-cambio de perfil corporal), con búsqueda instantánea por nombre, síntoma o código **ICD-11 (CIE-11)** y filtros rápidos por sistema.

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

### 5. Fisiología 3D en Vivo (8 sistemas), Patologías 4D acopladas y Control `Cuerpo XX%`

El motor WebGL2 fue extendido con un pipeline de **3 pasadas** (*Opaco → Efectos 3D con oclusión real → Rayos X translúcidos*) y **shaders GLSL3 en GPU** (`25 grupos anatómicos` y `55 uniforms`) alimentados por anclajes y trayectorias 3D reales extraídas de los GLB (`49 órganos`, `53 rutas`, `44 nodos corticales` y `58 ganglios`):

- **Sistema Circulatorio:** latido cardíaco fisiológico (*aurículas → ventrículos* con torsión apical), onda arterial pulsátil, flujo rojo oxigenado (`O₂`) y azul venoso (`CO₂`) por 19 arterias/venas y **monitor ECG en vivo** configurable (`45–160 LPM`).
- **Sistema Respiratorio:** expansión pulmonar tridimensional contenida dentro de la caja torácica, descenso del diafragma, apertura costal en *asa de balde* y flujo aéreo bidireccional (`O₂` cian / `CO₂` violeta) con medidor de volumen pulmonar (`8–32 RPM`).
- **Actividad Cerebral y Nerviosa:** **5 modos cognitivos** (*Global*, *Visión*, *Lenguaje — Broca y Wernicke*, *Motor* y *Memoria*), ondas EEG corticales por lóbulo, **conectoma sináptico 3D interno** e impulsos nerviosos por médula, pares craneales y extremidades.
- **Digestivo, Urinario, Endocrino, Linfático y Locomotor/Piel:** peristalsis GI con bilis/páncreas/vena porta; filtración glomerular, peristalsis ureteral y llenado/micción vesical; **4 ejes hormonales** (*Estrés HPA, Insulina, Tiroides, Circadiano*); drenaje linfático por 163 cadenas ganglionares; EMG isométrica, hematopoyesis en médula ósea y termorregulación cutánea.
- **Acoplamiento clínico 4D (38 / 38 patologías):** al abrir cualquier patología y cambiar entre `Estadio 0 → 3`, el modelo 3D refleja en tiempo real la alteración fisiopatológica (elevación ST en infarto, temblor auricular en FA, colapso pulmonar unilateral en neumotórax, silencio cortical + penumbra hipóxica en ACV, tormenta epiléptica >36 Hz, cálculo obstructivo en uréter izquierdo con caída de TFG, porosidad trabecular en osteoporosis, expansión uterina gestacional + latido fetal a 145 LPM, cortocircuito CIV pediátrico, etc.).

| Circulatorio en vivo (Latido + Flujo O₂/CO₂ + ECG) | Respiratorio en vivo (Pulmones + Diafragma + Flujo aéreo) |
| :---: | :---: |
| ![Fisiología 3D del Sistema Circulatorio con flujo arterial/venoso y ECG en vivo](docs/images/07-fisiologia-circulatorio.png) | ![Fisiología 3D del Sistema Respiratorio con expansión pulmonar contenida dentro de las costillas y flujo aéreo](docs/images/08-fisiologia-respiratorio.png) |

| Actividad Cerebral 3D (Modo Lenguaje · Broca/Wernicke + Conectoma) | Patología 4D Acoplada (Litiasis Renal · Cálculo izquierdo + TFG) |
| :---: | :---: |
| ![Actividad cerebral 3D en modo Lenguaje con ondas corticales, conectoma interno e impulsos nerviosos](docs/images/09-fisiologia-cerebro.png) | ![Patología 4D acoplada a fisiología 3D en Litiasis Renal estadio Irreversible con cálculo ureteral izquierdo y caída de TFG](docs/images/10-patologia-4d-fisiologia.png) |

---

### 6. Perfiles Corporales 3D (`Hombre · Mujer · Niño`) y Degradado Independiente por Capas

- **Morfología antropométrica y alometría pediátrica en GPU (`GLSL3`):** cambia al instante entre **Hombre (`1.74 m`)**, **Mujer (`1.63 m`, pelvis ginecoide, cintura/hombros estilizados y órganos femeninos 3D: útero, trompas, ovarios y glándulas mamarias)** y **Niño (`1.12 m`, proporción craneal pediátrica ~1:5, timo agrandado `+48 %`, cartílagos epifisarios de crecimiento y constantes vitales pediátricas `102 LPM / 24 RPM`)**. Todas las trayectorias de los 8 sistemas fisiológicos se adaptan automáticamente al perfil activo.
- **6 nuevas patologías femeninas y pediátricas con auto-cambio de cuerpo:** *Cáncer de Mama*, *Endometriosis y Miomas Uterinos*, *Síndrome de Ovario Poliquístico (SOP)*, *Embarazo — Fisiología Materno-Fetal* (con crecimiento uterino tridimensional 1.er → 3.er trimestre y pulso fetal), *Bronquiolitis Pediátrica (VRS)* y *Comunicación Interventricular (CIV Pediátrica)*.
- **Degradado independiente por capa anatómica (`0 %–100 %`):** dentro del menú **`Cuerpo XX% ▾`**, además del control global de cobertura, cada una de las 11 capas anatómicas posee su propio **deslizador de opacidad GPU** ordenado por profundidad anatómica (*esquelético → vísceras → muscular → piel*), permitiendo visualizar simultáneamente piel al `20 %`, musculatura al `45 %` y huesos/órganos/vasos al `100 %` sin artefactos de solapamiento.

| Perfil Mujer 3D (Pelvis ginecoide + capas translúcidas) | Perfil Niño Pediátrico 3D (Alometría + 102 LPM / 24 RPM en vivo) |
| :---: | :---: |
| ![Perfil anatómico femenino 3D con pelvis ginecoide y degradado translúcido de piel y musculatura](docs/images/12-cuerpo-femenino-3d.png) | ![Perfil anatómico pediátrico 3D con alometría infantil, placas de crecimiento y fisiología en vivo a 102 LPM y 24 RPM](docs/images/13-cuerpo-nino-pediatrico-3d.png) |

| Embarazo — Fisiología Materno-Fetal 4D (3.er Trimestre) | Degradado Independiente por Capas (Piel 20% + Muscular 45%) |
| :---: | :---: |
| ![Simulación 4D de Embarazo en 3.er trimestre con útero grávido 3D, pulso cardíaco fetal y adaptación fisiológica](docs/images/14-embarazo-fisiologia-materno-fetal.png) | ![Control interactivo de degradado independiente por capa anatómica con piel al 20%, muscular al 45% y esqueleto/órganos al 100%](docs/images/15-degradado-independiente-capas.png) |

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
<summary><strong>Ver catálogo completo de las 38 patologías incluidas (con códigos ICD-11)</strong></summary>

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
| **Reproductor (Mujer)** | Cáncer de Mama (Carcinoma Ductal) | `2C61` | Crónica |
| **Reproductor (Mujer)** | Endometriosis y Miomas Uterinos | `GA10` | Crónica |
| **Endocrino (Mujer)** | Síndrome de Ovario Poliquístico (SOP) | `5A80` | Crónica |
| **Reproductor (Mujer)** | Embarazo — Fisiología Materno-Fetal | `JA00` | Mecánica |
| **Respiratorio (Niño)** | Bronquiolitis Pediátrica (VRS) | `CA41` | Aguda |
| **Circulatorio (Niño)** | Comunicación Interventricular (CIV Pediátrica) | `LA88` | Mecánica |

</details>

---

## Arquitectura del proyecto

```text
atlas-anatomico-3d/
├── docs/images/                    # 15 capturas verificadas del README (anatomía, 4D, fisiología y multi-cuerpo)
├── scripts/
│   └── extract-physiology-anchors.mjs # Extractor offline de 49 órganos, 53 rutas y 102 nodos desde GLB
├── public/
│   ├── anatomy-data/               # Modelos GLB y manifiesto 3D (~96 MB, generados en npm install)
│   └── pathology-images/           # 58 estudios médicos reales locales con licencia abierta
├── src/
│   ├── App.tsx                     # Orquestador del visor WebGL2, multi-cuerpo, fisiología 3D, capas y patologías
│   ├── engine/
│   │   ├── atlas/                  # Motor WebGL2 extensible (AtlasViewer, AtlasRenderer 3-pass, opacidad por capa, GLSL3)
│   │   └── physiology/             # PhysiologyController, bodyMorph, BodyProfileOrgans, 8 efectos 3D y 38/38 perfiles 4D
│   ├── components/
│   │   ├── AnatomyTree.tsx         # Árbol jerárquico interactivo de ~4.484 nodos
│   │   ├── BodyProfileSelector.tsx # Selector global de perfil corporal (Hombre · Mujer · Niño)
│   │   ├── BodyCoverageControl.tsx # Control Cuerpo 0–100 % y degradado independiente por cada capa anatómica
│   │   ├── PhysiologyPanel.tsx     # Panel Fisiología 3D (8 sistemas, ECG/EEG/TFG, modos y presets)
│   │   ├── InspectorPanel.tsx      # Ficha anatómica, controles de disección y notas clínicas
│   │   ├── PathologyPanel.tsx      # Panel de patologías, evolución 4D con fisiología viva y lightbox
│   │   ├── PathologyDiagram.tsx    # Diagramas SVG interactivos comparativos por estadio
│   │   └── AttributionDialog.tsx   # Modal de créditos, licencias y atajos de teclado
│   ├── data/
│   │   ├── anatomySpanish.ts       # 13 sistemas, 10 láminas curadas, sinónimos y notas clínicas
│   │   ├── physiologyAnchors.json  # Coordenadas 3D exactas (órganos, vasos, vías, conectoma y ganglios)
│   │   ├── pathologies.ts          # Primer conjunto de 18 patologías clínicas
│   │   ├── extraPathologies.ts     # Ampliación con 14 patologías adicionales
│   │   ├── bodyProfilePathologies.ts # 6 patologías femeninas y pediátricas + progresiones 4D (total: 38)
│   │   ├── pathologyProgression.ts # Estadios 4D, tiempos, punto de no retorno y desenlaces
│   │   ├── extraProgression.ts     # Evolución clínica 4D de las patologías ampliadas
│   │   └── pathologyImages.ts      # Metadatos, descripciones y licencias de las 58 imágenes reales
│   ├── i18n/
│   │   ├── translations.ts         # Interfaz y etiquetas traducidas a ES, EN, PT, FR, DE y LA
│   │   ├── physiologyTranslations.ts # Traducciones de Fisiología 3D y telemetría clínica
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
