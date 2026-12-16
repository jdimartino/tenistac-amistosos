# bitacora.md — tenistac-amistosos

Registro cronológico append-only. Solo se agregan entradas al final. No editar ni borrar
entradas previas. No incluir valores de `.env`, tokens, contraseñas ni secretos.

## 2026-12-02 — feat: restore court reservations and add portal selector

- Commit: `81ccb305`
- Alcance: portal de entrada, selección de portal y restauración de reservas de canchas.
- Resultado: commit registrado en la historia local/remota existente.
- Validación: revisión de historial Git; sin cambios de secretos.

## 2026-12-02 — fix: point portal and email links to capitanes.tenistac.com

- Commit: `10fcf29e`
- Alcance: enlaces del portal y plantillas de correo.
- Resultado: dominio activo fijado en `capitanes.tenistac.com`.
- Invariante: no revertir a `canchas.tenistac.com`.
- Validación: revisión de historial Git; sin cambios de secretos.

## 2026-12-10 — Route Brevo functions through static egress IP

- Commit: `9e02b917`
- Alcance: funciones Brevo y salida por IP estática mediante VPC connector.
- Resultado: connector `brevo-egress` aplicado a las funciones configuradas.
- Observación: `createBloqueo`/`deleteBloqueo` requieren revisión si se tocan alertas
  admin por correo, porque no declaran secreto/VPC en sus opciones.
- Validación: revisión de historial Git; sin cambios de secretos.

## 2026-12-16 — Auditoría Level 0 read-only

- Actor: agente OpenCode.
- Nivel: Level 0.
- Alcance: auditoría de `tenistac-amistosos` y `torneos` sin escribir archivos ni mutar Git.
- Hallazgos principales en este repo:
  - `node_modules/` y `functions/node_modules/` rastreados (21,296 archivos), incluyendo
    binarios nativos `darwin-arm64`.
  - `dist/` rastreado y obsoleto, con referencia a `canchas.tenistac.com`.
  - `.firebase/` rastreado.
  - `.env.local` rastreado (contenido no leído).
  - `users.json` rastreado (contenido no leído).
- Validación: `git status --short --branch` limpio antes y después; `git stash list`
  vacío; sin lectura de secretos.
- Resultado: auditoría completada sin mutaciones.

## 2026-12-16 — Limpieza de índice Git y creación de governance

- Actor: agente OpenCode.
- Nivel: Level 2 (creación/edición local y `.gitignore`) + Level 3 (commit local).
- Alcance: `tenistac-amistosos` únicamente.
- Acciones:
  - `git rm -r --cached --ignore-unmatch node_modules functions/node_modules dist .firebase .env.local`
  - `git rm --cached --ignore-unmatch users.json`
  - Archivos locales conservados intactos en el disco M2.
  - `.gitignore` actualizado para `node_modules/`, `functions/node_modules/`, `dist/`,
    `.firebase/`, `.env*` (con excepción `!.env.example`), `*.local` y `users.json`.
  - Creado `AGENTS.md` con modelo Level 0–6, stop-loss 2 intentos, invariantes de dominio,
    runtime Node, Functions, Hosting, secretos, migración Debian y validación.
  - Creado `bitacora.md` append-only.
- Resultado: artefactos generados/dependencias/locales fuera del índice; governance lista.
- Commit local: `docs: crear AGENTS.md y bitacora.md; limpiar artefactos rastreados en Git`.
- Validación: `git status --short --branch` limpio; `.env`, `.env.local`, `node_modules/`,
  `functions/node_modules/`, `dist/`, `.firebase/` y `users.json` siguen existiendo en disco.
- Bloqueos: ninguno.
- Siguiente paso: registrar el hash del commit en la próxima entrada append-only si se
  requiere trazabilidad completa.
