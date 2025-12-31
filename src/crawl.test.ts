import { describe, expect, it } from 'vitest'
import { normalizeURL, getH1FromHTML, getFirstParagraphFromHTML, getImagesFromHTML, getURLsFromHTML, extractPageData } from './crawl'
const baseURL = 'https://example.com/path/'
describe('normalizeURL', () => {
    it('quita el protocolo http', () => {
        expect(normalizeURL('http://example.com')).toBe('example.com')
    })

    it('quita el protocolo https', () => {
        expect(normalizeURL('https://example.com')).toBe('example.com')
    })

    it('mantiene el pathname', () => {
        expect(normalizeURL('https://example.com/path')).toBe('example.com/path')
    })

    it('quita el slash final', () => {
        expect(normalizeURL('https://example.com/path/')).toBe('example.com/path')
    })

    it('trata igual URLs con y sin slash final', () => {
        expect(normalizeURL('https://example.com/path/'))
            .toBe(normalizeURL('https://example.com/path'))
    })

    it('normaliza URLs con http y https como iguales', () => {
        expect(normalizeURL('http://example.com/path'))
            .toBe(normalizeURL('https://example.com/path'))
    })

    it('ignora query params', () => {
        expect(normalizeURL('https://example.com/path?query=123'))
            .toBe('example.com/path')
    })

    it('ignora hashes', () => {
        expect(normalizeURL('https://example.com/path#section'))
            .toBe('example.com/path')
    })
})
describe("getH1FromHTML", () => {
    it("retorna el texto del h1 simple", () => {
        const html = "<h1>Hola</h1>";
        expect(getH1FromHTML(html)).toBe("Hola");
    });

    it("retorna string vacío si no existe h1", () => {
        const html = "<p>Sin título</p>";
        expect(getH1FromHTML(html)).toBe("");
    });

    it("retorna solo el primer h1 si hay varios", () => {
        const html = `
      <h1>Primero</h1>
      <h1>Segundo</h1>
    `;
        expect(getH1FromHTML(html)).toBe("Primero");
    });

    it("incluye texto interno aunque tenga tags hijos", () => {
        const html = `
      <h1>Hola <span>Mundo</span></h1>
    `;
        expect(getH1FromHTML(html)).toBe("Hola Mundo");
    });

    it("mantiene saltos de línea y espacios internos", () => {
        const html = `
      <h1>
        Hola
        Mundo
      </h1>
    `;
        expect(getH1FromHTML(html)).toContain("Hola");
        expect(getH1FromHTML(html)).toContain("Mundo");
    });

    it("funciona con HTML incompleto o mal formado", () => {
        const html = "<h1>Hola";
        expect(getH1FromHTML(html)).toBe("Hola");
    });

    it("no falla con string vacío", () => {
        expect(getH1FromHTML("")).toBe("");
    });
});
describe("getFirstParagraphFromHTML", () => {
    it("retorna el texto del primer párrafo", () => {
        const html = `
      <html>
        <body>
          <p>Primer párrafo</p>
          <p>Segundo párrafo</p>
        </body>
      </html>
    `;

        expect(getFirstParagraphFromHTML(html)).toBe("Primer párrafo");
    });

    it("retorna string vacío si no hay párrafos", () => {
        const html = `
      <html>
        <body>
          <h1>Título</h1>
        </body>
      </html>
    `;

        expect(getFirstParagraphFromHTML(html)).toBe("");
    });

    it("retorna el texto aunque el p tenga tags hijos", () => {
        const html = `
      <p>Hola <strong>mundo</strong></p>
    `;

        expect(getFirstParagraphFromHTML(html)).toBe("Hola mundo");
    });
});


describe('getURLsFromHTML', () => {
    it('extrae una URL absoluta', () => {
        const html = `<a href="https://google.com">Google</a>`
        expect(getURLsFromHTML(html, baseURL)).toEqual([
            'https://google.com/'
        ])
    })

    it('resuelve URLs relativas', () => {
        const html = `<a href="/about">About</a>`
        expect(getURLsFromHTML(html, baseURL)).toEqual([
            'https://example.com/about'
        ])
    })

    it('resuelve URLs relativas sin slash inicial', () => {
        const html = `<a href="contact">Contact</a>`
        expect(getURLsFromHTML(html, baseURL)).toEqual([
            'https://example.com/path/contact'
        ])
    })

    it('maneja múltiples links', () => {
        const html = `
      <a href="/a">A</a>
      <a href="/b">B</a>
    `
        expect(getURLsFromHTML(html, baseURL)).toEqual([
            'https://example.com/a',
            'https://example.com/b'
        ])
    })

    it('ignora <a> sin href', () => {
        const html = `<a>Sin link</a>`
        expect(getURLsFromHTML(html, baseURL)).toEqual([])
    })

    it('ignora href vacío', () => {
        const html = `<a href="">Vacío</a>`
        expect(getURLsFromHTML(html, baseURL)).toEqual([])
    })

    it('ignora URLs inválidas', () => {
        const html = `<a href="ht!tp://mal">Malo</a>`
        expect(getURLsFromHTML(html, baseURL)).toEqual([])
    })

    it('retorna array vacío si no hay links', () => {
        const html = `<p>hola</p>`
        expect(getURLsFromHTML(html, baseURL)).toEqual([])
    })
})

describe('getImagesFromHTML', () => {
    it('extrae una imagen absoluta', () => {
        const html = `<img src="https://cdn.com/img.png" />`
        expect(getImagesFromHTML(html, baseURL)).toEqual([
            'https://cdn.com/img.png'
        ])
    })

    it('resuelve imágenes relativas', () => {
        const html = `<img src="/img.png" />`
        expect(getImagesFromHTML(html, baseURL)).toEqual([
            'https://example.com/img.png'
        ])
    })

    it('resuelve imágenes relativas sin slash', () => {
        const html = `<img src="img.png" />`
        expect(getImagesFromHTML(html, baseURL)).toEqual([
            'https://example.com/path/img.png'
        ])
    })

    it('maneja múltiples imágenes', () => {
        const html = `
      <img src="/a.png" />
      <img src="/b.png" />
    `
        expect(getImagesFromHTML(html, baseURL)).toEqual([
            'https://example.com/a.png',
            'https://example.com/b.png'
        ])
    })

    it('ignora img sin src', () => {
        const html = `<img />`
        expect(getImagesFromHTML(html, baseURL)).toEqual([])
    })

    it('ignora src vacío', () => {
        const html = `<img src="" />`
        expect(getImagesFromHTML(html, baseURL)).toEqual([])
    })

    it('ignora src inválido', () => {
        const html = `<img src="://bad" />`
        expect(getImagesFromHTML(html, baseURL)).toEqual([])
    })

    it('retorna array vacío si no hay imágenes', () => {
        const html = `<div></div>`
        expect(getImagesFromHTML(html, baseURL)).toEqual([])
    })
})
describe('extractPageData', () => {
    it('extractPageData basic', () => {
        const inputURL = 'https://blog.boot.dev'
        const inputBody = `
      <html><body>
        <h1>Test Title</h1>
        <p>This is the first paragraph.</p>
        <a href="/link1">Link 1</a>
        <img src="/image1.jpg" alt="Image 1">
      </body></html>
    `

        const actual = extractPageData(inputBody, inputURL)

        const expected = {
            url: 'https://blog.boot.dev',
            h1: 'Test Title',
            first_paragraph: 'This is the first paragraph.',
            outgoing_links: ['https://blog.boot.dev/link1'],
            image_urls: ['https://blog.boot.dev/image1.jpg'],
        }

        expect(actual).toEqual(expected)
    })

    it('extractPageData empty page', () => {
        const inputURL = 'https://example.com'
        const inputBody = `<html><body></body></html>`

        const actual = extractPageData(inputBody, inputURL)

        expect(actual).toEqual({
            url: 'https://example.com',
            h1: '',
            first_paragraph: '',
            outgoing_links: [],
            image_urls: [],
        })
    })
    it('extracts multiple links and images', () => {
        const inputURL = 'https://example.com'
        const inputBody = `
    <html><body>
      <h1>Main title</h1>
      <p>First paragraph</p>
      <a href="/a">A</a>
      <a href="https://other.com/b">B</a>
      <img src="/img1.png">
      <img src="https://cdn.com/img2.png">
    </body></html>
  `

        const actual = extractPageData(inputBody, inputURL)

        expect(actual).toEqual({
            url: inputURL,
            h1: 'Main title',
            first_paragraph: 'First paragraph',
            outgoing_links: [
                'https://example.com/a',
                'https://other.com/b',
            ],
            image_urls: [
                'https://example.com/img1.png',
                'https://cdn.com/img2.png',
            ],
        })
    })
    it('ignores invalid url schemes', () => {
        const inputURL = 'https://example.com'
        const inputBody = `
    <html><body>
      <h1>Title</h1>
      <p>Paragraph</p>
      <a href="ftp://bad.com">bad</a>
      <a href="ht!tp://broken">broken</a>
      <a href="/ok">ok</a>
    </body></html>
  `

        const actual = extractPageData(inputBody, inputURL)

        expect(actual.outgoing_links).toEqual([
            'https://example.com/ok',
        ])
    })
    it('uses only the first h1', () => {
        const inputURL = 'https://example.com'
        const inputBody = `
    <html><body>
      <h1>First</h1>
      <h1>Second</h1>
      <p>Paragraph</p>
    </body></html>
  `

        const actual = extractPageData(inputBody, inputURL)

        expect(actual.h1).toBe('First')
    })
    it('uses only the first paragraph', () => {
        const inputURL = 'https://example.com'
        const inputBody = `
    <html><body>
      <p>First paragraph</p>
      <p>Second paragraph</p>
    </body></html>
  `

        const actual = extractPageData(inputBody, inputURL)

        expect(actual.first_paragraph).toBe('First paragraph')
    })
    it('ignores links and images without href/src', () => {
        const inputURL = 'https://example.com'
        const inputBody = `
    <html><body>
      <h1>Title</h1>
      <p>Paragraph</p>
      <a>no href</a>
      <img>
    </body></html>
  `

        const actual = extractPageData(inputBody, inputURL)

        expect(actual.outgoing_links).toEqual([])
        expect(actual.image_urls).toEqual([])
    })

})