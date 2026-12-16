# @weborpanel/sdk

Node client for the Webor **site-manage** Unix socket. Use from apps running as the per-site Linux user on the VPS.

```js
import { client } from '@weborpanel/sdk'

const c = client()
await c.addSubdomain('bakingo')              // static site (default)
await c.addSubdomain('shop', 'proxy')        // whole host → manager API port
await c.setMaintenance(true, 'Upgrading', 'bakingo.example.com')
```

Default socket: `/run/webor/panel/site-manage.sock` (or `WEBOR_MANAGE_SOCKET`).

Auth is `SO_PEERCRED`. You may only mutate **yourself** or tenants stamped `managed_by` you. Zones are dashboard-only.

See [protocol.json](protocol.json) for the full op list.

## Release

```bash
npm version 0.1.1 --no-git-tag-version
git add package.json
git commit -m "Release 0.1.1"
git tag v0.1.1
git push origin main v0.1.1
```

Tag pushes run `.github/workflows/publish.yml`. The first version (`0.1.0`) is published from a maintainer machine; later tags use an npm trusted publisher on this workflow file (`publish.yml`), or the `NPM_TOKEN` secret.
