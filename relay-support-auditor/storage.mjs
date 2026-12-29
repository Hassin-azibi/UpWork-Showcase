import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'
import { rules } from './public/core.mjs'
import { chunks, evaluate, citations } from './public/review.mjs'
export function workspace(path, coach) {
  const db = new DatabaseSync(path)
  db.exec(`CREATE TABLE IF NOT EXISTS policies (id TEXT PRIMARY KEY,title TEXT,scope TEXT,body TEXT);
 CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY, owner TEXT, body TEXT);`)
  const docs = (role) => [
    ...rules
      .filter((r) => role === 'manager' || !r[4])
      .map(([id, title, text, , restricted]) => ({
        id,
        title,
        parts: [text],
        scope: restricted ? 'manager' : 'agent',
        fixed: true,
      })),
    ...db
      .prepare("SELECT * FROM policies WHERE scope='agent' OR scope=?")
      .all(role)
      .map(({ id, title, body, scope }) => ({
        id,
        title,
        parts: chunks(body),
        scope,
      })),
  ]
  return async function handle(session, body) {
    const { role } = session.user,
      owner = session.owner
    const { action, title, text, scope, customer, reply, generate, id } = body
    if (!owner || !['manager', 'agent'].includes(role)) throw Error('Forbidden')
    if (['add', 'remove'].includes(action) && role !== 'manager')
      throw Error('Forbidden')
    switch (action) {
      case 'add':
        if (
          typeof title !== 'string' ||
          !title.trim() ||
          title.length > 64 ||
          !['agent', 'manager'].includes(scope)
        )
          throw Error('Invalid')
        chunks(text)
        db.prepare('INSERT INTO policies VALUES (?,?,?,?)').run(
          'U-' + randomUUID().toUpperCase(),
          title,
          scope,
          text,
        )
        break
      case 'remove':
        db.prepare('DELETE FROM policies WHERE id=?').run(id)
        break
      case 'review': {
        const allowed = docs(role).flatMap((d) =>
          d.parts.map((text, i) => ({
            text,
            title: d.title,
            code: d.id + '-' + (i + 1),
          })),
        )
        const report = evaluate(customer, reply, allowed)
        if (generate) {
          if (!coach || !report.evidence.length) throw Error('Invalid')
          if (session.next > Date.now()) throw Error('Wait')
          session.next = Date.now() + 15000
          report.review = await coach(report)
          report.checked = citations(report.review, report.evidence)
        }
        session.last = report
        return report
      }
      case 'save':
        if (
          session.last?.customer !== customer ||
          session.last?.reply !== reply ||
          !session.last
        )
          throw Error('Invalid')
        db.prepare('INSERT INTO reports(owner,body) VALUES (?,?)').run(
          owner,
          JSON.stringify({ ...session.last, role }),
        )
        break
      case 'clear':
        db.prepare('DELETE FROM reports WHERE owner=?').run(owner)
        break
      case 'list':
        break
      default:
        throw Error('Invalid')
    }
    // A user who lost manager privileges must not reopen a manager snapshot.
    const reviews = db
      .prepare(
        'SELECT body FROM reports WHERE owner=? ORDER BY id DESC LIMIT 50',
      )
      .all(owner)
      .map((r) => JSON.parse(r.body))
      .filter((r) => r.role === role)
    return { docs: docs(role), reviews, role, enabled: !!coach }
  }
}
