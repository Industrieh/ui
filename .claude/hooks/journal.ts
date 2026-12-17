/**
 * Rappelle le journal quand Claude termine.
 *
 * S'il a modifié le dépôt sans écrire dans `docs/LOGS.md`, il est relancé une fois
 * pour le faire. Ce script lit l'état de git et n'écrit rien.
 */
const input = (await Bun.stdin.json().catch(() => ({}))) as { stop_hook_active?: boolean }

// Déjà rappelé : ne pas tourner en rond.
if (input.stop_hook_active) process.exit(0)

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
const status = Bun.spawnSync(['git', 'status', '--porcelain', '--untracked-files=all'], {
  cwd: root,
})
if (status.exitCode !== 0) process.exit(0)

const changed = status.stdout
  .toString()
  .split('\n')
  .filter(Boolean)
  .map((line) => line.slice(3))

if (changed.length > 0 && !changed.includes('docs/LOGS.md')) {
  console.log(
    JSON.stringify({
      decision: 'block',
      reason:
        'Des fichiers ont changé sans trace dans docs/LOGS.md. Ajoute une entrée datée en haut du journal (demande, ce qui a été fait, vérifié, reste à faire). Si un choix a été fait, ajoute-le à docs/decisions.md. Si le changement ne mérite pas de trace, dis-le en une phrase.',
    }),
  )
}
