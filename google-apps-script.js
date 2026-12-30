/**
 * ============================================================================
 * OFICIOS AHOME - BACKEND SERVERLESS GRATUITO CON GOOGLE SHEETS & APPS SCRIPT
 * ============================================================================
 * 
 * Novedades v4.0 (Sistema de Aprobación 1 a 1 y Revisión en 24h):
 * - Menú interactivo en Google Sheets ("🛠️ Oficios Ahome") para aprobar registros con 1 clic.
 * - Flujo de Aprobación: Nuevos registros entran a 'Ingresos_Pendientes' (Staging).
 * - Publicación Controlada: Solo los oficios aprobados por el administrador pasan a 'Oficios'.
 * - El frontend y la API (doGet) solo sirven oficios verificados y activos.
 * - Filtro Honeypot anti-spam + Sanitización estricta de teléfono a 10 dígitos.
 * ============================================================================
 */

const SHEET_NAME_PUBLISHED = 'Oficios';
const SHEET_NAME_PENDING = 'Ingresos_Pendientes';
const SHEET_NAME_REJECTED = 'Descartados';

// Notificaciones a Discord (recomendado: guardar DISCORD_WEBHOOK_URL y DISCORD_USER_ID
// en Configuración del proyecto -> Propiedades de la secuencia de comandos para no exponer el webhook en GitHub)
const DISCORD_WEBHOOK_URL_FALLBACK = '';
const DISCORD_USER_ID_FALLBACK = '';

// Encabezados estándar de la base de datos
const HEADERS = [
  'ID',
  'Fecha de Registro',
  'Nombre / Taller',
  'Oficio Principal',
  'Zona / Sindicatura',
  'Teléfono (WhatsApp)',
  'Foto / Fotos (URLs)',
  'Enlace Trabajos (FB/IG/Drive)',
  'Descripción del Servicio',
  'Palabras Clave',
  'Atiende Emergencias (24h)',
  'Horario de Atención',
  'Latitud',
  'Longitud',
  'Estado',
  'Ultima_Verificacion',
  'Consentimiento_LFPDPPP'
];

/**
 * Crea el menú personalizado en Google Sheets al abrir la hoja de cálculo.
 */
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('🛠️ Oficios Ahome')
    .addItem('✅ Aprobar oficio seleccionado (Fila activa)', 'aprobarOficioSeleccionado')
    .addItem('❌ Rechazar / Descartar oficio seleccionado', 'rechazarOficioSeleccionado')
    .addItem('💬 Enviar WhatsApp (Fila seleccionada)', 'enviarWhatsAppSeleccionado')
    .addSeparator()
    .addItem('⚡ Aprobar TODOS los pendientes', 'aprobarTodosLosPendientes')
    .addSeparator()
    .addItem('📧 Probar notificación por correo', 'probarNotificacionCorreo')
    .addItem('🔔 Probar notificación en Discord', 'probarNotificacionDiscord')
    .addItem('🔄 Reparar encabezados de las hojas', 'sincronizarEncabezados')
    .addItem('📥 Importar oficios actuales de la web', 'sincronizarDesdeOficiosJson')
    .addItem('⚙️ Configuración inicial de hojas y colores', 'initialSetup')
    .addToUi();
}

/**
 * Sincroniza la fila 1 de encabezados en todas las hojas para que coincida con HEADERS
 * (útil cuando se agregaron columnas nuevas como Enlace Trabajos o Consentimiento_LFPDPPP).
 */
function sincronizarEncabezados() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const configs = [
    { name: SHEET_NAME_PUBLISHED, bg: '#09090b' },
    { name: SHEET_NAME_PENDING, bg: '#b45309' },
    { name: SHEET_NAME_REJECTED, bg: '#7f1d1d' }
  ];

  configs.forEach(cfg => {
    const sheet = ss.getSheetByName(cfg.name);
    if (!sheet) return;
    const range = sheet.getRange(1, 1, 1, HEADERS.length);
    range.setValues([HEADERS]);
    range.setBackground(cfg.bg);
    range.setFontColor('#ffffff');
    range.setFontWeight('bold');
    sheet.setFrozenRows(1);
  });

  ss.toast('Encabezados de las hojas actualizados correctamente.', '🔄 Encabezados OK', 5);
}

/**
 * Importa los oficios actuales de oficios.json (sitio web / GitHub) hacia la hoja 'Oficios'
 * evitando duplicados por ID o teléfono y omitiendo perfiles de ejemplo.
 */
function sincronizarDesdeOficiosJson() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheetPub = ss.getSheetByName(SHEET_NAME_PUBLISHED);
  if (!sheetPub) {
    sheetPub = ss.insertSheet(SHEET_NAME_PUBLISHED);
    sheetPub.appendRow(HEADERS);
  }

  const urls = [
    'https://oficiosahome.online/oficios.json?t=' + Date.now(),
    'https://raw.githubusercontent.com/MrDetan/oficios-ahome/main/oficios.json?t=' + Date.now()
  ];

  let remoteItems = null;
  for (let u = 0; u < urls.length; u++) {
    try {
      const res = UrlFetchApp.fetch(urls[u], { muteHttpExceptions: true });
      if (res.getResponseCode() === 200) {
        const parsed = JSON.parse(res.getContentText());
        if (Array.isArray(parsed)) {
          remoteItems = parsed;
          break;
        }
      }
    } catch (e) { }
  }

  if (!remoteItems) {
    SpreadsheetApp.getUi().alert('No se pudo descargar oficios.json desde la web ni desde GitHub.');
    return;
  }

  // Indexar existentes por ID y teléfono para no duplicar
  const existingRows = sheetPub.getDataRange().getValues();
  const existingIds = new Set();
  const existingPhones = new Set();
  for (let i = 1; i < existingRows.length; i++) {
    const rowId = String(existingRows[i][0] || '').trim();
    const rowPhone = String(existingRows[i][5] || '').replace(/\D/g, '').slice(-10);
    if (rowId) existingIds.add(rowId);
    if (rowPhone) existingPhones.add(rowPhone);
  }

  const now = new Date().toISOString();
  let added = 0;

  remoteItems.forEach(item => {
    if (!item || item.esEjemplo || String(item.id || '').indexOf('ejemplo-') === 0) return;

    const id = String(item.id || ('ahome-' + Date.now())).trim();
    const phone = String(item.telefono || '').replace(/\D/g, '').slice(-10);
    if (!item.nombre || !phone) return;
    if (existingIds.has(id) || existingPhones.has(phone)) return;

    const fotos = Array.isArray(item.fotos) && item.fotos.length > 0
      ? item.fotos.join('||')
      : String(item.foto || '');
    const palabras = Array.isArray(item.palabrasClave)
      ? item.palabrasClave.join(', ')
      : String(item.palabrasClave || '');

    sheetPub.appendRow([
      id,
      now,
      String(item.nombre || '').trim(),
      String(item.oficio || '').trim(),
      String(item.zona || '').trim(),
      phone,
      fotos,
      String(item.enlaceTrabajos || '').trim(),
      String(item.descripcion || '').trim(),
      palabras,
      item.emergencias ? 'Sí' : 'No',
      String(item.horario || 'Lunes a Sábado').trim(),
      item.lat !== undefined && item.lat !== null ? item.lat : '',
      item.lng !== undefined && item.lng !== null ? item.lng : '',
      'Activo',
      now,
      'Importado desde oficios.json'
    ]);

    existingIds.add(id);
    existingPhones.add(phone);
    added++;
  });

  ss.toast(`Sincronización completa: ${added} oficio(s) nuevo(s) agregado(s) a "${SHEET_NAME_PUBLISHED}".`, '📥 Base Actualizada', 6);
}

/**
 * Configuración inicial: Crea las hojas con encabezados, colores y protecciones
 */
function initialSetup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Hoja de Publicados (Oficios Oficiales)
  let sheetPub = ss.getSheetByName(SHEET_NAME_PUBLISHED);
  if (!sheetPub) {
    sheetPub = ss.insertSheet(SHEET_NAME_PUBLISHED);
  }
  if (sheetPub.getLastRow() === 0) {
    sheetPub.appendRow(HEADERS);
    const headerRange = sheetPub.getRange(1, 1, 1, HEADERS.length);
    headerRange.setBackground('#09090b');
    headerRange.setFontColor('#ffffff');
    headerRange.setFontWeight('bold');
    sheetPub.setFrozenRows(1);

    // Registro de ejemplo
    sheetPub.appendRow([
      'ahome-000-juan',
      new Date().toISOString(),
      'Herrería y Balcones Don Juan',
      'Herrería',
      'Scally',
      '6689876543',
      './images/juan_referencia.png',
      'https://facebook.com/herreriadonjuan',
      'Especialista en balcones de alta resistencia y portones forjados.',
      'balcon, herrero, porton, juan',
      'Sí',
      'Lun-Sáb 7:30 am - 7:00 pm',
      25.7995,
      -109.0055,
      'Activo',
      new Date().toISOString()
    ]);
  }

  // 2. Hoja de Ingresos Pendientes (Staging de Revisión)
  let sheetPend = ss.getSheetByName(SHEET_NAME_PENDING);
  if (!sheetPend) {
    sheetPend = ss.insertSheet(SHEET_NAME_PENDING);
  }
  if (sheetPend.getLastRow() === 0) {
    sheetPend.appendRow(HEADERS);
    const headerRange2 = sheetPend.getRange(1, 1, 1, HEADERS.length);
    headerRange2.setBackground('#b45309'); // Ámbar / naranja para indicar pendientes
    headerRange2.setFontColor('#ffffff');
    headerRange2.setFontWeight('bold');
    sheetPend.setFrozenRows(1);
  }

  // 3. Hoja de Descartados
  let sheetRej = ss.getSheetByName(SHEET_NAME_REJECTED);
  if (!sheetRej) {
    sheetRej = ss.insertSheet(SHEET_NAME_REJECTED);
  }
  if (sheetRej.getLastRow() === 0) {
    sheetRej.appendRow(HEADERS);
    const headerRange3 = sheetRej.getRange(1, 1, 1, HEADERS.length);
    headerRange3.setBackground('#7f1d1d'); // Rojo oscuro
    headerRange3.setFontColor('#ffffff');
    headerRange3.setFontWeight('bold');
    sheetRej.setFrozenRows(1);
  }

  SpreadsheetApp.getActiveSpreadsheet().toast('Hojas configuradas correctamente con sistema de aprobación.', '✅ Configuración Lista', 5);
}

/**
 * Aprueba el oficio seleccionado en la fila actual de 'Ingresos_Pendientes'
 * y lo traslada a la hoja 'Oficios' con Estado 'Activo'.
 */
function aprobarOficioSeleccionado() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetPend = ss.getSheetByName(SHEET_NAME_PENDING);
  const sheetPub = ss.getSheetByName(SHEET_NAME_PUBLISHED);

  if (!sheetPend || !sheetPub) {
    SpreadsheetApp.getUi().alert('Error: Asegúrate de haber ejecutado la configuración inicial de hojas.');
    return;
  }

  const activeSheet = ss.getActiveSheet();
  if (activeSheet.getName() !== SHEET_NAME_PENDING) {
    SpreadsheetApp.getUi().alert(`Por favor colócate en la hoja "${SHEET_NAME_PENDING}" y selecciona la fila del oficio que deseas aprobar.`);
    return;
  }

  const row = activeSheet.getActiveCell().getRow();
  if (row <= 1) {
    SpreadsheetApp.getUi().alert('Selecciona una fila con datos de un oficio pendiente (fila 2 en adelante).');
    return;
  }

  const rowData = sheetPend.getRange(row, 1, 1, HEADERS.length).getValues()[0];
  const id = rowData[0] || '';
  const nombre = rowData[2] || 'Oficio';
  const oficio = rowData[3] || '';
  const telefono = String(rowData[5] || '').replace(/\D/g, '').slice(-10);

  // Cambiar estado a 'Activo' y actualizar fecha de verificación
  rowData[14] = 'Activo'; // Columna Estado
  rowData[15] = new Date().toISOString(); // Columna Ultima_Verificacion

  // Añadir a hoja de publicados
  sheetPub.appendRow(rowData);

  // Eliminar de pendientes
  sheetPend.deleteRow(row);

  ss.toast(`Oficio "${nombre}" (${oficio}) ha sido APROBADO y publicado en el directorio oficial.`, '✅ Aprobado con Éxito', 5);

  if (/^[1-9][0-9]{9}$/.test(telefono)) {
    mostrarDialogoWhatsApp(id, nombre, oficio, telefono, 'aprobado');
  }
}

/**
 * Rechaza o descarta el oficio seleccionado en 'Ingresos_Pendientes'
 */
function rechazarOficioSeleccionado() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetPend = ss.getSheetByName(SHEET_NAME_PENDING);
  let sheetRej = ss.getSheetByName(SHEET_NAME_REJECTED);

  if (!sheetRej) {
    sheetRej = ss.insertSheet(SHEET_NAME_REJECTED);
    sheetRej.appendRow(HEADERS);
  }

  const activeSheet = ss.getActiveSheet();
  if (activeSheet.getName() !== SHEET_NAME_PENDING) {
    SpreadsheetApp.getUi().alert(`Por favor colócate en la hoja "${SHEET_NAME_PENDING}" y selecciona la fila del oficio que deseas rechazar.`);
    return;
  }

  const row = activeSheet.getActiveCell().getRow();
  if (row <= 1) {
    SpreadsheetApp.getUi().alert('Selecciona una fila con datos válidos.');
    return;
  }

  const rowData = sheetPend.getRange(row, 1, 1, HEADERS.length).getValues()[0];
  const nombre = rowData[2] || 'Oficio';

  rowData[14] = 'Rechazado';
  rowData[15] = new Date().toISOString();

  sheetRej.appendRow(rowData);
  sheetPend.deleteRow(row);

  ss.toast(`Oficio "${nombre}" movido a la hoja de Descartados.`, '❌ Oficio Descartado', 5);
}

/**
 * Aprueba todos los registros pendientes en bloque
 */
function aprobarTodosLosPendientes() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetPend = ss.getSheetByName(SHEET_NAME_PENDING);
  const sheetPub = ss.getSheetByName(SHEET_NAME_PUBLISHED);

  if (!sheetPend || !sheetPub) return;

  const lastRow = sheetPend.getLastRow();
  if (lastRow <= 1) {
    SpreadsheetApp.getUi().alert('No hay oficios pendientes de revisar en este momento.');
    return;
  }

  const ui = SpreadsheetApp.getUi();
  const response = ui.alert('Confirmación', `¿Deseas aprobar y publicar todos los ${lastRow - 1} oficios pendientes de una sola vez?`, ui.ButtonSet.YES_NO);

  if (response !== ui.Button.YES) return;

  const rows = sheetPend.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  const now = new Date().toISOString();

  rows.forEach(r => {
    r[14] = 'Activo';
    r[15] = now;
    sheetPub.appendRow(r);
  });

  // Limpiar hoja de pendientes manteniendo encabezados
  sheetPend.deleteRows(2, lastRow - 1);

  ss.toast(`Se han aprobado ${rows.length} oficios pendientes.`, '⚡ Aprobación Masiva Completada', 5);
}

/**
 * Abre un diálogo con 1 clic para enviar WhatsApp al registro de la fila activa
 * (funciona en 'Ingresos_Pendientes', 'Oficios' o 'Descartados').
 */
function enviarWhatsAppSeleccionado() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getActiveSheet();
  const row = sheet.getActiveCell().getRow();

  if (row <= 1) {
    SpreadsheetApp.getUi().alert('Selecciona una fila con datos de un oficio (fila 2 en adelante).');
    return;
  }

  const rowData = sheet.getRange(row, 1, 1, HEADERS.length).getValues()[0];
  const id = rowData[0] || '';
  const nombre = rowData[2] || 'Amigo';
  const oficio = rowData[3] || 'Oficio';
  const telefono = String(rowData[5] || '').replace(/\D/g, '').slice(-10);

  if (!/^[1-9][0-9]{9}$/.test(telefono)) {
    SpreadsheetApp.getUi().alert('La fila seleccionada no tiene un teléfono válido de 10 dígitos en la columna F.');
    return;
  }

  const tipoDefault = sheet.getName() === SHEET_NAME_PUBLISHED ? 'aprobado' : 'faltan_datos';
  mostrarDialogoWhatsApp(id, nombre, oficio, telefono, tipoDefault);
}

/**
 * Muestra un modal en Google Sheets con plantillas editables y botón directo a wa.me.
 */
function mostrarDialogoWhatsApp(id, nombre, oficio, telefono, tipoInicial) {
  const safeId = String(id || '');
  const safeNombre = String(nombre || 'Amigo');
  const safeOficio = String(oficio || 'Oficio');
  const safeTel = String(telefono || '').replace(/\D/g, '').slice(-10);
  const fichaUrl = safeId ? ('https://oficiosahome.online/?id=' + encodeURIComponent(safeId)) : 'https://oficiosahome.online/';

  const templates = {
    aprobado: '¡Hola ' + safeNombre + '! 👋 Tu oficio (' + safeOficio + ') ya fue aprobado y publicado en el directorio comunitario de Oficios Ahome. Puedes ver tu ficha aquí: ' + fichaUrl + '\n\nSi nos ayudas compartiendo la página (https://oficiosahome.online) con tus contactos, vecinos o en tus redes, nos ayudas muchísimo a llegar a todo Ahome y que más personas encuentren tu trabajo. ¡Gracias! 🙌',
    faltan_datos: '¡Hola ' + safeNombre + '! 👋 Recibimos tu registro en Oficios Ahome (' + safeOficio + '). Para poder publicarlo en el mapa, ¿nos podrías compartir por aquí 2 o 3 fotos de tus trabajos o confirmar tu colonia? ¡Gracias!',
    seguimiento: '¡Hola ' + safeNombre + '! 👋 Te escribimos de Oficios Ahome para confirmar que tu ficha (' + safeOficio + ') sigue activa en el mapa. Si necesitas actualizar algún dato o darla de baja, avísanos por aquí.'
  };

  const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const initialMsg = templates[tipoInicial] || templates.aprobado;

  const html = `
    <div style="font-family: Arial, sans-serif; padding: 8px 4px; color: #18181b;">
      <div style="font-size: 13px; margin-bottom: 10px;">
        <strong>Destinatario:</strong> ${escapeHtml(safeNombre)}<br>
        <strong>WhatsApp:</strong> +52 ${escapeHtml(safeTel)}
      </div>

      <label style="display:block; font-size:12px; font-weight:bold; margin-bottom:4px;">Plantilla rápida:</label>
      <select id="tpl" onchange="cambiarPlantilla()" style="width:100%; padding:7px; border:1px solid #d4d4d8; border-radius:8px; margin-bottom:10px; font-size:12px;">
        <option value="aprobado" ${tipoInicial === 'aprobado' ? 'selected' : ''}>✅ Oficio aprobado y publicado</option>
        <option value="faltan_datos" ${tipoInicial === 'faltan_datos' ? 'selected' : ''}>📷 Pedir fotos o aclarar datos</option>
        <option value="seguimiento" ${tipoInicial === 'seguimiento' ? 'selected' : ''}>🔄 Seguimiento / verificar ficha activa</option>
      </select>

      <label style="display:block; font-size:12px; font-weight:bold; margin-bottom:4px;">Mensaje (puedes editarlo):</label>
      <textarea id="msg" rows="5" oninput="actualizarLink()" style="width:100%; box-sizing:border-box; padding:8px; border:1px solid #d4d4d8; border-radius:8px; font-size:12px; resize:vertical;">${escapeHtml(initialMsg)}</textarea>

      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:12px;">
        <button type="button" onclick="google.script.host.close()" style="padding:8px 14px; border:1px solid #d4d4d8; background:#fff; border-radius:8px; cursor:pointer; font-size:12px; font-weight:bold;">Cerrar</button>
        <a id="wa-link" href="#" target="_blank" rel="noopener noreferrer" onclick="setTimeout(() => google.script.host.close(), 300)" style="padding:8px 16px; background:#16a34a; color:#fff; text-decoration:none; border-radius:8px; font-size:12px; font-weight:bold;">💬 Abrir WhatsApp y enviar</a>
      </div>
    </div>
    <script>
      const TEMPLATES = ${JSON.stringify(templates)};
      const TEL = ${JSON.stringify(safeTel)};
      function cambiarPlantilla() {
        const val = document.getElementById('tpl').value;
        document.getElementById('msg').value = TEMPLATES[val] || '';
        actualizarLink();
      }
      function actualizarLink() {
        const text = document.getElementById('msg').value || '';
        document.getElementById('wa-link').href = 'https://wa.me/52' + TEL + '?text=' + encodeURIComponent(text);
      }
      actualizarLink();
    </script>
  `;

  const output = HtmlService.createHtmlOutput(html).setWidth(440).setHeight(310);
  SpreadsheetApp.getUi().showModalDialog(output, '💬 Enviar mensaje por WhatsApp');
}

/**
 * GET: Devuelve únicamente los oficios APROBADOS y ACTIVOS en formato JSON
 */
function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME_PUBLISHED);

    if (!sheet) {
      sheet = ss.getSheetByName('Oficios') || ss.getSheets()[0];
    }

    if (!sheet) {
      return jsonResponse({ success: false, error: 'Hoja de oficios no encontrada. Ejecuta initialSetup primero.' }, 404);
    }

    const rows = sheet.getDataRange().getValues();
    if (rows.length <= 1) {
      return jsonResponse([]);
    }

    const data = [];
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const nombre = String(row[2] || '').trim();
      const telefono = String(row[5] || '').replace(/\D/g, '').slice(-10);
      if (!nombre && !telefono) continue;

      const estado = String(row[14] !== undefined && row[14] !== null ? row[14] : '').trim().toLowerCase();

      // Filtrar estrictamente: Solo entregar oficios activos o aprobados (en hoja Oficios, vacío = activo)
      if (estado === 'activo' || estado === 'activa' || estado === 'aprobado' || estado === 'aprobada' || estado === 'sí' || estado === 'si' || estado === '') {
        const palabrasRaw = String(row[9] || '');
        const palabrasClave = palabrasRaw
          ? palabrasRaw.split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
          : [];

        const rawFotoField = String(row[6] || '').trim();
        let fotosList = [];
        if (rawFotoField.startsWith('[')) {
          try {
            const parsed = JSON.parse(rawFotoField);
            if (Array.isArray(parsed)) fotosList = parsed.map(s => String(s || '').trim()).filter(Boolean);
          } catch (e) { }
        } else if (rawFotoField.indexOf('||') !== -1) {
          fotosList = rawFotoField.split('||').map(s => s.trim()).filter(Boolean);
        } else if (rawFotoField) {
          fotosList = [rawFotoField];
        }
        const primaryFoto = fotosList.length > 0 ? fotosList[0] : '';

        const rawLat = row[12] ? parseFloat(row[12]) : null;
        const rawLng = row[13] ? parseFloat(row[13]) : null;
        // Redondear coordenadas a 3 decimales (~110 m) para proteger el domicilio exacto
        const safeLat = (rawLat !== null && !isNaN(rawLat)) ? Math.round(rawLat * 1000) / 1000 : null;
        const safeLng = (rawLng !== null && !isNaN(rawLng)) ? Math.round(rawLng * 1000) / 1000 : null;

        data.push({
          id: String(row[0] || 'ahome-' + i),
          nombre: nombre,
          oficio: String(row[3] || '').trim(),
          zona: String(row[4] || '').trim(),
          cobertura: String(row[4] || 'Ahome y sindicaturas').trim(),
          telefono: telefono,
          foto: primaryFoto,
          fotos: fotosList,
          enlaceTrabajos: String(row[7] || '').trim(),
          descripcion: String(row[8] || '').trim(),
          palabrasClave: palabrasClave,
          emergencias: String(row[10] || '').toLowerCase() === 'sí' || String(row[10] || '').toLowerCase() === 'true',
          horario: String(row[11] || 'Lunes a Sábado').trim(),
          lat: safeLat,
          lng: safeLng
        });
      }
    }

    // Paginación opcional (?page=1&limit=50) para evitar descargas masivas cuando se usa con proxy
    const pageParam = e && e.parameter && e.parameter.page ? parseInt(e.parameter.page, 10) : 0;
    const limitParam = e && e.parameter && e.parameter.limit ? parseInt(e.parameter.limit, 10) : 0;
    if (pageParam > 0 && limitParam > 0) {
      const safeLimit = Math.min(Math.max(limitParam, 1), 100);
      const start = (pageParam - 1) * safeLimit;
      const paged = data.slice(start, start + safeLimit);
      return jsonResponse({
        items: paged,
        total: data.length,
        page: pageParam,
        limit: safeLimit
      });
    }

    return jsonResponse(data);
  } catch (err) {
    return jsonResponse({ success: false, error: err.toString() }, 500);
  }
}

/**
 * POST: Recibe un nuevo registro desde el formulario web
 * y lo guarda como 'Pendiente de revisión' en la hoja 'Ingresos_Pendientes'.
 */
function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    let body = {};
    if (e.postData && e.postData.contents) {
      try {
        body = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        body = e.parameter || {};
      }
    } else if (e.parameter) {
      body = e.parameter;
    }

    // 1. Filtro Honeypot Anti-Spam: Si el bot llenó 'empresa_verificacion', descartar silenciosamente
    if (body.empresa_verificacion && String(body.empresa_verificacion).trim().length > 0) {
      return jsonResponse({
        success: true,
        message: 'Solicitud recibida para validación comunitaria.'
      });
    }

    const nombre = sanitize(body.nombre);
    const oficio = sanitize(body.oficio);
    const zona = sanitize(body.zona);
    const rawPhone = sanitize(body.telefono).replace(/\D/g, '').slice(-10);
    let foto = '';
    if (Array.isArray(body.fotos) && body.fotos.length > 0) {
      const cleanFotos = body.fotos.slice(0, 5).map(f => String(f || '').trim()).filter(Boolean);
      foto = (cleanFotos.length > 1 ? cleanFotos.join('||') : (cleanFotos[0] || '')).substring(0, 48000);
    } else if (body.foto) {
      foto = String(body.foto).substring(0, 48000);
    }
    const enlaceTrabajos = sanitize(body.enlaceTrabajos || '');
    const descripcion = sanitize(body.descripcion);
    const palabrasClave = sanitize(Array.isArray(body.palabrasClave) ? body.palabrasClave.join(', ') : (body.palabrasClave || ''));
    const emergencias = (body.emergencias === true || body.emergencias === 'true' || body.emergencias === 'on') ? 'Sí' : 'No';
    const horario = sanitize(body.horario || 'Lunes a Sábado');
    const lat = body.lat ? parseFloat(body.lat) : '';
    const lng = body.lng ? parseFloat(body.lng) : '';
    const aceptoTerminos = (body.aceptoTerminos === true || body.aceptoTerminos === 'true' || body.aceptoTerminos === 'on');
    const versionLegal = sanitize(body.versionLegal || '2026-12-27');

    if (!aceptoTerminos) {
      return jsonResponse({
        success: false,
        error: 'Es obligatorio confirmar mayoría de edad y aceptar los Términos y Aviso de Privacidad (LFPDPPP).'
      }, 400);
    }
    const consentimientoRegistro = 'Aceptado (v' + versionLegal + ') - ' + new Date().toISOString();

    if (!nombre || !oficio || !zona || !rawPhone || !descripcion) {
      return jsonResponse({
        success: false,
        error: 'Faltan campos obligatorios (nombre, oficio, zona, teléfono, descripción).'
      }, 400);
    }

    // 2. Validación estricta de teléfono mexicano a 10 dígitos
    if (!/^[1-9][0-9]{9}$/.test(rawPhone)) {
      return jsonResponse({
        success: false,
        error: 'El teléfono debe contener exactamente 10 dígitos numéricos válidos (ej. 6681234567).'
      }, 400);
    }

    const id = 'ahome-' + Date.now();
    const fecha = new Date().toISOString();

    // Trazabilidad de origen y escudo contra clones
    const origenSolicitud = String(body.sitioOrigen || (e.parameter && e.parameter.sitioOrigen) || '').trim().toLowerCase();
    let estado = 'Pendiente de revisión'; // En espera de que el administrador lo apruebe

    if (origenSolicitud && !origenSolicitud.includes('oficiosahome.online') && !origenSolicitud.includes('localhost') && !origenSolicitud.includes('127.0.0.1')) {
      estado = '⚠️ Origen Externo (' + origenSolicitud.substring(0, 35) + ')';
    }

    // Guardar SIEMPRE en la hoja de Ingresos_Pendientes (crearla si aún no existe)
    let sheet = ss.getSheetByName(SHEET_NAME_PENDING);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME_PENDING);
      sheet.appendRow(HEADERS);
      const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
      headerRange.setBackground('#b45309');
      headerRange.setFontColor('#ffffff');
      headerRange.setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      id,
      fecha,
      nombre,
      oficio,
      zona,
      rawPhone,
      foto,
      enlaceTrabajos,
      descripcion,
      palabrasClave,
      emergencias,
      horario,
      lat,
      lng,
      estado,
      fecha,
      consentimientoRegistro
    ]);

    const registroInfo = {
      nombre: nombre,
      oficio: oficio,
      zona: zona,
      telefono: rawPhone,
      descripcion: descripcion,
      sheetUrl: ss.getUrl()
    };
    notificarCorreoNuevoRegistro(registroInfo);
    notificarDiscordNuevoRegistro(registroInfo);

    return jsonResponse({
      success: true,
      message: 'Ficha recibida con éxito. Está en estado pendiente de revisión (puede tardar hasta 24 horas en ser aprobada).',
      data: {
        id: id,
        nombre: nombre,
        oficio: oficio,
        zona: zona,
        telefono: rawPhone,
        estado: 'Pendiente de revisión'
      }
    });

  } catch (error) {
    return jsonResponse({
      success: false,
      error: 'Error interno en Google Apps Script: ' + error.toString()
    }, 500);
  }
}

function notificarCorreoNuevoRegistro(registro) {
  try {
    const props = PropertiesService.getScriptProperties();
    const email = (props.getProperty('ADMIN_EMAIL') || Session.getEffectiveUser().getEmail() || '').trim();
    if (!email) {
      return { ok: false, error: 'Falta configurar ADMIN_EMAIL en Propiedades del script.' };
    }

    const asunto = '🛠️ Nuevo registro en Oficios Ahome: ' + registro.nombre + ' (' + registro.oficio + ')';
    const cuerpo = [
      'Se recibió un nuevo registro pendiente de aprobación en Oficios Ahome:',
      '',
      '• Nombre / Taller: ' + registro.nombre,
      '• Oficio: ' + registro.oficio,
      '• Zona: ' + registro.zona,
      '• WhatsApp: https://wa.me/52' + registro.telefono + ' (' + registro.telefono + ')',
      '• Descripción: ' + registro.descripcion,
      '',
      'Abrir Google Sheet para aprobar o rechazar:',
      registro.sheetUrl
    ].join('\n');

    MailApp.sendEmail({
      to: email,
      subject: asunto,
      body: cuerpo
    });
    return { ok: true, email: email };
  } catch (err) {
    Logger.log('Error al notificar por correo: ' + err);
    return { ok: false, error: err.toString() };
  }
}

function probarNotificacionCorreo() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const res = notificarCorreoNuevoRegistro({
    nombre: 'Prueba de Notificación',
    oficio: 'Plomería',
    zona: 'Centro',
    telefono: '6680000001',
    descripcion: 'Este es un correo de prueba para confirmar que las alertas de nuevos registros funcionan.',
    sheetUrl: ss.getUrl()
  });
  if (res && res.ok) {
    ss.toast('Correo de prueba enviado a ' + res.email, '📧 Correo OK', 5);
  } else {
    SpreadsheetApp.getUi().alert('No se pudo enviar el correo:\n' + (res ? res.error : 'Error desconocido'));
  }
}

function notificarDiscordNuevoRegistro(registro) {
  try {
    const props = PropertiesService.getScriptProperties();
    const webhookUrl = (props.getProperty('DISCORD_WEBHOOK_URL') || DISCORD_WEBHOOK_URL_FALLBACK || '').trim();
    const userId = (props.getProperty('DISCORD_USER_ID') || DISCORD_USER_ID_FALLBACK || '').trim();

    if (!webhookUrl) {
      return { ok: false, error: 'Falta configurar DISCORD_WEBHOOK_URL en Propiedades del script.' };
    }

    const mention = userId ? '<@' + userId + '> ' : '@here ';

    const payload = {
      content: mention + '🛠️ **Nuevo registro pendiente en Oficios Ahome**',
      allowed_mentions: userId
        ? { users: [userId] }
        : { parse: ['everyone'] }
    };

    const res = UrlFetchApp.fetch(webhookUrl, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });
    const code = res.getResponseCode();
    if (code >= 200 && code < 300) {
      return { ok: true };
    }
    const errText = 'HTTP ' + code + ': ' + res.getContentText();
    Logger.log('Error Discord: ' + errText);
    return { ok: false, error: errText };
  } catch (err) {
    Logger.log('Error al notificar en Discord: ' + err);
    return { ok: false, error: err.toString() };
  }
}

function probarNotificacionDiscord() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const res = notificarDiscordNuevoRegistro({
    nombre: 'Prueba de Notificación',
    oficio: 'Plomería',
    zona: 'Centro (Los Mochis)',
    telefono: '6680000001',
    descripcion: 'Mensaje de prueba desde Google Sheets para verificar el webhook de Discord.',
    sheetUrl: ss.getUrl()
  });
  if (res && res.ok) {
    ss.toast('Se envió la prueba al webhook de Discord.', '🔔 Discord OK', 5);
  } else {
    SpreadsheetApp.getUi().alert('No se pudo enviar a Discord:\n' + (res ? res.error : 'Error desconocido'));
  }
}

function sanitize(str) {
  if (!str) return '';
  return String(str)
    .replace(/[<>]/g, '')
    .trim()
    .substring(0, 500);
}

function jsonResponse(data, statusCode) {
  const output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}
