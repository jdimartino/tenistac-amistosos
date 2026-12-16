# AGENTS.md — tenistac-amistosos

## 1. Propósito y alcance

Este archivo define las reglas operativas para agentes y colaboradores que trabajen en
`tenistac-amistosos`. Aplica al repositorio completo, incluyendo `src/`, `functions/`,
`docs/`, configuraciones de Firebase y documentación de operación.

- Repositorio local M2: `/Users/jdimartino/Desktop/Antigravity/tenistac-amistosos`
- Ruta objetivo en Debian `servidor`: `/home/jdimartino/proyectos/tenistac-amistosos`
- Proyecto Firebase: `tenistac-amistosos`
- Dominio de producción activo: `https://capitanes.tenistac.com`
- Dominio legado: `https://canchas.tenistac.com` — NO usar ni restaurar.
- Alcance de investigación: solo este repositorio; no inspeccionar carpetas hermanas.

La fuente de verdad operativa es este `AGENTS.md`, el `bitacora.md` append-only y la
documentación vigente del repositorio. Ante conflicto entre documentos, detenerse y
reportar la inconsistencia antes de modificar producción.

## 2. Modelo de autorización Level 0–6

| Nivel | Autorización | Alcance permitido | Prohibiciones clave |
|---|---|---|---|
| Level 0 | Investigación read-only | Leer archivos, listar, inspeccionar Git, ejecutar comandos de solo lectura | Escribir, editar, borrar, mover, mutar Git, leer secretos |
| Level 1 | Planificación | Propuestas, diagnósticos y planes sin modificar archivos | Cualquier escritura en disco o Git |
| Level 2 | Edición local controlada | Crear/editar archivos dentro del alcance, `.gitignore`, documentación y código autorizado | Commit, push, deploy, lectura de `.env`/secretos |
| Level 3 | Validación y Git local | Build, lint, tests, stage y commit local; inspeccionar estado | Push, SSH, deploy, cambios remotos |
| Level 4 | Cambios de integración local | Dependencias, migraciones locales, configuración no productiva, refactors aprobados | Deploy, cambios de datos reales, secretos |
| Level 5 | Acciones externas controladas | Push, deploy a staging, configuración Firebase no productiva, gestión de secretos autorizada | Producción, DNS, borrado de datos, historial Git |
| Level 6 | Producción / operaciones destructivas | Deploy productivo, cutover, DNS, dominios, borrado de datos, reescritura de historial | Ejecutar sin aprobación explícita, backup y ventana definidos |

Reglas transversales:

1. El nivel autorizado debe estar indicado en la solicitud o en `bitacora.md`.
2. Un nivel inferior nunca hereda permisos de un nivel superior.
3. Level 0 es el valor por defecto cuando no hay autorización explícita.
4. Acciones Level 5/6 requieren confirmación humana explícita y registro previo/posterior.
5. Nunca ejecutar `git push`, `ssh`, `firebase deploy`, cambios DNS o borrados masivos sin
   autorización Level 5/6 específica.
6. Si una tarea requiere más privilegios de los otorgados, detenerse y solicitarlos.

## 3. Regla 2-Attempt Stop-Loss

- Máximo dos intentos para un mismo comando o resolución equivalente.
- Si un comando falla dos veces, detenerse inmediatamente.
- No probar variantes creativas ni eludir el bloqueo con otro comando equivalente.
- Reportar: comando, salida relevante, causa probable y opciones de resolución.
- Registrar el incidente en `bitacora.md` cuando el nivel lo permita.
- Un error de directorio obsoleto (`os error 2`) se trata como fallo y activa el reporte.
- Nunca continuar una operación destructiva o de deploy tras un fallo no diagnosticado.

## 4. Invariantes de dominio

- `capitanes.tenistac.com` es el dominio activo de producción.
- Nunca revertir enlaces, metadatos, correos, manuales o configuración a
  `canchas.tenistac.com`; ese dominio solo puede aparecer como referencia histórica.
- Antes de tocar Hosting o enlaces, verificar que no se introduzca el dominio legado.
- `index.html`, plantillas de correo de Functions y manuales deben apuntar a
  `capitanes.tenistac.com` salvo que un cambio Level 6 indique lo contrario.
- El portal incluye selección de entrada, reservas de canchas, administración y mensajes.
- Los roles del dominio son `admin`, `capitan` y `subcapitan`.
- No cambiar reglas de Firestore, colecciones, roles o flujos de aprobación sin revisión.

## 5. Runtime y dependencias

- Frontend/root: React 19, Vite 8, TypeScript 6, Tailwind 4, Firebase 12, PWA.
- Root puede usar Node 24 (default en `servidor`) o Node 22; no hay `engines` en root.
- `functions/` requiere estrictamente Node 22 según `functions/package.json`.
- Usar `nvm use 22` antes de instalar, compilar o desplegar `functions/`.
- No ejecutar `functions/` con Node 20 ni con Node 24 como runtime de Cloud Functions.
- Instalar dependencias con `npm ci`; no copiar `node_modules` desde macOS.
- `node_modules/`, `functions/node_modules/`, `dist/` y `.firebase/` son artefactos locales.
- `functions/lib/` es salida de compilación y no debe rastrearse.
- No actualizar dependencias ni lockfiles sin autorización Level 4 y validación completa.

## 6. Cloud Functions

- Proyecto Firebase: `tenistac-amistosos`.
- Región: `us-central1`.
- Total: 16 funciones exportadas.
- Callable (14): `createUser`, `updateUser`, `deleteUser`, `setPassword`,
  `createBloqueo`, `deleteBloqueo`, `updateBloqueo`, `backfillBloqueos`,
  `changeOwnPassword`, `adminResetPassword`, `rechazarReserva`, `eliminarSolicitud`,
  `aprobarReserva`, `getEmailUsage`.
- Triggers Firestore (2): `sendEmailNotification` sobre `mensajes/{mensajeId}` y
  `onReservaSolicitada` sobre `reservas/{reservaId}`.
- Secreto requerido: `BREVO_API_KEY` (definido con `defineSecret`).
- VPC connector: `projects/tenistac-amistosos/locations/us-central1/connectors/brevo-egress`.
- No imprimir valores de `BREVO_API_KEY` ni de variables de entorno.
- Las funciones que usan Brevo requieren binding de secreto y VPC según corresponda.
- Deuda conocida: `createBloqueo` y `deleteBloqueo` invocan `sendAdminNotification()`,
  pero sus opciones no declaran `secrets: [brevoApiKey]` ni `vpcConnector`; si se tocan
  alertas admin por correo, corregir y validar esos bindings antes del deploy.
- No crear, borrar ni renombrar funciones sin autorización Level 5/6.
- No ejecutar `firebase functions:delete`, `firebase deploy` ni `firebase functions:log`
  sin autorización y sin revisar el impacto.

## 7. Firebase, Hosting y Firestore

- `.firebaserc` apunta a `tenistac-amistosos`.
- `firebase.json` declara Firestore rules/indexes, functions source `functions` y Hosting
  público `dist` con rewrite SPA.
- No hay campo `site` explícito; el sitio por defecto es el del proyecto. Verificar en
  Firebase Console antes de cualquier operación de Hosting.
- `dist/` está generado y debe reconstruirse en Debian antes de cualquier deploy autorizado.
- Nunca desplegar un `dist/` copiado desde macOS ni el `dist/` legado con `canchas`.
- Colecciones Firestore: `usuarios`, `reservas`, `bloqueos`, `slotsBloqueados`,
  `mensajes`, `logs`.
- `firestore.rules` restringe escrituras sensibles; `logs`, `bloqueos` y
  `slotsBloqueados` tienen escritura cliente denegada o limitada según el archivo.
- `firestore.indexes.json` contiene 8 índices compuestos; no borrar ni desincronizar.
- Cambios de reglas, índices, Hosting o Functions requieren revisión y autorización.
- Antes de modificar datos reales, definir backup/export y plan de rollback.

## 8. Secretos y higiene de Git

- NUNCA leer, imprimir, copiar ni commitear `.env`, `.env.local`, tokens, claves,
  credenciales ni `users.json`.
- Permitido: mostrar rutas relativas, tamaños, estado tracked/ignored y nombres de
  variables de `.env.example`.
- `.env.example` solo contiene nombres de variables, nunca valores reales.
- Nunca rastrear `node_modules/`, `functions/node_modules/`, `dist/`, `.firebase/`,
  `.env*` (salvo `.env.example`) ni `users.json`.
- Los artefactos deben limpiarse del índice con `git rm -r --cached ...`; nunca borrarlos
  del disco local sin autorización explícita.
- Si se detecta un secreto rastreado, detenerse, reportar y coordinar rotación/limpieza
  de historial como Level 6.
- Mantener `.gitignore` actualizado antes de agregar archivos nuevos.
- No usar `git add -f` para forzar archivos ignorados.
- No reescribir historial, hacer rebase destructivo ni `git reset --hard` sin Level 6.

## 9. Migración a Debian `servidor`

- Ruta destino: `/home/jdimartino/proyectos/tenistac-amistosos`.
- No renombrar carpetas locales ni remotas sin autorización.
- En Debian: usar Node 24 para root y `nvm use 22` para `functions/`.
- Reinstalar dependencias con `npm ci` en root y en `functions/`; no copiar `node_modules`.
- Recrear `.env`/`.env.local` localmente según `.env.example`; no migrar secretos por Git.
- Reconstruir `dist/` en Debian antes de Hosting.
- Verificar dominio activo `capitanes.tenistac.com`, sitio Hosting y conexión VPC.
- Mantener fuera del repo `.firebase/`, `.DS_Store`, logs y artefactos de build.

## 10. Flujo de trabajo y validación

Antes de editar:

1. Confirmar `pwd`, repositorio y nivel de autorización.
2. Ejecutar `git status --short --branch` y `git stash list` (solo lectura).
3. Revisar si la tarea toca secretos, producción, reglas o Functions.
4. Definir alcance exacto y archivos afectados.

Después de editar:

1. Revisar `git diff` y `git status --short --branch`.
2. Ejecutar lint/build correspondiente cuando aplique.
3. Verificar que no haya secretos ni artefactos generados en el diff.
4. Confirmar que archivos locales excluidos siguen existiendo en disco.
5. Registrar la acción en `bitacora.md` (append-only) si el nivel lo permite.

Comandos de referencia:

- Root: `npm run lint`, `npm run build`.
- Functions: `nvm use 22`, `npm --prefix functions run build`.
- Estado: `git status --short --branch`, `git stash list`, `git log -n 10 --oneline`.
- No ejecutar build/deploy si el nivel no lo autoriza.

## 11. Despliegue, rollback y operación

- Deploy productivo, cambios de dominio/DNS y migraciones de datos son Level 6.
- Antes de deploy: backup de Firestore, verificación de reglas/índices, build limpio,
  revisión de Functions y confirmación del dominio activo.
- Después de deploy: verificar Hosting, Functions, correos, login y flujos críticos.
- Si falla, detenerse y aplicar rollback documentado; no improvisar cambios en producción.
- Mantener separación entre entornos; no usar datos productivos en pruebas locales.
- No ejecutar `git push`, `ssh` ni `firebase deploy` durante tareas Level 0–3.

## 12. Bitácora append-only

- `bitacora.md` es un registro cronológico inmutable.
- Solo se agregan entradas al final; nunca editar ni borrar entradas previas.
- Cada entrada debe incluir fecha/hora, actor, nivel, alcance, acciones, resultado,
  validación, bloqueos y siguiente paso.
- Los comandos registrados deben estar redactados: sin tokens, contraseñas ni valores
  de `.env`.
- Toda limpieza de índice, cambio de governance, migración o deploy debe quedar registrado.

## 13. Checklist rápido

- [ ] Nivel de autorización confirmado.
- [ ] Alcance limitado a `tenistac-amistosos`.
- [ ] `git status` y `git stash list` revisados antes/después.
- [ ] Sin lectura ni impresión de secretos.
- [ ] Sin `node_modules`, `dist`, `.firebase`, `.env*` ni `users.json` en el índice.
- [ ] Dominio activo `capitanes.tenistac.com` preservado.
- [ ] Root en Node 24/22 y `functions/` en Node 22.
- [ ] `dist/` reconstruido antes de Hosting.
- [ ] `bitacora.md` actualizado en modo append-only.
- [ ] Sin push, SSH, deploy ni renombrado de carpetas sin autorización.
