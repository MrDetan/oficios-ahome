# Guía de contribución — Oficios Ahome

Gracias por tu interés en apoyar a **Oficios Ahome**. Para mantener la calidad, veracidad y seguridad del directorio, el proyecto sigue reglas claras sobre qué se acepta y quién aprueba cada cambio.

## 1. Base de datos de oficios (`oficios.json`) — Curaduría exclusiva del administrador
La revisión, verificación, alta, modificación y eliminación de oficios en la base de datos es **exclusiva del administrador del proyecto (`@MrDetan`)**.

- **No se aceptan Pull Requests que modifiquen `oficios.json`.** Cualquier PR que altere la base de datos será cerrado sin integrarse.
- Si deseas **proponer un nuevo oficio** o **reportar un número inactivo o dato incorrecto**, utiliza únicamente los formularios en la pestaña **Issues**:
  - [🛠️ Proponer nuevo oficio o colonia](.github/ISSUE_TEMPLATE/suggest-oficio.yml)
  - [⚠️ Reportar número inactivo o cambio de oficio](.github/ISSUE_TEMPLATE/report-inactive-number.yml)
- Toda solicitud pasa por verificación manual antes de integrarse a la fuente oficial y sincronizarse mediante `.github/workflows/sync-sheets.yml`.

## 2. Contribuciones de código (Pull Requests)
Puedes proponer mejoras técnicas (corrección de errores, rendimiento, accesibilidad, UI o PWA):

1. Haz un **Fork** del repositorio y crea una rama desde `main` (ejemplo: `fix/buscador-movil`).
2. Mantén tus cambios enfocados únicamente en código o interfaz (sin tocar `oficios.json`).
3. Prueba tus cambios localmente con `node server.js` en escritorio y móvil antes de enviar.
4. Abre un **Pull Request** explicando qué problema resuelve y cómo probarlo.

> **Aprobación:** Todos los Pull Requests son revisados por `@MrDetan`, quien se reserva la decisión final de aprobar, solicitar cambios o rechazar la integración a `main`.

## 3. Normas de comunidad y seguridad
- Consulta nuestro [Código de Conducta](CODE_OF_CONDUCT.md).
- Para reportar vulnerabilidades, sigue las instrucciones en [SECURITY.md](SECURITY.md).
