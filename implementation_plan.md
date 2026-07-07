# Plan de Implementación: Backend WeatherApp

Este documento describe la arquitectura, la estructura de archivos y el plan de desarrollo paso a paso para el backend de la aplicación **WeatherApp**, basándose en los casos de uso definidos.

---

## 🛠️ Stack Tecnológico y Dependencias

- **Runtime:** Node.js (v18+)
- **Framework Web:** Express
- **Base de Datos:** MongoDB + Mongoose (ORM)
- **Autenticación:** JSON Web Tokens (JWT) + bcryptjs (hasheo)
- **Cliente HTTP:** Axios (para APIs externas)
- **Caché:** Caché en memoria (con opción para cambiar a Redis mediante variables de entorno)
- **Herramientas de desarrollo:** dotenv, nodemon, jest + supertest (para pruebas unitarias y de integración)

---

## 🧱 Estructura del Proyecto

Seguiremos un enfoque híbrido de **Clean Architecture / MVC**, organizando el código por módulos o características en la carpeta `/src`. Cada módulo contendrá su controlador, servicio y (si corresponde) repositorio o cliente externo.

```text
/src
  /config
    - db.js           # Conexión a MongoDB
    - env.js          # Configuración y validación de variables de entorno
  /middlewares
    - auth.js         # Verificación de JWT
    - error.js        # Manejador global de errores
    - validation.js   # Validaciones de entrada (ej: express-validator)
  /utils
    - cache.js        # Servicio de caché unificado (en memoria / Redis)
    - mockData.js     # Datos simulados para desarrollo sin API keys
  /auth
    - auth.controller.js
    - auth.service.js
    - auth.repository.js
    - user.model.js
  /clima
    - clima.controller.js
    - clima.service.js
    - clima.client.js       # Integración con OpenWeather / WeatherAPI
  /pronostico
    - pronostico.controller.js
    - pronostico.service.js
  /alertas
    - alertas.controller.js
    - alertas.service.js
  /noticias
    - noticias.controller.js
    - noticias.service.js
    - noticias.client.js     # Integración con NewsAPI / GNews
  /radar
    - radar.controller.js
    - radar.service.js
    - radar.client.js       # Integración con RainViewer
  /historial
    - historial.controller.js
    - historial.service.js
    - historial.repository.js
    - historial.model.js
  - app.js            # Inicialización de Express y middlewares
  - server.js         # Punto de entrada (escucha del puerto)
```

---

## 🗂️ Modelo de Base de Datos (Mongoose)

### 1. `User` (src/auth/user.model.js)
```javascript
{
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  preferences: {
    units: { type: String, enum: ['metric', 'imperial'], default: 'metric' },
    language: { type: String, default: 'es' }
  },
  createdAt: { type: Date, default: Date.now }
}
```

### 2. `HistorialBusqueda` (src/historial/historial.model.js)
```javascript
{
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ciudad: { type: String, required: true, trim: true },
  fecha: { type: Date, default: Date.now }
}
```

---

## 🧠 Casos de Uso y Detalles de Implementación

### Módulo de Clima (`/clima`, `/pronostico`, `/alertas`)
- **API Clima:** Usaremos **WeatherAPI** o **OpenWeatherMap** (configurable en `.env`).
- **Normalización:** La clase `clima.service.js` se encargará de mapear las respuestas de las APIs externas a un formato único y limpio para el frontend.
- **Caché:** Se guardará el clima por ciudad con una expiración de 10 minutos para evitar saturar las APIs.
- **Ropa y Consejos (Lógica de negocio):**
  - **Ropa:** Algoritmo en `clima.service.js` que categoriza según temperatura actual:
    - $\ge 28^{\circ}\text{C}$: Ropa muy liviana (shorts, remera, gorra).
    - $20^{\circ}\text{C} \le T < 28^{\circ}\text{C}$: Remera + Jeans.
    - $10^{\circ}\text{C} \le T < 20^{\circ}\text{C}$: Campera liviana o abrigo intermedio.
    - $< 10^{\circ}\text{C}$: Abrigo fuerte, bufanda, guantes.
  - **Consejos:** Reglas basadas en Humedad ($>80\% \rightarrow$ hidratación, evitar humedad), UV ($\ge 6 \rightarrow$ usar protector solar), Viento ($>40\text{ km/h} \rightarrow$ evitar actividades al aire libre), Lluvia/Nieve $\rightarrow$ llevar paraguas/precaución.

### Noticias (`/noticias`)
- Consume **GNews** o **NewsAPI** con la query `"clima"` o `"weather"` y retorna los artículos relevantes formateados (título, descripción, link, imagen, fuente).

### Radar (`/radar`)
- Consulta el servicio de **RainViewer** (`https://api.rainviewer.com/public/weather-maps.json`) para obtener los timestamps de radar disponibles y devolver la configuración del mapa de precipitaciones o el patrón de tiles para que el frontend lo deseado (ej. Leaflet).

### Buscador e Historial
- **/buscar:** Llama a la API de geocodificación para retornar una lista de ciudades sugeridas.
- **/historial:**
  - `POST /historial`: Guarda la ciudad buscada. Si el usuario ya tiene 5 búsquedas, elimina la más antigua (FIFO).
  - `GET /historial`: Retorna la lista de búsquedas del usuario autenticado.

---

## 🛠️ Plan de Pasos a Seguir

### Fase 1: Configuración Inicial e Infraestructura
1. **Inicialización del proyecto:** Crear `package.json` e instalar dependencias básicas (`express`, `mongoose`, `dotenv`, `axios`, `jsonwebtoken`, `bcryptjs`, `cors`).
2. **Configuración de variables de entorno:** Crear archivo `.env` y `.env.example` con llaves para MongoDB, JWT, y las APIs de clima/noticias.
3. **Servicio de Caché y Configuración DB:** Implementar conexión a Mongoose y la clase de caché en memoria con fallback.
4. **Middlewares Base:** Middleware de manejo global de errores y logger básico.

### Fase 2: Autenticación (`/auth`)
1. **Modelos:** Crear esquema de `User` con validación y hashing de contraseña en el hook de guardado.
2. **Módulo Auth:** Implementar el repositorio de usuarios, el servicio de autenticación (generación de tokens JWT) y el controlador para los endpoints:
   - `POST /auth/register`
   - `POST /auth/login`
3. **Middleware JWT:** Crear el middleware `requireAuth` para proteger las rutas privadas.

### Fase 3: Integración de APIs Externas y Clientes (`/utils` / `/clima`)
1. **Cliente de Clima (`clima.client.js`):** Desarrollar la conexión con OpenWeather o WeatherAPI. Incluir un **Mock Client** por defecto para que la aplicación funcione inmediatamente sin necesidad de ingresar API keys válidas (ideal para pruebas y desarrollo ágil).
2. **Servicio de Clima:** Lógica de negocio para formatear los datos de clima actual, pronóstico por horas, pronóstico de 7 días, alertas, y cálculo de recomendaciones de ropa y consejos.

### Fase 4: Controladores y Rutas de Clima
1. Implementar las rutas de clima y pronóstico conectadas al controlador y servicio:
   - `GET /clima/:ciudad`
   - `GET /clima/:ciudad/horas`
   - `GET /clima/:ciudad/7dias`
   - `GET /clima/:ciudad/ropa`
   - `GET /clima/:ciudad/consejos`
   - `GET /clima/:ciudad/alertas`

### Fase 5: Módulos de Geocodificación, Radar y Noticias
1. **Noticias (`/noticias`):** Implementar la búsqueda de noticias climáticas usando el cliente de NewsAPI o GNews (con mock de fallback).
2. **Radar (`/radar`):** Endpoint para devolver datos de coordenadas de la ciudad y el mapa de precipitación RainViewer.
3. **Geocodificación (`/buscar` y `/ubicacion`):**
   - `GET /buscar?query=...`
   - `GET /ubicacion?lat=...&lon=...`

### Fase 6: Historial de Búsquedas (`/historial`)
1. **Modelo Historial:** Crear el esquema `HistorialBusqueda`.
2. **Servicio Historial:** Lógica para insertar una nueva búsqueda (limitar a un máximo de 5 por usuario, eliminando el más antiguo si excede el límite).
3. **Controlador e Integración:** Conectar las rutas `POST /historial` y `GET /historial` bajo el middleware de autenticación JWT.

### Fase 7: Pruebas y Validación
1. Crear un script de prueba (`test-api.js` o usando Jest/Supertest) para validar de manera automatizada cada uno de los 12 casos de uso del backend.
2. Verificar el correcto funcionamiento del caché de 10 minutos para las solicitudes de clima.

---

## 📈 Plan de Verificación

### Pruebas Automatizadas
- **Tests de Integración:** Utilizaremos `supertest` para probar los endpoints de auth, clima, historial y noticias.
- **Mock de APIs Externas:** Asegurar que los tests no dependan de llamadas de red reales usando mocks o el cliente mock incorporado.

### Verificación Manual
- Desarrollar un script interactivo en la consola o usar una colección de llamadas HTTP (`api.http`) para probar cada endpoint con respuestas detalladas y formateadas.
- Evaluar el comportamiento del caché comprobando los tiempos de respuesta (segunda llamada a una ciudad debe ser ultra rápida, $< 5\text{ms}$).
- Probar la restricción del historial (agregar más de 5 búsquedas y verificar que solo queden las últimas 5).

---

## 📦 Entidades y Componentes del Backend

A continuación se listan las entidades y módulos principales del backend, indicando dónde se encuentran y qué responsabilidad tienen:

- **User** — Se encuentra en [src/auth/user.model.js](src/auth/user.model.js). Representa al usuario registrado en la base de datos y almacena su email, contraseña, preferencias y fecha de creación.
- **HistorialBusqueda** — Se encuentra en [src/historial/historial.model.js](src/historial/historial.model.js). Guarda las búsquedas realizadas por un usuario, incluyendo la ciudad consultada y la fecha.
- **Auth** — Se encuentra en [src/auth](src/auth). Agrupa el modelo, servicio, repositorio, controlador y rutas de autenticación para registro, login, perfil y preferencias.
- **Clima** — Se encuentra en [src/clima](src/clima). Maneja la lógica relacionada con el clima actual, pronósticos por horas y por días, recomendaciones de ropa, consejos y alertas.
- **Geocodificación** — Se encuentra en [src/clima/geo.controller.js](src/clima/geo.controller.js) y [src/clima/geo.routes.js](src/clima/geo.routes.js). Permite buscar ciudades según texto y obtener ubicación a partir de coordenadas.
- **Noticias** — Se encuentra en [src/noticias](src/noticias). Consume datos externos para devolver noticias relacionadas con el clima.
- **Radar** — Se encuentra en [src/radar](src/radar). Proporciona información de configuración para mostrar mapas de radar o precipitación.
- **Historial** — Se encuentra en [src/historial](src/historial). Permite consultar y guardar el historial de búsquedas del usuario autenticado.
- **Middlewares** — Se encuentra en [src/middlewares](src/middlewares). Incluye la autenticación JWT y el manejo global de errores.
- **Configuración** — Se encuentra en [src/config](src/config). Contiene la conexión a MongoDB y la carga de variables de entorno.
- **Utilidades** — Se encuentra en [src/utils](src/utils). Incluye el caché en memoria y datos mock para desarrollo o pruebas.
- **Aplicación Express** — Se encuentra en [src/app.js](src/app.js). Inicializa la API, registra middlewares y monta las rutas principales.
- **Servidor** — Se encuentra en [src/server.js](src/server.js). Inicia la conexión a la base de datos y levanta el servidor HTTP.

---

## 🔗 Lista de Endpoints

La API expone los siguientes endpoints bajo el prefijo /api:

### Autenticación
- **POST /api/auth/register** — Registra un nuevo usuario.
- **POST /api/auth/login** — Inicia sesión y devuelve un token JWT.
- **GET /api/auth/profile** — Devuelve el perfil del usuario autenticado.
- **PUT /api/auth/preferences** — Actualiza las preferencias del usuario autenticado.

### Clima
- **GET /api/clima/:ciudad** — Devuelve el clima actual de una ciudad.
- **GET /api/clima/:ciudad/horas** — Devuelve el pronóstico por horas.
- **GET /api/clima/:ciudad/7dias** — Devuelve el pronóstico de 7 días.
- **GET /api/clima/:ciudad/ropa** — Devuelve una recomendación de ropa según la temperatura.
- **GET /api/clima/:ciudad/consejos** — Devuelve consejos según las condiciones climáticas.
- **GET /api/clima/:ciudad/alertas** — Devuelve alertas meteorológicas vigentes.

### Geocodificación
- **GET /api/buscar?query=...** — Busca ciudades por texto.
- **GET /api/ubicacion?lat=...&lon=...** — Obtiene información de ubicación a partir de coordenadas.

### Noticias
- **GET /api/noticias** — Devuelve noticias relacionadas con el clima.

### Radar
- **GET /api/radar** — Devuelve datos de configuración del radar.

### Historial
- **GET /api/historial** — Devuelve el historial de búsquedas del usuario autenticado.
- **POST /api/historial** — Guarda una nueva búsqueda en el historial del usuario autenticado.

### Salud
- **GET /api/health** — Verifica que la API esté funcionando correctamente.
