import { describe, expect, test } from 'vitest'
import { normalizeURL } from './crawl'

describe('normalizeURL', () => {
    test('quita el protocolo http', () => {
        expect(normalizeURL('http://example.com')).toBe('example.com')
    })

    test('quita el protocolo https', () => {
        expect(normalizeURL('https://example.com')).toBe('example.com')
    })

    test('mantiene el pathname', () => {
        expect(normalizeURL('https://example.com/path')).toBe('example.com/path')
    })

    test('quita el slash final', () => {
        expect(normalizeURL('https://example.com/path/')).toBe('example.com/path')
    })

    test('trata igual URLs con y sin slash final', () => {
        expect(normalizeURL('https://example.com/path/'))
            .toBe(normalizeURL('https://example.com/path'))
    })

    test('normaliza URLs con http y https como iguales', () => {
        expect(normalizeURL('http://example.com/path'))
            .toBe(normalizeURL('https://example.com/path'))
    })

    test('ignora query params', () => {
        expect(normalizeURL('https://example.com/path?query=123'))
            .toBe('example.com/path')
    })

    test('ignora hashes', () => {
        expect(normalizeURL('https://example.com/path#section'))
            .toBe('example.com/path')
    })
})
