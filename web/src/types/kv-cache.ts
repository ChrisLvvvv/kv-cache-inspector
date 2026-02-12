/**
 * Top-level metadata for a single KV cache snapshot.
 */
export interface KvCacheMeta {
  model_name: string
  dtype: string
  bytes_per_element: number
  batch_size: number
  sequence_length: number
}

/**
 * Tensor memory stats for either key or value cache.
 */
export interface KvTensorStats {
  shape: number[]
  bytes_total: number
  bytes_by_head: number[]
}

/**
 * Per-layer KV cache stats used by MVP visualizations.
 */
export interface KvLayerStats {
  layer_index: number
  num_heads: number
  head_dim: number
  key: KvTensorStats
  value: KvTensorStats
}

/**
 * Full dump format for one KV cache snapshot.
 */
export interface KvCacheDump {
  schema_version: string
  meta: KvCacheMeta
  layers: KvLayerStats[]
}
