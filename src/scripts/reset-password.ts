/**
 * Reset a Payload admin password from the terminal (no email service needed).
 *
 *   pnpm reset-password
 *
 * Lists the admin accounts, asks which one, then asks for the new password twice
 * (typed characters are not displayed). Writes to the database configured in .env —
 * which is the PRODUCTION database.
 */
import 'dotenv/config'
import readline from 'node:readline'
import { getPayload } from 'payload'
import config from '../payload.config'

function ask(question: string, hidden = false): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    if (hidden) {
      // Mute echo of typed characters (only the prompt is printed)
      const rlAny = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream }
      rlAny._writeToOutput = (s: string) => {
        if (s.startsWith(question)) rlAny.output.write(question)
      }
    }
    rl.question(question, (answer) => {
      rl.close()
      if (hidden) process.stdout.write('\n')
      resolve(answer)
    })
  })
}

const payload = await getPayload({ config })

const { docs: users } = await payload.find({ collection: 'users', limit: 50, depth: 0, sort: 'id' })
if (users.length === 0) {
  console.log('Aucun compte admin trouvé.')
  process.exit(1)
}

console.log('\nComptes admin :')
users.forEach((u, i) => console.log(`  ${i + 1}. ${u.email}${u.name ? ` (${u.name})` : ''}`))

const choice = Number(await ask(`\nQuel compte ? (1-${users.length}) : `))
const user = users[choice - 1]
if (!user) {
  console.log('Choix invalide, rien n’a été modifié.')
  process.exit(1)
}

const password = await ask('Nouveau mot de passe (ne s’affiche pas) : ', true)
const confirm = await ask('Confirmez le mot de passe : ', true)

if (password.length < 10) {
  console.log('Mot de passe trop court (10 caractères minimum), rien n’a été modifié.')
  process.exit(1)
}
if (password !== confirm) {
  console.log('Les deux saisies ne correspondent pas, rien n’a été modifié.')
  process.exit(1)
}

// Also clears any lockout from too many failed login attempts
await payload.update({
  collection: 'users',
  id: user.id,
  data: { password, loginAttempts: 0, lockUntil: null } as Record<string, unknown>,
})

console.log(`\n✓ Mot de passe mis à jour pour ${user.email}. Connectez-vous sur /admin.`)
process.exit(0)
