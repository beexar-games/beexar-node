/**
 * A complete Beexar wallet integration in one file.
 *
 *   BEEXAR_API_SECRET=... npx tsx examples/server.ts
 *
 * Point the four callback URLs in the backoffice at
 * http://<host>/wallet/{balance,betwin,rollback,finish} and run the Integration
 * Test Game against it: game "integration-test", while the casino is in test
 * mode. The first callback for a player opens their account with 1000.00 in
 * the currency it carries, so the game can be launched with any player.
 *
 * For the freespins test, point the freespins finish URL at
 * http://<host>/wallet/freespins/finish as well, and start the server with the
 * issue you are about to send,
 * BEEXAR_FREESPINS_ISSUE=<issue_id>:<player>:<currency> — /freespins/finish
 * names only the issue, so it has to be recorded before its result arrives.
 */
import { createServer } from 'node:http'
import { WalletServer } from '@beexar/sdk'
import { nodeHttpWallet } from '@beexar/sdk/node-http'
import { InMemoryWallet } from './inmemory-wallet.js'

const apiSecret = process.env['BEEXAR_API_SECRET']
if (!apiSecret) {
  console.error('BEEXAR_API_SECRET is not set — refusing to start without a secret')
  process.exit(1)
}

const wallet = new InMemoryWallet(
  { accounts: {}, transactions: {}, tombstones: [], freespins_issues: {} },
  { openingBalance: '1000.00' },
)

const freespinsIssue = process.env['BEEXAR_FREESPINS_ISSUE']
if (freespinsIssue) {
  const [issueId, accountId, currency, ...rest] = freespinsIssue.split(':')
  if (!issueId || !accountId || !currency || rest.length > 0) {
    console.error('BEEXAR_FREESPINS_ISSUE must be <issue_id>:<player>:<currency>')
    process.exit(1)
  }
  wallet.recordFreespinsIssue(issueId, accountId, currency)
}

const server = new WalletServer(wallet, { apiSecret })
const port = Number(process.env['PORT'] ?? 8080)

createServer(nodeHttpWallet(server)).listen(port, () => {
  console.log(`beexar wallet listening on :${port}`)
  console.log(`  POST /balance  /betwin  /rollback  /finish  /freespins/finish`)
})
