import { describe, it, expect } from 'vitest'
import { filterPortfolioItems, stripHtml } from '../utils/portfolioSearch.js'

const mockItems = [
    {
        locales: {
            title: 'Fanpage Chatbot',
            text: 'An <b>AI-powered chatbot</b> built with <b>Python and Node.js</b>.',
            tags: ['Python', 'Node.js', 'AI', 'Chatbot'],
        },
    },
    {
        locales: {
            title: 'Student Grade Manager',
            text: 'A web application to manage academic records with <b>MySQL</b>.',
            tags: ['HTML', 'CSS', 'JavaScript', 'MySQL'],
        },
    },
    {
        locales: {
            title: 'Algorithm Visualizer',
            text: 'An interactive tool to visualize sorting algorithms.',
            tags: ['JavaScript', 'Algorithms', 'Data Structures'],
        },
    },
    {
        locales: {
            title: 'Library Management System',
            text: 'A desktop <b>Java application</b> for managing library books.',
            tags: ['Java', 'MySQL', 'OOP'],
        },
    },
]

describe('stripHtml', () => {
    it('removes HTML tags from a string', () => {
        expect(stripHtml('<b>Hello</b> <i>World</i>')).toBe('Hello World')
    })

    it('returns empty string for null/undefined', () => {
        expect(stripHtml(null)).toBe('')
        expect(stripHtml(undefined)).toBe('')
    })

    it('returns plain text unchanged', () => {
        expect(stripHtml('No tags here')).toBe('No tags here')
    })
})

describe('filterPortfolioItems', () => {
    it('Case 1: returns all items when search query is empty', () => {
        expect(filterPortfolioItems(mockItems, '')).toHaveLength(4)
        expect(filterPortfolioItems(mockItems, '   ')).toHaveLength(4)
        expect(filterPortfolioItems(mockItems, null)).toHaveLength(4)
    })

    it('Case 2: filters by title match (case-insensitive)', () => {
        const result = filterPortfolioItems(mockItems, 'chatbot')
        expect(result).toHaveLength(1)
        expect(result[0].locales.title).toBe('Fanpage Chatbot')
    })

    it('Case 2: filters by tag match', () => {
        const result = filterPortfolioItems(mockItems, 'mysql')
        expect(result).toHaveLength(2)
        const titles = result.map(r => r.locales.title)
        expect(titles).toContain('Student Grade Manager')
        expect(titles).toContain('Library Management System')
    })

    it('Case 2: filters by description match (strips HTML tags)', () => {
        const result = filterPortfolioItems(mockItems, 'sorting')
        expect(result).toHaveLength(1)
        expect(result[0].locales.title).toBe('Algorithm Visualizer')
    })

    it('Case 3: returns empty array when no items match', () => {
        const result = filterPortfolioItems(mockItems, 'react native')
        expect(result).toHaveLength(0)
    })

    it('Case 4: clearing search (empty string) restores full list', () => {
        const filtered = filterPortfolioItems(mockItems, 'python')
        expect(filtered).toHaveLength(1)

        const restored = filterPortfolioItems(mockItems, '')
        expect(restored).toHaveLength(4)
    })

    it('matches partial words in title', () => {
        const result = filterPortfolioItems(mockItems, 'grade')
        expect(result).toHaveLength(1)
        expect(result[0].locales.title).toBe('Student Grade Manager')
    })

    it('is case-insensitive for tags', () => {
        const upper = filterPortfolioItems(mockItems, 'JAVASCRIPT')
        const lower = filterPortfolioItems(mockItems, 'javascript')
        expect(upper).toHaveLength(lower.length)
        expect(upper.map(i => i.locales.title)).toEqual(lower.map(i => i.locales.title))
    })
})
