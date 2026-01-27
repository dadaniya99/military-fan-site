import { useState, useEffect } from 'react'
import { useDebounce } from '@/hooks/useDebounce'
import searchIcon from '../../../pics/放大镜.png'

/**
 * SearchBar 组件 - 搜索框
 * 
 * 功能：
 * 1. 搜索输入框（带搜索图标）
 * 2. 实时搜索（防抖300ms）
 * 3. 清空搜索框恢复显示所有装备
 * 
 * @param {Object} props
 * @param {Function} props.onSearch - 搜索回调函数，参数为搜索关键词
 * @param {string} props.value - 外部受控输入值
 */
function SearchBar({ onSearch, value }) {
  const [query, setQuery] = useState(value || '')

  // 外部 value 变化时同步到内部状态
  useEffect(() => {
    if (typeof value === 'string') {
      setQuery(value)
    }
  }, [value])

  // 防抖处理（300ms）
  const debouncedQuery = useDebounce(query, 300)

  // 当防抖后的查询词变化时，触发搜索回调
  useEffect(() => {
    onSearch(debouncedQuery)
  }, [debouncedQuery, onSearch])

  // 清空搜索框
  const handleClear = () => {
    setQuery('')
  }

  return (
    <div className="relative">
      {/* 搜索图标 */}
      <img
        src={searchIcon}
        alt="搜索"
        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-60"
      />
      
      {/* 输入框 */}
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="搜索装备..."
        className="w-full pl-9 pr-8 py-1.5 bg-gray-100 border-0 rounded-md focus:ring-2 focus:ring-military-green focus:bg-white transition-all outline-none text-sm"
      />
      
      {/* 清空按钮（有输入时显示） */}
      {query && (
        <button
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors text-sm"
          aria-label="清空搜索"
        >
          ✕
        </button>
      )}
    </div>
  )
}

export default SearchBar
