import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

function getApiProxyTarget(configuredTarget: string | undefined) {
  if (configuredTarget?.trim()) return configuredTarget.trim()

  const localTarget = 'http://127.0.0.1:8080'
  if (process.platform !== 'linux') return localTarget

  try {
    const isWsl = Boolean(process.env.WSL_DISTRO_NAME)
      || /microsoft/i.test(readFileSync('/proc/version', 'utf8'))

    if (!isWsl) return localTarget

    // In WSL, localhost belongs to Linux. resolv.conf points to the Windows host.
    const windowsHost = readFileSync('/etc/resolv.conf', 'utf8')
      .match(/^nameserver\s+([^\s]+)/m)?.[1]

    return windowsHost ? `http://${windowsHost}:8080` : localTarget
  } catch {
    return localTarget
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      proxy: {
        '/api': {
          target: getApiProxyTarget(env.VITE_API_PROXY_TARGET),
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  }
})
