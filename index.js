/** @weborpanel/sdk — site-manage client for apps running as the site Linux user. */
import net from 'node:net'
import process from 'node:process'

export const DEFAULT_SOCKET = '/run/webor/panel/site-manage.sock'
export const ENV_SOCKET = 'WEBOR_MANAGE_SOCKET'

/**
 * @param {{ socketPath?: string, timeoutMs?: number }} [opts]
 */
export function client(opts = {}) {
  const socketPath =
    opts.socketPath || process.env[ENV_SOCKET] || DEFAULT_SOCKET
  const timeoutMs = opts.timeoutMs ?? 10_000

  async function call(op, args) {
    const req = { v: 1, op }
    if (args != null) req.args = args
    const payload = JSON.stringify(req) + '\n'

    return await new Promise((resolve, reject) => {
      const socket = net.createConnection({ path: socketPath })
      let buf = ''
      const timer = setTimeout(() => {
        socket.destroy()
        reject(new Error('site-manage timeout'))
      }, timeoutMs)

      socket.on('connect', () => {
        socket.write(payload)
      })
      socket.on('data', (chunk) => {
        buf += chunk.toString('utf8')
        const nl = buf.indexOf('\n')
        if (nl === -1) return
        clearTimeout(timer)
        socket.end()
        try {
          const resp = JSON.parse(buf.slice(0, nl))
          if (!resp.ok) {
            const err = new Error(resp.error || 'request failed')
            err.result = resp.result
            reject(err)
            return
          }
          resolve(resp.result || {})
        } catch (e) {
          reject(e)
        }
      })
      socket.on('error', (err) => {
        clearTimeout(timer)
        reject(err)
      })
    })
  }

  function withSite(args, site) {
    const out = { ...(args || {}) }
    if (site) out.site = site
    return out
  }

  return {
    call,
    status: (site) => call('Status', withSite({}, site)),
    setMaintenance: (enabled, message = '', site) =>
      call('SetMaintenance', withSite({ enabled: !!enabled, message }, site)),
    setEnabled: (enabled, route, site) => {
      const args = { enabled: !!enabled }
      if (route) args.route = route
      return call('SetEnabled', withSite(args, site))
    },
    addSubdomain: (name, serve) => {
      const args = { name }
      if (serve) args.serve = serve
      return call('AddSubdomain', args)
    },
    listSubdomains: () => call('ListSubdomains'),
    dnsCheck: (site) => call('DNSCheck', withSite({}, site)),
    setHTTPS: (enabled, site) =>
      call('SetHTTPS', withSite({ enabled: !!enabled }, site)),
    cronEnable: (job, site) => call('CronEnable', withSite({ job }, site)),
    cronDisable: (job, site) => call('CronDisable', withSite({ job }, site)),
    cronStatus: (job, site) => call('CronStatus', withSite({ job }, site)),
    processStart: (job, site) => call('ProcessStart', withSite({ job }, site)),
    processStop: (job, site) => call('ProcessStop', withSite({ job }, site)),
    processRestart: (job, site) =>
      call('ProcessRestart', withSite({ job }, site)),
    processStatus: (job, site) => call('ProcessStatus', withSite({ job }, site)),
    setSecret: (key, value, site) =>
      call('SetSecret', withSite({ key, value }, site)),
    tailLogs: (file, bytes = 65536, site) =>
      call('TailLogs', withSite({ file, bytes }, site)),
  }
}

export default { client, DEFAULT_SOCKET, ENV_SOCKET }
