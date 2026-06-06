### Tecnologías utilizadas

| Tecnología | ¿Qué es? | ¿Para qué se usa aquí? |
|---|---|---|
| **Docker** | Contenedor que empaqueta aplicaciones | Levanta Kafka y sus servicios |
| **Apache Kafka** | Sistema de mensajería en tiempo real | Procesa registros de forma asíncrona |
| **Kafka-UI** | Interfaz web para gestionar Kafka | Visualizar y crear tópicos |
| **Node.js** | Entorno de ejecución de JavaScript | Backend y worker de la app |
| **React + Vite** | Framework de interfaz de usuario | Frontend del formulario de registro |
| **Playwright** | Framework de automatización de pruebas | Ejecutar los tests E2E |
| **GitHub Actions** | Pipeline de CI/CD | Correr los tests automáticamente en la nube |

---

## Estructura del proyecto

```
tarea_Diplomado_Ismelka/
│
├── .github/
│   └── workflows/
│       └── test-pipeline.yml     ← Pipeline de CI/CD (GitHub Actions)
│
├── backend/
│   ├── server.js                 ← API REST del servidor (puerto 3000)
│   ├── worker.js                 ← Consumidor de Kafka (procesa mensajes)
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   └── App.tsx               ← Formulario de Registro de Usuario (React)
│   └── package.json
│
├── tests/
│   ├── fase2/
│   │   ├── pages/
│   │   │   └── RegistroPage.js   ← Page Object Model (POM)
│   │   └── registro-async.spec.js ← Tests E2E con Playwright
│   └── playwright.config.js      ← Configuración de Playwright
│
├── docker-compose.yml            ← Orquestación de servicios Docker
└── README.md
```

---

## Requisitos previos

Antes de comenzar, asegúrate de tener instalado en tu computadora:

- [Node.js 18+](https://nodejs.org) — Verifica con `node --version`
- [Docker Desktop](https://www.docker.com/get-docker) — Debe estar abierto y corriendo
- [Git](https://git-scm.com) — Para clonar el repositorio

---

## Fase 1 — Preparación del entorno local (Docker + Kafka)

> **Objetivo:** Levantar el ecosistema completo (Kafka + Backend + Frontend) y crear el tópico de mensajería.

### Paso 1: Clonar el repositorio

```bash
git clone https://github.com/Ismelkat/tarea_Diplomado_Ismelka.git
cd tarea_Diplomado_Ismelka
```

### Paso 2: Levantar Kafka con Docker

Abre Docker Desktop y espera a que la ballena verde aparezca en la barra del sistema. Luego ejecuta:

```bash
docker compose up -d
```

Verifica que los contenedores estén corriendo:

```bash
docker ps
```

Deberías ver los siguientes contenedores activos:
- `qa-kafka-broker` — El broker de Kafka
- `qa-kafka-ui` — La interfaz web de Kafka
- `qa-kafka-init-topic` — Inicializador de tópicos (termina con Exited 0, es normal)

### Paso 3: Crear el tópico `registro-usuarios`

1. Abre tu navegador en: **http://localhost:8081**
2. Haz clic en **Topics** en el menú izquierdo
3. Haz clic en **+ Add a Topic**
4. En el campo "Topic Name" escribe exactamente: `registro-usuarios`
5. Haz clic en **Create Topic**

> **¿Qué es un tópico?** Es como una "bandeja de mensajes" dentro de Kafka. Cuando alguien se registra, el sistema envía un mensaje a este tópico para que sea procesado.

### Paso 4: Levantar el Backend

```bash
cd backend
npm install
node server.js
```

Deberías ver:
```
[APP] Servidor web listo en http://localhost:3000
Conectado exitosamente al Broker de Kafka en: localhost:9092
```

### Paso 5: Levantar el Worker (en una nueva terminal)

```bash
cd backend
node worker.js
```

El worker escucha mensajes de Kafka y los procesa. Verás:
```
Escuchando eventos en el tópico 'transferencias-creadas'...
```

### Paso 6: Levantar el Frontend (en una nueva terminal)

```bash
cd frontend
npm install
npm run dev
```

Abre tu navegador en **http://localhost:5174** y verás el formulario de **Registro de Usuario**.

---

## Fase 2 — Automatización con Playwright (Page Object Model)

> **Objetivo:** Ejecutar tests automatizados que validen el flujo asíncrono de registro sin usar esperas fijas (`sleep`).

### ¿Qué es el patrón POM (Page Object Model)?

El POM es una práctica estándar en QA que separa los **localizadores de elementos** (los campos del formulario) de la **lógica de los tests**. Esto hace que los tests sean más fáciles de mantener.

```
RegistroPage.js    →  Contiene: locators de #nombre, #email, #password, #btn-registrar, #status-box
registro-async.spec.js  →  Contiene: los casos de prueba que usan RegistroPage
```

### ¿Qué es el Polling inteligente?

En vez de esperar un tiempo fijo (como `sleep(5000)`), Playwright re-evalúa el DOM cada ~100ms hasta que el elemento aparezca o se alcance el timeout máximo. Esto hace los tests más rápidos y más estables.

```javascript
// ❌ MAL — espera fija, inestable
await page.waitForTimeout(5000);

// ✅ BIEN — polling inteligente, espera solo lo necesario
await expect(registro.statusBox).toContainText(
  /Usuario Creado Exitosamente|Error al crear usuario/,
  { timeout: 120000 }
);
```

### Instalar dependencias de tests

```bash
cd tests
npm install
npx playwright install --with-deps chromium
```

### Ejecutar los tests

Asegúrate de tener corriendo: Kafka, Backend, Worker y Frontend. Luego:

```bash
# Ejecutar una vez
npx playwright test --config=playwright.config.js

# Ejecutar 3 veces seguidas (validar estabilidad anti-flakiness)
npx playwright test --config=playwright.config.js && \
npx playwright test --config=playwright.config.js && \
npx playwright test --config=playwright.config.js
```

### Casos de prueba cubiertos

| # | Caso de prueba | Tipo |
|---|---|---|
| 1 | Debe mostrar "Procesando" al enviar el formulario | Estado intermedio |
| 2 | Debe mostrar resultado final con polling inteligente | Happy path asíncrono |
| 3 | Flujo completo: Procesando → resultado final | E2E completo |

### Resultado esperado

```
Running 3 tests using 1 worker
  ✓  1  debe mostrar Procesando al enviar (478ms)
  ✓  2  debe mostrar resultado final [POLLING] (33.2s)
  ✓  3  flujo completo: Procesando a resultado final (12.9s)
  3 passed (47.3s)
```

---

## Fase 3 — Orquestación en la nube (CI/CD con GitHub Actions)

> **Objetivo:** Configurar un pipeline que ejecute los tests automáticamente en la nube cada vez que se hace un push al repositorio.

### ¿Qué es CI/CD?

**CI (Continuous Integration)** significa que cada vez que subes código, el sistema automáticamente verifica que todo sigue funcionando. **CD (Continuous Deployment)** extiende esto para desplegar automáticamente.

### ¿Cómo funciona el pipeline?

El archivo `.github/workflows/test-pipeline.yml` define los pasos que GitHub ejecuta automáticamente en un servidor Ubuntu en la nube:

```
Push a main
    ↓
GitHub Actions se activa
    ↓
1. Checkout del código
2. Configurar Node.js 20
3. Levantar Kafka con Docker
4. Instalar e iniciar el backend
5. Iniciar el worker
6. Instalar e iniciar el frontend
7. Instalar Playwright + Chromium
8. Ejecutar los 3 tests en modo headless
9. Guardar reporte HTML como artefacto ✨
10. Guardar screenshots de fallos si los hay ✨
```

### Disparar el pipeline manualmente

Cualquier push a la rama `main` dispara el pipeline automáticamente:

```bash
git add .
git commit -m "actualización de tests"
git push origin main
```

Luego ve a **GitHub → pestaña Actions** para ver el resultado.

### Ver los reportes

Si el pipeline falla, puedes descargar el reporte HTML desde la sección **Artifacts** del run fallido en GitHub Actions. Este reporte incluye screenshots y videos de cada test fallido.

---

## Flujo asíncrono — cómo funciona el sistema

```
Usuario llena el formulario
        ↓
Frontend envía POST /api/transfer
        ↓
Backend recibe la petición → guarda en memoria → publica en Kafka
        ↓
Kafka entrega el mensaje al Worker
        ↓
Worker procesa (simula delay: 5-60 segundos)
        ↓
Worker actualiza el estado: APROBADO o ERROR_TIMEOUT
        ↓
Frontend hace polling a /api/status/:id cada 1 segundo
        ↓
Cuando el estado cambia → muestra resultado al usuario
        ↓
Playwright detecta el cambio sin sleep() ← Aquí actúa el test
```

---

## Solución de problemas comunes

| Problema | Causa | Solución |
|---|---|---|
| `ERR_CONNECTION_REFUSED :5174` | Frontend no está corriendo | Ejecutar `npm run dev` en `/frontend` |
| `ERR_CONNECTION_REFUSED :3000` | Backend no está corriendo | Ejecutar `node server.js` en `/backend` |
| `Port already in use` | Puerto ocupado por otro proceso | `kill $(lsof -t -i:3000)` |
| `docker: command not found` | Docker Desktop no está abierto | Abrir Docker Desktop primero |
| Kafka no conecta | Contenedores no levantados | `docker compose up -d` desde la raíz |
| Tests timeout después de 2 min | Worker procesando una transacción lenta | Normal, el sistema simula delays aleatorios |

---

## Entregables del diplomado

| Fase | Entregable | Descripción |
|---|---|---|
| Fase 1 | Screenshot Kafka-UI | Topic `registro-usuarios` visible en `localhost:8081` |
| Fase 2 | Código fuente + screenshot | Tests corriendo 3 veces consecutivas en verde |
| Fase 3 | URL del repositorio + screenshot | Pipeline con palomita verde ✅ en pestaña Actions |

**URL del repositorio:** https://github.com/Ismelkat/tarea_Diplomado_Ismelka


