import { JSDOM } from 'jsdom'
interface ExtractedPageData {
    url: string
    h1: string
    first_paragraph: string
    outgoing_links: string[]
    image_urls: string[]
}
export function normalizeURL(url: string): string {
    const parsedUrl = new URL(url)

    let normalized = `${parsedUrl.hostname}${parsedUrl.pathname}`

    if (normalized.endsWith('/')) {
        normalized = normalized.slice(0, -1)
    }

    return normalized
}
export function getH1FromHTML(html: string): string {
    let dom = new JSDOM(html)
    const document = dom.window.document;

    const h1 = document.querySelector("h1");
    return h1?.textContent ?? '';
}
export function getFirstParagraphFromHTML(html: string): string {
    let dom = new JSDOM(html);
    const document = dom.window.document;

    const p = document.querySelector("p");
    return p?.textContent ?? '';
}
function isValidURLString(url: string): boolean {
    // rechaza esquemas rotos tipo ://bad o ht!tp://
    if (url.includes('://') &&
        !url.startsWith('http://') &&
        !url.startsWith('https://')) {
        return false
    }

    return true
}

export function getURLsFromHTML(html: string, baseURL: string): string[] {
    const dom = new JSDOM(html)
    const document = dom.window.document

    const links = document.querySelectorAll('a')
    const urls: string[] = []

    for (const link of links) {
        const href = link.getAttribute('href')
        if (!href) continue
        if (!isValidURLString(href)) continue
        try {
            const url = new URL(href, baseURL).href
            urls.push(url)
        } catch {
            continue
        }
    }

    return urls
}

export function getImagesFromHTML(html: string, baseURL: string): string[] {
    const dom = new JSDOM(html)
    const document = dom.window.document

    const images = document.querySelectorAll('img')
    const urls: string[] = []

    for (const img of images) {
        const src = img.getAttribute('src')
        if (!src) continue
        if (!isValidURLString(src)) continue
        try {
            const url = new URL(src, baseURL).href
            urls.push(url)
        } catch {
            continue
        }
    }

    return urls
}
export function extractPageData(html: string, pageURL: string): ExtractedPageData {
    return {
        url: pageURL,
        h1: getH1FromHTML(html),
        first_paragraph: getFirstParagraphFromHTML(html),
        outgoing_links: getURLsFromHTML(html, pageURL),
        image_urls: getImagesFromHTML(html, pageURL),
    }
}