import axios from 'axios'

const OPEN_LIBRARY_API = 'https://openlibrary.org'
const OPEN_LIBRARY_COVERS = 'https://covers.openlibrary.org'

export interface OpenLibraryBook {
  key: string
  title: string
  author_name?: string[]
  first_publish_year?: number
  cover_i?: number
  isbn?: string[]
  language?: string[]
  subject?: string[]
  publisher?: string[]
  number_of_pages_median?: number
  ratings_average?: number
}

export interface OpenLibraryWork {
  key: string
  title: string
  description?: string | { value: string }
  covers?: number[]
  subjects?: string[]
  authors?: { author: { key: string } }[]
}

export interface OpenLibraryAuthor {
  key: string
  name: string
  bio?: string | { value: string }
  photos?: number[]
}

export interface BookSearchResult {
  id: string
  title: string
  author: string
  coverUrl: string | null
  publishedYear: number | null
  isbn: string | null
  description: string | null
  subjects: string[]
}

export interface SearchResponse {
  books: BookSearchResult[]
  total: number
  page: number
  totalPages: number
}

function getCoverUrl(coverId: number | undefined, size: 'S' | 'M' | 'L' = 'M'): string | null {
  if (!coverId) return null
  return `${OPEN_LIBRARY_COVERS}/b/id/${coverId}-${size}.jpg`
}

function getDescription(desc: string | { value: string } | undefined): string | null {
  if (!desc) return null
  if (typeof desc === 'string') return desc
  return desc.value || null
}

export async function searchBooks(
  query: string,
  page: number = 1,
  limit: number = 20
): Promise<SearchResponse> {
  try {
    const offset = (page - 1) * limit
    const response = await axios.get(`${OPEN_LIBRARY_API}/search.json`, {
      params: {
        q: query,
        offset,
        limit,
        fields: 'key,title,author_name,first_publish_year,cover_i,isbn,subject',
      },
    })

    const { docs, numFound } = response.data

    const books: BookSearchResult[] = docs.map((book: OpenLibraryBook) => ({
      id: book.key.replace('/works/', ''),
      title: book.title,
      author: book.author_name?.join(', ') || 'Unknown Author',
      coverUrl: getCoverUrl(book.cover_i, 'M'),
      publishedYear: book.first_publish_year || null,
      isbn: book.isbn?.[0] || null,
      description: null, // Not available in search results
      subjects: book.subject?.slice(0, 5) || [],
    }))

    return {
      books,
      total: numFound,
      page,
      totalPages: Math.ceil(numFound / limit),
    }
  } catch (error) {
    console.error('Open Library search error:', error)
    return {
      books: [],
      total: 0,
      page: 1,
      totalPages: 0,
    }
  }
}

export async function searchBooksByAuthor(
  author: string,
  page: number = 1,
  limit: number = 20
): Promise<SearchResponse> {
  return searchBooks(`author:${author}`, page, limit)
}

export async function searchBooksByISBN(isbn: string): Promise<BookSearchResult | null> {
  try {
    const response = await axios.get(`${OPEN_LIBRARY_API}/isbn/${isbn}.json`)
    const book = response.data

    // Get work details for more info
    if (book.works?.[0]?.key) {
      const workResponse = await axios.get(`${OPEN_LIBRARY_API}${book.works[0].key}.json`)
      const work = workResponse.data as OpenLibraryWork

      // Get author name
      let authorName = 'Unknown Author'
      if (work.authors?.[0]?.author?.key) {
        const authorResponse = await axios.get(`${OPEN_LIBRARY_API}${work.authors[0].author.key}.json`)
        authorName = (authorResponse.data as OpenLibraryAuthor).name
      }

      return {
        id: work.key.replace('/works/', ''),
        title: work.title,
        author: authorName,
        coverUrl: getCoverUrl(work.covers?.[0], 'M'),
        publishedYear: book.publish_date ? parseInt(book.publish_date) : null,
        isbn,
        description: getDescription(work.description),
        subjects: work.subjects?.slice(0, 5) || [],
      }
    }

    return null
  } catch (error) {
    console.error('Open Library ISBN search error:', error)
    return null
  }
}

export async function getBookDetails(workId: string): Promise<BookSearchResult | null> {
  try {
    const response = await axios.get(`${OPEN_LIBRARY_API}/works/${workId}.json`)
    const work = response.data as OpenLibraryWork

    // Get author name
    let authorName = 'Unknown Author'
    if (work.authors?.[0]?.author?.key) {
      const authorResponse = await axios.get(`${OPEN_LIBRARY_API}${work.authors[0].author.key}.json`)
      authorName = (authorResponse.data as OpenLibraryAuthor).name
    }

    return {
      id: workId,
      title: work.title,
      author: authorName,
      coverUrl: getCoverUrl(work.covers?.[0], 'L'),
      publishedYear: null, // Would need to fetch from editions
      isbn: null,
      description: getDescription(work.description),
      subjects: work.subjects?.slice(0, 10) || [],
    }
  } catch (error) {
    console.error('Open Library get book error:', error)
    return null
  }
}

export async function getTrendingBooks(limit: number = 20): Promise<BookSearchResult[]> {
  // Open Library doesn't have a trending API, so we search for popular subjects
  const popularSubjects = ['fiction', 'fantasy', 'science_fiction', 'mystery', 'romance']
  const subject = popularSubjects[Math.floor(Math.random() * popularSubjects.length)]

  try {
    const response = await axios.get(`${OPEN_LIBRARY_API}/subjects/${subject}.json`, {
      params: { limit },
    })

    return response.data.works.map((work: {
      key: string
      title: string
      authors?: { name: string }[]
      cover_id?: number
      first_publish_year?: number
    }) => ({
      id: work.key.replace('/works/', ''),
      title: work.title,
      author: work.authors?.map((a) => a.name).join(', ') || 'Unknown Author',
      coverUrl: getCoverUrl(work.cover_id, 'M'),
      publishedYear: work.first_publish_year || null,
      isbn: null,
      description: null,
      subjects: [subject],
    }))
  } catch (error) {
    console.error('Open Library trending error:', error)
    return []
  }
}
