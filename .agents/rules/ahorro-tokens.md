# Reglas del proyecto (ahorro de tokens)

- **No cargar skills ni usar MCPs externos:** Ignora skills globales o de plugins y no invoques herramientas MCP salvo petición explícita del usuario.
- **No abrir Google Chrome / subagente `browser`:** No lances el subagente `browser` ni Chrome salvo petición explícita; verifica rutas, sintaxis y endpoints con comandos CLI o peticiones HTTP directas.
- **Lectura quirúrgica y alcance mínimo:** Usa `rg`/`Select-String` antes de leer archivos grandes y lee solo el rango necesario (`StartLine`–`EndLine`). No explores directorios ni archivos fuera de la tarea pedida.
- **Sin subagentes innecesarios:** Resuelve tareas directas sin `invoke_subagent`.
- **Salidas y respuestas concisas:** Filtra salidas largas de terminal y responde directo al punto sin repetir código ya editado.
