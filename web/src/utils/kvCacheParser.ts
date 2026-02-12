import type { KvCacheDump } from '../types/kv-cache'

export interface KvCacheParseResult {
  ok: boolean
  error?: string
  data?: KvCacheDump
}

type UnknownRecord = Record<string, unknown>

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function isPositiveInteger(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) > 0
}

function validateTensorStats(
  value: unknown,
  path: string,
  expectedHeads: number,
): { ok: true; data: { shape: number[]; bytes_total: number; bytes_by_head: number[] } } | { ok: false; error: string } {
  if (!isRecord(value)) {
    return { ok: false, error: `${path} must be an object` }
  }

  const shape = value.shape
  const bytesTotal = value.bytes_total
  const bytesByHead = value.bytes_by_head

  if (!Array.isArray(shape) || shape.length === 0 || !shape.every(isPositiveInteger)) {
    return { ok: false, error: `${path}.shape must be a non-empty number array` }
  }
  if (!isNonNegativeNumber(bytesTotal)) {
    return { ok: false, error: `${path}.bytes_total must be a non-negative number` }
  }
  if (
    !Array.isArray(bytesByHead) ||
    bytesByHead.length !== expectedHeads ||
    !bytesByHead.every(isNonNegativeNumber)
  ) {
    return { ok: false, error: `${path}.bytes_by_head must match num_heads` }
  }

  const sumBytesByHead = bytesByHead.reduce((sum, item) => sum + item, 0)
  if (sumBytesByHead !== bytesTotal) {
    return { ok: false, error: `${path}.bytes_by_head sum must equal bytes_total` }
  }

  return {
    ok: true,
    data: {
      shape,
      bytes_total: bytesTotal,
      bytes_by_head: bytesByHead,
    },
  }
}

export function parseKvCacheJson(raw: unknown): KvCacheParseResult {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Input must be an object' }
  }

  if (!('schema_version' in raw) || !('meta' in raw) || !('layers' in raw)) {
    return { ok: false, error: 'Missing required top-level fields' }
  }

  if (typeof raw.schema_version !== 'string' || raw.schema_version.trim().length === 0) {
    return { ok: false, error: 'schema_version must be a non-empty string' }
  }

  const meta = raw.meta
  if (!isRecord(meta)) {
    return { ok: false, error: 'meta must be an object' }
  }

  const requiredMetaFields: Array<keyof typeof meta> = [
    'model_name',
    'dtype',
    'bytes_per_element',
    'batch_size',
    'sequence_length',
  ]
  for (const field of requiredMetaFields) {
    if (!(field in meta)) {
      return { ok: false, error: `meta.${field} is required` }
    }
  }

  if (typeof meta.model_name !== 'string' || meta.model_name.trim().length === 0) {
    return { ok: false, error: 'meta.model_name must be a non-empty string' }
  }
  if (typeof meta.dtype !== 'string' || meta.dtype.trim().length === 0) {
    return { ok: false, error: 'meta.dtype must be a non-empty string' }
  }
  if (!isPositiveInteger(meta.bytes_per_element)) {
    return { ok: false, error: 'meta.bytes_per_element must be a positive integer' }
  }
  if (!isPositiveInteger(meta.batch_size)) {
    return { ok: false, error: 'meta.batch_size must be a positive integer' }
  }
  if (!isPositiveInteger(meta.sequence_length)) {
    return { ok: false, error: 'meta.sequence_length must be a positive integer' }
  }

  if (!Array.isArray(raw.layers)) {
    return { ok: false, error: 'layers must be an array' }
  }

  const parsedLayers: KvCacheDump['layers'] = []
  for (let index = 0; index < raw.layers.length; index += 1) {
    const layer = raw.layers[index]
    const layerPath = `layers[${index}]`

    if (!isRecord(layer)) {
      return { ok: false, error: `${layerPath} must be an object` }
    }

    const requiredLayerFields = ['layer_index', 'num_heads', 'head_dim', 'key', 'value']
    for (const field of requiredLayerFields) {
      if (!(field in layer)) {
        return { ok: false, error: `${layerPath}.${field} is required` }
      }
    }

    if (!Number.isInteger(layer.layer_index) || (layer.layer_index as number) < 0) {
      return { ok: false, error: `${layerPath}.layer_index must be a non-negative integer` }
    }
    if (!isPositiveInteger(layer.num_heads)) {
      return { ok: false, error: `${layerPath}.num_heads must be a positive integer` }
    }
    if (!isPositiveInteger(layer.head_dim)) {
      return { ok: false, error: `${layerPath}.head_dim must be a positive integer` }
    }

    const keyStats = validateTensorStats(layer.key, `${layerPath}.key`, layer.num_heads)
    if (!keyStats.ok) {
      return { ok: false, error: keyStats.error }
    }

    const valueStats = validateTensorStats(layer.value, `${layerPath}.value`, layer.num_heads)
    if (!valueStats.ok) {
      return { ok: false, error: valueStats.error }
    }

    const layerIndex = layer.layer_index as number
    const numHeads = layer.num_heads as number
    const headDim = layer.head_dim as number

    parsedLayers.push({
      layer_index: layerIndex,
      num_heads: numHeads,
      head_dim: headDim,
      key: keyStats.data,
      value: valueStats.data,
    })
  }

  return {
    ok: true,
    data: {
      schema_version: raw.schema_version,
      meta: {
        model_name: meta.model_name,
        dtype: meta.dtype,
        bytes_per_element: meta.bytes_per_element,
        batch_size: meta.batch_size,
        sequence_length: meta.sequence_length,
      },
      layers: parsedLayers,
    },
  }
}
