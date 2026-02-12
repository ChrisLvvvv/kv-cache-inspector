import { useEffect, useState, type ReactElement } from 'react'
import type { KvCacheDump } from './types/kv-cache'
import {
  parseKvCacheJson,
  type KvCacheParseResult,
} from './utils/kvCacheParser'

interface KvCacheSummary {
  totalLayers: number
  totalKvBytes: number
  totalHeads: number
}

interface AppLoadState {
  parseResult: KvCacheParseResult
  summary?: KvCacheSummary
}

function buildSummary(dump: KvCacheDump): KvCacheSummary {
  const totalLayers = dump.layers.length
  const totalHeads = dump.layers.reduce((sum, layer) => sum + layer.num_heads, 0)
  const totalKvBytes = dump.layers.reduce(
    (sum, layer) => sum + layer.key.bytes_total + layer.value.bytes_total,
    0,
  )

  return {
    totalLayers,
    totalKvBytes,
    totalHeads,
  }
}

function App() {
  const [loadState, setLoadState] = useState<AppLoadState | null>(null)

  useEffect(() => {
    let isCanceled = false

    const loadDemoKvCache = async () => {
      try {
        const response = await fetch('/demo-kv-cache.json')
        if (!response.ok) {
          throw new Error(`Failed to fetch demo-kv-cache.json: ${response.status}`)
        }

        const rawJson: unknown = await response.json()
        const parseResult = parseKvCacheJson(rawJson)
        const summary =
          parseResult.ok && parseResult.data
            ? buildSummary(parseResult.data)
            : undefined

        if (!isCanceled) {
          setLoadState({ parseResult, summary })
        }
      } catch (error) {
        if (!isCanceled) {
          const message =
            error instanceof Error
              ? error.message
              : 'Failed to load demo-kv-cache.json'

          setLoadState({
            parseResult: {
              ok: false,
              error: message,
            },
          })
        }
      }
    }

    loadDemoKvCache()

    return () => {
      isCanceled = true
    }
  }, [])

  useEffect(() => {
    if (!loadState) {
      return
    }

    console.log('[KV Cache] parse result:', loadState.parseResult)

    if (loadState.parseResult.ok && loadState.summary) {
      console.log('[KV Cache] summary:', loadState.summary)
    }
  }, [loadState])

  let mainContent: ReactElement
  if (!loadState) {
    mainContent = <p>Loading demo KV cache...</p>
  } else if (!loadState.parseResult.ok) {
    mainContent = (
      <p>Failed to load KV cache: {loadState.parseResult.error ?? 'Unknown error'}</p>
    )
  } else if (loadState.summary) {
    mainContent = (
      <div>
        <p>Total layers: {loadState.summary.totalLayers}</p>
        <p>Total KV bytes: {loadState.summary.totalKvBytes}</p>
        <p>Total heads: {loadState.summary.totalHeads}</p>
      </div>
    )
  } else {
    mainContent = <p>Failed to load KV cache: Summary is unavailable</p>
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>KV Cache Inspector</h1>
        <p>
          A web-based visualization tool for exploring KV cache behavior in
          large language models.
        </p>
      </header>

      <main className="app-main">
        {mainContent}
      </main>
    </div>
  )
}

export default App
