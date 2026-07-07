# Dog Leveling — MVP Android/Expo

App personal tipo “Duolingo + Solo Leveling” para entrenar obediencia básica canina con progresión por mundos, criterios, estrellas, estadísticas y videos.

## Qué incluye este MVP

- Onboarding para crear el perro: nombre, edad, etapa, raza, tamaño, foto, motivación, premios, habilidades previas y notas de salud/conducta.
- Mundo 1 jugable: **Arco 1: Despertar del Clicker**.
- Lecciones desbloqueables por progreso.
- Sesiones de 10 repeticiones.
- Puntaje por repetición de 1 a 5 estrellas:
  - 1 = ni bola / no salió
  - 5 = perfecto, sin ayuda
- Score de sesión en porcentaje.
- Desbloqueo con 70%.
- 80% como dominio recomendado/pro.
- Estadísticas por ejercicio, racha, promedio y días entrenados.
- Botón de clicker dentro de la app.
- Grabación de video con cámara y asociación del video a la sesión.
- Modo oscuro.
- Estética anime/simple.
- Mundos futuros ya visibles como mapa.

## Tecnología elegida

Elegí **Expo + React Native** porque es lo más rápido para correr en Android sin pelearte de entrada con Gradle/Kotlin. Para probar en tu celular:

1. Instalá **Node.js** en la PC.
2. Instalá Expo Go en tu Android desde Play Store.
3. En la carpeta del proyecto:

```bash
npm install
npm start
```

4. Escaneá el QR con Expo Go.

## Estructura

```text
App.js                         Pantallas, navegación simple y lógica principal
src/data/trainingPlan.js        Mundos, lecciones, criterios, pasos y errores comunes
src/utils/scoring.js            Cálculo de puntajes, mundos, racha y estadísticas
src/theme.js                    Tema claro/oscuro
app.json                        Config Expo Android y permisos
package.json                    Dependencias
```

## Cómo convertirlo en APK más adelante

Cuando el MVP esté validado, se puede usar EAS Build:

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

También se puede migrar a Android nativo/Kotlin si después querés algo más “pro” o publicar formalmente.

## Cómo usarla sin depender de tu PC

Hoy la app corre en modo desarrollo con Expo Go, por eso necesita que la PC esté prendida y sirviendo el bundle.

Para que funcione sola en el teléfono, hay que generar una app Android instalable:

```bash
npm install -g eas-cli
eas login
npm run build:android:preview
```

Eso genera un APK instalable. Una vez instalado, la app abre y funciona sin tu PC.

Notas importantes:

- El progreso se guarda localmente en el celular con `AsyncStorage`.
- Sin backend, cada celular tiene sus propios datos.
- Si querés sincronización, backup en la nube, login o revisión de videos con IA, ahí sí hace falta agregar un backend y hostearlo aparte.

Si más adelante querés publicarla en Play Store:

```bash
npm run build:android:production
```

Ese perfil está pensado para build de producción.

## Próximas fases recomendadas

1. Cargar todos los mundos del PDF completo.
2. Agregar videos reales embebidos por ejercicio.
3. Agregar ilustraciones/gifs paso a paso.
4. Crear modo “misiones diarias” más inteligente.
5. Agregar exportación de progreso.
6. Integrar IA para revisar videos. Esto requiere definir si se hará:
   - local en el celu con un modelo liviano,
   - en tu homelab,
   - o con una API externa.

## Nota de contenido

El contenido está adaptado al estilo app y no copia literalmente todo el manual. La estructura respeta el enfoque de criterios, sesiones cortas, refuerzo positivo/clicker, progresión gradual y registro del rendimiento.
