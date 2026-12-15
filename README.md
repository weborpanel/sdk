# @weborpanel/sdk

Node client for the Webor **site-manage** Unix socket. Use from apps running as the per-site Linux user on the VPS.

```js
import { client } from '@weborpanel/sdk'

const c = client()
const st = await c.status()
await c.setMaintenance(true, 'Upgrading')
```

Default socket: `/run/webor/site-manage.sock` (or `WEBOR_MANAGE_SOCKET`).

Auth is `SO_PEERCRED` (no tokens). The caller can only manage its own site.

See [protocol.json](protocol.json) for the full op list and security boundary.
