# AZRA D1 manual backup and restore (Linux Mint)

This procedure uses Wrangler and D1 only. Never keep customer SQL exports in this repository, a public folder, or a public Pages asset directory. Keep the backup directory private and copy it to owner-controlled storage outside the project.

## Export the preview database

Use Linux Mint Terminal. Install Node.js 20.19+ and npm if needed, open this project directory, then authenticate Wrangler with the authorized Cloudflare account. Do not put API tokens in shell history or project files.

Choose an off-peak time: D1 export can temporarily block database requests. Create a private dated backup folder and export through the preview `DB` binding:

```sh
backup_dir="$HOME/Documents/AZRA-Private-Backups"
mkdir -p -m 700 "$backup_dir"
chmod 700 "$backup_dir"
stamp="$(date -u +%Y-%m-%dT%H%M%SZ)"
file="$backup_dir/azra-preview-$stamp.sql"
npx wrangler d1 export DB --remote --env preview --output "$file"
test -s "$file"
grep -q 'CREATE TABLE' "$file"
sha256sum "$file" | tee "$file.sha256"
```

Check that Wrangler reports the preview database ID before continuing. Store the SQL and checksum outside the Git repository. Keep a second private copy on a separate owner-controlled device or disk. Do not upload backups to Pages or commit them.

## Restore into an empty D1 database

Create or choose a separate empty D1 database for a restore drill. Never restore over the live preview or production database. Use its exact database name in place of `AZRA-EMPTY-RESTORE-DB`:

```sh
backup_dir="$HOME/Documents/AZRA-Private-Backups"
file="$backup_dir/azra-preview-YYYY-MM-DDTHHMMSSZ.sql"
sha256sum --check "$file.sha256"
npx wrangler d1 execute AZRA-EMPTY-RESTORE-DB --remote --file "$file"
npx wrangler d1 execute AZRA-EMPTY-RESTORE-DB --remote --command "SELECT COUNT(*) AS products FROM products; SELECT COUNT(*) AS variants FROM variants; SELECT COUNT(*) AS orders FROM orders;"
```

Compare product and variant counts with the expected catalogue and confirm the restored order count. Record the date, database name, checksum result, and counts outside this repository. A restore drill does not change preview or production. Do not delete a database as part of this procedure.

## Notes

- D1 exports contain customer order information. Restrict filesystem access and follow AZRA's approved retention policy.
- WebP product photos are committed static Pages assets, so they are included in Git history and deployment source; D1 backups do not contain photo files.
- Production export/restore requires an explicitly authorized production context. The commands above target preview only.
- No automated backup Worker, Workflow, R2 bucket, or third-party storage is used.
