export function normalizeURL(url: string): string {
    const parsedUrl = new URL(url)

    let normalized = `${parsedUrl.hostname}${parsedUrl.pathname}`

    if (normalized.endsWith('/')) {
        normalized = normalized.slice(0, -1)
    }

    return normalized
}