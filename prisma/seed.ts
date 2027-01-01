import 'dotenv/config'

/**
 * Seed script intentionally left clean (no dummy/sample data).
 * Connect your new Neon PostgreSQL database and register "Kids World School"
 * via /school-signup, then configure logo & profile from School Profile.
 */
async function main() {
  console.log('Seed skipped: clean database mode for Kids World School.')
}

main().catch(e => {
  console.error('SEED FAILED:', e.message)
  process.exit(1)
})
