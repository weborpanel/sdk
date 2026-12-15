/** @weborpanel/sdk — site-manage client for apps running as the site Linux user. */
import net from 'node:net'
import process from 'node:process'

export const DEFAULT_SOCKET = '/run/webor/site-manage.sock'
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

  return {
    call,
    status: () => call('Status'),
    setMaintenance: (enabled, message = '') =>
      call('SetMaintenance', { enabled: !!enabled, message }),
    setEnabled: (enabled, route) => {
      const args = { enabled: !!enabled }
      if (route) args.route = route
      return call('SetEnabled', args)
    },
    addSubdomain: (name) => call('AddSubdomain', { name }),
    listSubdomains: () => call('ListSubdomains'),
    dnsCheck: () => call('DNSCheck'),
    setHTTPS: (enabled) => call('SetHTTPS', { enabled: !!enabled }),
    cronEnable: (job) => call('CronEnable', { job }),
    cronDisable: (job) => call('CronDisable', { job }),
    cronStatus: (job) => call('CronStatus', { job }),
    processStart: (job) => call('ProcessStart', { job }),
    processStop: (job) => call('ProcessStop', { job }),
    processRestart: (job) => call('ProcessRestart', { job }),
    processStatus: (job) => call('ProcessStatus', { job }),
    setSecret: (key, value) => call('SetSecret', { key, value }),
    tailLogs: (file, bytes = 65536) => call('TailLogs', { file, bytes }),
  }
}

export default { client, DEFAULT_SOCKET, ENV_SOCKET }
