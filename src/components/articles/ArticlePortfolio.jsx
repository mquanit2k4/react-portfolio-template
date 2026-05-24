import "./ArticlePortfolio.scss"
import React, {useEffect, useRef, useState} from 'react'
import Article from "/src/components/articles/base/Article.jsx"
import Transitionable from "/src/components/capabilities/Transitionable.jsx"
import {useViewport} from "/src/providers/ViewportProvider.jsx"
import {useConstants} from "/src/hooks/constants.js"
import AvatarView from "/src/components/generic/AvatarView.jsx"
import {Tag, Tags} from "/src/components/generic/Tags.jsx"
import ArticleItemPreviewMenu from "/src/components/articles/partials/ArticleItemPreviewMenu.jsx"
import {useLanguage} from "/src/providers/LanguageProvider.jsx"
import {filterPortfolioItems, stripHtml} from "/src/utils/portfolioSearch.js"

/**
 * @param {ArticleDataWrapper} dataWrapper
 * @param {Number} id
 * @return {JSX.Element}
 * @constructor
 */
function ArticlePortfolio({ dataWrapper, id }) {
    const [selectedItemCategoryId, setSelectedItemCategoryId] = useState(null)
    const [searchQuery, setSearchQuery] = useState('')

    return (
        <Article id={dataWrapper.uniqueId}
                 type={Article.Types.SPACING_DEFAULT}
                 dataWrapper={dataWrapper}
                 className={`article-portfolio`}
                 selectedItemCategoryId={selectedItemCategoryId}
                 setSelectedItemCategoryId={setSelectedItemCategoryId}>
            <ArticlePortfolioItems dataWrapper={dataWrapper}
                                   selectedItemCategoryId={selectedItemCategoryId}
                                   searchQuery={searchQuery}
                                   setSearchQuery={setSearchQuery}/>
        </Article>
    )
}

/**
 * @param {ArticleDataWrapper} dataWrapper
 * @param {String} selectedItemCategoryId
 * @param {String} searchQuery
 * @param {Function} setSearchQuery
 * @return {JSX.Element}
 * @constructor
 */
function ArticlePortfolioItems({ dataWrapper, selectedItemCategoryId, searchQuery, setSearchQuery }) {
    const constants = useConstants()
    const language = useLanguage()
    const viewport = useViewport()

    const [debouncedSearch, setDebouncedSearch] = useState('')

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300)
        return () => clearTimeout(timer)
    }, [searchQuery])

    const categoryFilteredItems = dataWrapper.getOrderedItemsFilteredBy(selectedItemCategoryId)
    const filteredItems = filterPortfolioItems(categoryFilteredItems, debouncedSearch)

    const customBreakpoint = viewport.getCustomBreakpoint(constants.SWIPER_BREAKPOINTS_FOR_THREE_SLIDES)
    const itemsPerRow = customBreakpoint?.slidesPerView || 1
    const itemsPerRowClass = `article-portfolio-items-${itemsPerRow}-per-row`

    const refreshFlag = dataWrapper.categories?.length
        ? `${selectedItemCategoryId}-${language.getSelectedLanguage()?.id}-${debouncedSearch}`
        : `${language.getSelectedLanguage()?.id}-${debouncedSearch}`

    const showSearch = dataWrapper.categories?.length > 0

    return (
        <>
            {showSearch && (
                <PortfolioSearchInput
                    value={searchQuery}
                    onChange={setSearchQuery}
                    resultCount={filteredItems.length}
                />
            )}

            {filteredItems.length === 0 ? (
                <PortfolioEmptyState onReset={() => setSearchQuery('')} />
            ) : dataWrapper.categories?.length ? (
                <Transitionable id={dataWrapper.uniqueId}
                                refreshFlag={refreshFlag}
                                delayBetweenItems={100}
                                animation={Transitionable.Animations.POP}
                                className={`article-portfolio-items ${itemsPerRowClass}`}>
                    {filteredItems.map((itemWrapper, key) => (
                        <ArticlePortfolioItem itemWrapper={itemWrapper} key={key}/>
                    ))}
                </Transitionable>
            ) : (
                <div className={`article-portfolio-items ${itemsPerRowClass} mb-3 mb-lg-2`}>
                    {filteredItems.map((itemWrapper, key) => (
                        <ArticlePortfolioItem itemWrapper={itemWrapper} key={key}/>
                    ))}
                </div>
            )}
        </>
    )
}

/**
 * @param {String} value
 * @param {Function} onChange
 * @param {Number} resultCount
 * @return {JSX.Element}
 */
function PortfolioSearchInput({ value, onChange, resultCount }) {
    const inputRef = useRef(null)

    const handleClear = () => {
        onChange('')
        inputRef.current?.focus()
    }

    return (
        <div className="portfolio-search-wrapper" role="search">
            <label htmlFor="portfolio-search-input" className="visually-hidden">
                Search portfolio by title, tag, or description
            </label>
            <div className="portfolio-search-inner">
                <span className="portfolio-search-icon" aria-hidden="true">
                    <i className="fa-solid fa-magnifying-glass"/>
                </span>
                <input
                    id="portfolio-search-input"
                    ref={inputRef}
                    type="search"
                    className="portfolio-search-input"
                    placeholder="Search by title, tag, or description..."
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    autoComplete="off"
                />
                {value && (
                    <button
                        className="portfolio-search-clear"
                        onClick={handleClear}
                        aria-label="Clear search"
                        type="button"
                    >
                        <i className="fa-solid fa-xmark"/>
                    </button>
                )}
            </div>
            <div
                className="visually-hidden"
                aria-live="polite"
                aria-atomic="true"
            >
                {value.trim() ? `${resultCount} result${resultCount !== 1 ? 's' : ''} found` : ''}
            </div>
        </div>
    )
}

/**
 * @param {Function} onReset
 * @return {JSX.Element}
 */
function PortfolioEmptyState({ onReset }) {
    return (
        <div className="portfolio-empty-state">
            <i className="fa-solid fa-folder-open portfolio-empty-state-icon"/>
            <p className="portfolio-empty-state-text">No projects match your search.</p>
            <button
                className="portfolio-empty-state-reset"
                onClick={onReset}
                type="button"
            >
                Clear search
            </button>
        </div>
    )
}

/**
 * @param {ArticleItemDataWrapper} itemWrapper
 * @return {JSX.Element}
 * @constructor
 */
function ArticlePortfolioItem({ itemWrapper }) {
    return (
        <div className={`article-portfolio-item`}>
            <AvatarView src={itemWrapper.img}
                        faIcon={itemWrapper.faIcon}
                        style={itemWrapper.faIconStyle}
                        alt={itemWrapper.imageAlt}
                        className={`article-portfolio-item-avatar`}/>

            <ArticlePortfolioItemTitle itemWrapper={itemWrapper}/>
            <ArticlePortfolioItemBody itemWrapper={itemWrapper}/>
            <ArticlePortfolioItemFooter itemWrapper={itemWrapper}/>
        </div>
    )
}

/**
 * @param {ArticleItemDataWrapper} itemWrapper
 * @return {JSX.Element}
 * @constructor
 */
function ArticlePortfolioItemTitle({ itemWrapper }) {
    return (
        <div className={`article-portfolio-item-title`}>
            <h5 className={`article-portfolio-item-title-main`}
                dangerouslySetInnerHTML={{__html: itemWrapper.locales.title || itemWrapper.placeholder}}/>

            <div className={`article-portfolio-item-title-category text-2`}
                 dangerouslySetInnerHTML={{__html: itemWrapper.category?.label }}/>
        </div>
    )
}

/**
 * @param {ArticleItemDataWrapper} itemWrapper
 * @return {JSX.Element}
 * @constructor
 */
function ArticlePortfolioItemBody({ itemWrapper }) {
    return (
        <div className={`article-portfolio-item-body`}>
            <Tags className={`article-portfolio-item-body-tags`}>
                {itemWrapper.locales.tags && Boolean(itemWrapper.locales.tags.length) && itemWrapper.locales.tags.map((tag, key) => (
                    <Tag key={key}
                         text={tag}
                         variant={Tag.Variants.DARK}
                         className={`article-portfolio-item-body-tag text-1`}/>
                ))}
            </Tags>

            <div className={`article-portfolio-item-body-description text-2`}
                 dangerouslySetInnerHTML={{__html: itemWrapper.locales.text}}/>
        </div>
    )
}

/**
 * @param {ArticleItemDataWrapper} itemWrapper
 * @return {JSX.Element}
 * @constructor
 */
function ArticlePortfolioItemFooter({ itemWrapper }) {
    const hasPreview = itemWrapper.preview
    const hasPreviewLinks = itemWrapper.preview?.hasLinks
    const hasScreenshotsOrVideo = itemWrapper.preview?.hasScreenshotsOrYoutubeVideo

    const previewMenuAvailable = hasPreview && (hasPreviewLinks || hasScreenshotsOrVideo)
    if(!previewMenuAvailable)
        return <></>

    return (
        <div className={`article-portfolio-item-footer`}>
            <ArticleItemPreviewMenu itemWrapper={itemWrapper}
                                    spaceBetween={true}
                                    className={`article-portfolio-item-footer-menu`}/>
        </div>
    )
}

export default ArticlePortfolio
