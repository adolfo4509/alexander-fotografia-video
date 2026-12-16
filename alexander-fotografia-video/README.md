# Alexander Fotografía y Video

Aplicación web para una tienda de fotografía y video. Los clientes pueden consultar galerías públicas y solicitar citas; el administrador gestiona sesiones, archivos y disponibilidad mensual.

## Tecnologías

- Next.js 16 con App Router
- React 19
- TypeScript
- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- Tailwind CSS

## Requisitos

- Node.js
- npm
- Un proyecto configurado en Firebase

## Instalación

Instala las dependencias del proyecto:


npm install

## configura las variables de Firebase en un archivo .env.local en la raíz del proyecto:

- NEXT_PUBLIC_FIREBASE_API_KEY=tu_api_key
- NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
- NEXT_PUBLIC_FIREBASE_PROJECT_ID=tu_project_id
- NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=tu_proyecto.firebasestorage.app
- NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=tu_messaging_sender_id
- NEXT_PUBLIC_FIREBASE_APP_ID=tu_app_id

Los nombres de las variables deben coincidir con los utilizados en src/lib/firebase.ts.

No compartas las credenciales privadas ni subas archivos .env.local al repositorio.

# Ejecución
Inicia el servidor de desarrollo:

npm run dev

Después, abre http://localhost:3000 en el navegador.

# Comandos disponibles

npm run dev      # Inicia el servidor de desarrollo
npm run build    # Genera la compilación de producción
npm run start    # Inicia la aplicación compilada
npm run lint     # Ejecuta ESLint

# Arquitectura del proyecto
El proyecto utiliza una arquitectura organizada por responsabilidades:

src/
├── app/                    # Páginas y rutas de Next.js
│   ├── catalog/            # Catálogo de servicios
│   ├── gallery/            # Galerías de imágenes
│   ├── login/              # Inicio de sesión
│   └── sessions/           # Gestión de sesiones fotográficas
├── components/             # Componentes reutilizables
├── hooks/                  # Hooks personalizados de React
├── lib/                    # Configuración de Firebase
└── services/               # Servicios de autenticación y persistencia
    └── storage/            # Operaciones relacionadas con Firebase Storage

## MVP disponible

- **Reservas públicas** en `/reservar`: el cliente elige un horario disponible y envía sus datos de contacto. Solo se ofrecen turnos de 30 minutos de lunes a viernes, de 08:00 a 17:00 (último turno, termina a las 17:30), con pausa de almuerzo de 12:00 a 14:00.
- **Agenda de administración** en `/agenda`: el administrador añade o elimina horarios libres, consulta las citas del mes y copia el enlace público de reservas.
- **Sesiones y galerías**: desde `/sessions` se crean sesiones y se comparte o descomparte cada galería. En `/gallery/[sessionId]` se suben y eliminan fotos y videos; los clientes consultan galerías públicas desde `/catalog`.
- Las reservas usan una transacción de Firestore para impedir que dos clientes reserven el mismo horario simultáneamente. La tienda puede contactar al cliente para confirmar los detalles.

### Configuración de acceso en Firebase

1. Habilita Email/Password en Firebase Authentication y crea la cuenta del administrador. En este MVP, toda cuenta autenticada tiene permisos de administración; no habilites el registro público.
2. Despliega las reglas incluidas en `firestore.rules` y `storage.rules` al mismo proyecto configurado en `.env.local`:

   ```sh
   npx firebase-tools deploy --only firestore:rules,storage
   ```

3. En Storage, habilita la integración de reglas con Firestore si Firebase la solicita. Las galerías solo son legibles para clientes cuando la sesión está marcada como pública.
4. El límite de carga configurado es 100 MB por foto o video. Para producción, revisa cuotas y costos de Firebase Storage.

## Responsabilidades principales
src/app: contiene las páginas y rutas de la aplicación.
src/components: contiene componentes reutilizables de la interfaz.
src/hooks: contiene lógica reutilizable basada en hooks de React.
src/lib/firebase.ts: inicializa y exporta los servicios de Firebase.
src/services: encapsula las operaciones de autenticación, sesiones, catálogo, galerías e imágenes.
Integración con Firebase
La aplicación utiliza diferentes servicios de Firebase:

Firebase Authentication
Gestiona el inicio y cierre de sesión de los usuarios. El estado de autenticación se observa desde los componentes correspondientes.

Cloud Firestore

Almacena las fotografías asociadas a cada sesión. Las imágenes pueden incluir metadatos como:

Identificador de la sesión
Nombre original del archivo
Tipo de archivo
Fecha de carga
Rutas principales
/ - Página principal.
/login - Inicio de sesión.
/sessions - Consulta y gestión de sesiones fotográficas.
/catalog - Catálogo de servicios.
/catalog/[id] - Detalle de un servicio.
/gallery - Consulta de galerías.
/gallery/[sessionId] - Imágenes asociadas a una sesión específica.

# Servicios principales
Los servicios de la aplicación se encuentran en src/services:

auth.ts - Inicio y cierre de sesión.
sessions.ts - Creación y consulta de sesiones fotográficas.
catalog.ts - Consulta del catálogo de servicios.
gallery.ts - Consulta de galerías.
photos.ts - Carga de fotografías y sus metadatos.
storage/getAllImages.ts - Consulta de imágenes almacenadas en Firebase Storage.

# Flujo general de información
El usuario inicia sesión mediante Firebase Authentication.
El usuario consulta o registra una sesión fotográfica.
La información de la sesión se almacena en Cloud Firestore.
Las fotografías se cargan en Firebase Storage.
Los metadatos de cada fotografía se guardan junto con el archivo.
La galería consulta las imágenes asociadas al identificador de la sesión.

# Validación del proyecto
Ejecuta ESLint:
npm run lint

# Genera la compilación de producción:
npm run build

Si la compilación finaliza correctamente, inicia la aplicación en modo producción:

npm run start

# Despliegue
La aplicación puede desplegarse en Vercel u otra plataforma compatible con Next.js.

Durante el despliegue, configura las mismas variables de entorno de Firebase utilizadas en .env.local.

También debes verificar que las reglas de:

Firebase Authentication
Cloud Firestore
Firebase Storage