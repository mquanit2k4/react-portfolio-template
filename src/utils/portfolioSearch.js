export const stripHtml = (html) => (html || '').replace(/<[^>]*>/g, '')

/**
 * Filter portfolio items by search query against title, tags, and description.
 * @param {Array} items - Array of ArticleItemDataWrapper objects
 * @param {String} query - Search term
 * @returns {Array} Filtered items
 */
export function filterPortfolioItems(items, query) {
    if (!query || !query.trim()) return items

    const q = query.toLowerCase().trim()
    return items.filter(item => {
        const title = (item.locales?.title || '').toLowerCase()
        const text = stripHtml(item.locales?.text || '').toLowerCase()
        const tags = (item.locales?.tags || []).join(' ').toLowerCase()
        return title.includes(q) || text.includes(q) || tags.includes(q)
    })
}
