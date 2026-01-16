import axios, { AxiosInstance } from 'axios'
import { prisma } from './db'

interface ProwlarrIndexer {
  id: number
  name: string
  protocol: string
  categories: { id: number; name: string }[]
}

interface ProwlarrSearchResult {
  guid: string
  title: string
  indexer: string
  indexerId: number
  size: number
  seeders?: number
  leechers?: number
  publishDate: string
  downloadUrl?: string
  infoUrl?: string
  categories: { id: number; name: string }[]
}

interface ProwlarrSettings {
  url: string
  apiKey: string
}

// Category IDs in Prowlarr for books
const EBOOK_CATEGORIES = [7000, 7010, 7020, 7030, 7040, 7050, 7060]
const AUDIOBOOK_CATEGORIES = [3030]

class ProwlarrClient {
  private client: AxiosInstance | null = null
  private settings: ProwlarrSettings | null = null

  async initialize(): Promise<boolean> {
    const settings = await prisma.settings.findUnique({
      where: { id: 'default' },
    })

    if (!settings?.prowlarrUrl || !settings?.prowlarrApiKey) {
      return false
    }

    this.settings = {
      url: settings.prowlarrUrl.replace(/\/$/, ''),
      apiKey: settings.prowlarrApiKey,
    }

    this.client = axios.create({
      baseURL: `${this.settings.url}/api/v1`,
      headers: {
        'X-Api-Key': this.settings.apiKey,
      },
      timeout: 30000,
    })

    return true
  }

  private async ensureClient(): Promise<AxiosInstance> {
    if (!this.client) {
      const initialized = await this.initialize()
      if (!initialized || !this.client) {
        throw new Error('Prowlarr is not configured')
      }
    }
    return this.client
  }

  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      const client = await this.ensureClient()
      await client.get('/health')
      return { success: true, message: 'Connection successful' }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          return { success: false, message: 'Invalid API key' }
        }
        return { success: false, message: `Connection failed: ${error.message}` }
      }
      return { success: false, message: 'Connection failed' }
    }
  }

  async getIndexers(): Promise<ProwlarrIndexer[]> {
    try {
      const client = await this.ensureClient()
      const response = await client.get('/indexer')
      return response.data
    } catch (error) {
      console.error('Failed to get indexers:', error)
      return []
    }
  }

  async searchEbooks(query: string): Promise<ProwlarrSearchResult[]> {
    try {
      const client = await this.ensureClient()
      const response = await client.get('/search', {
        params: {
          query,
          categories: EBOOK_CATEGORIES.join(','),
          type: 'search',
        },
      })
      return response.data
    } catch (error) {
      console.error('Prowlarr ebook search error:', error)
      return []
    }
  }

  async searchAudiobooks(query: string): Promise<ProwlarrSearchResult[]> {
    try {
      const client = await this.ensureClient()
      const response = await client.get('/search', {
        params: {
          query,
          categories: AUDIOBOOK_CATEGORIES.join(','),
          type: 'search',
        },
      })
      return response.data
    } catch (error) {
      console.error('Prowlarr audiobook search error:', error)
      return []
    }
  }

  async search(
    query: string,
    type: 'ebook' | 'audiobook' | 'both'
  ): Promise<ProwlarrSearchResult[]> {
    const categories =
      type === 'ebook'
        ? EBOOK_CATEGORIES
        : type === 'audiobook'
        ? AUDIOBOOK_CATEGORIES
        : [...EBOOK_CATEGORIES, ...AUDIOBOOK_CATEGORIES]

    try {
      const client = await this.ensureClient()
      const response = await client.get('/search', {
        params: {
          query,
          categories: categories.join(','),
          type: 'search',
        },
      })
      return response.data
    } catch (error) {
      console.error('Prowlarr search error:', error)
      return []
    }
  }

  async grabRelease(
    guid: string,
    indexerId: number
  ): Promise<{ success: boolean; message: string }> {
    try {
      const client = await this.ensureClient()
      await client.post('/release', {
        guid,
        indexerId,
      })
      return { success: true, message: 'Release grabbed successfully' }
    } catch (error) {
      console.error('Prowlarr grab error:', error)
      if (axios.isAxiosError(error)) {
        return { success: false, message: error.response?.data?.message || error.message }
      }
      return { success: false, message: 'Failed to grab release' }
    }
  }

  formatSize(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB', 'TB']
    let size = bytes
    let unitIndex = 0

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024
      unitIndex++
    }

    return `${size.toFixed(2)} ${units[unitIndex]}`
  }
}

export const prowlarr = new ProwlarrClient()
export type { ProwlarrIndexer, ProwlarrSearchResult }
