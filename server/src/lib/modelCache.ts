import { getDb } from '../db/index.js';

interface ModelInfo {
  id: number;
  platform: string;
  model_id: string;
  display_name: string;
  enabled: number;
  supports_vision: number;
  intelligence_rank: number;
  context_window: number | null;
}

interface FallbackInfo {
  model_db_id: number;
  priority: number;
  enabled: number;
}

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

class ModelCache {
  private modelCache: Map<number, ModelInfo> = new Map();
  private fallbackCache: FallbackInfo[] = [];
  private lastRefresh: number = 0;

  private shouldRefresh(): boolean {
    return Date.now() - this.lastRefresh > CACHE_TTL_MS;
  }

  refresh(): void {
    const db = getDb();

    const models = db.prepare(`
      SELECT id, platform, model_id, display_name, enabled, supports_vision, intelligence_rank, context_window
      FROM models
    `).all() as ModelInfo[];

    this.modelCache.clear();
    for (const model of models) {
      this.modelCache.set(model.id, model);
    }

    this.fallbackCache = db.prepare(`
      SELECT model_db_id, priority, enabled
      FROM fallback_config
      ORDER BY priority ASC
    `).all() as FallbackInfo[];

    this.lastRefresh = Date.now();
  }

  getModel(id: number): ModelInfo | undefined {
    if (this.shouldRefresh()) this.refresh();
    return this.modelCache.get(id);
  }

  getModelByModelId(modelId: string): ModelInfo | undefined {
    if (this.shouldRefresh()) this.refresh();
    for (const model of this.modelCache.values()) {
      if (model.model_id === modelId) return model;
    }
    return undefined;
  }

  getModelByDisplayName(displayName: string): ModelInfo | undefined {
    if (this.shouldRefresh()) this.refresh();
    for (const model of this.modelCache.values()) {
      if (model.display_name === displayName) return model;
    }
    return undefined;
  }

  getFallbackChain(): FallbackInfo[] {
    if (this.shouldRefresh()) this.refresh();
    return this.fallbackCache;
  }

  invalidate(): void {
    this.lastRefresh = 0;
  }
}

export const modelCache = new ModelCache();
