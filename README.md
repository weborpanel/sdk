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
