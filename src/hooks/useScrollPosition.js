import { useEffect, useRef } from 'react'

/**
 * useScrollPosition Hook - 滚动位置记忆
 * 
 * 功能：
 * 1. 保存每个标签页的滚动位置
 * 2. 切换标签页时恢复之前的位置
 * 3. 使用内存存储（useRef），每个标签页独立记忆
 * 
 * @param {string} key - 标签页的唯一标识（如 'navy', 'air-force'）
 * @returns {object} { containerRef, savePosition, restorePosition }
 */
export function useScrollPosition(key) {
  const containerRef = useRef(null)
  const positions = useRef({})

  // 保存当前滚动位置
  const savePosition = () => {
    if (containerRef.current) {
      positions.current[key] = containerRef.current.scrollTop
    }
  }

  // 恢复滚动位置
  const restorePosition = () => {
    if (containerRef.current && positions.current[key] !== undefined) {
      // 使用setTimeout确保DOM更新后再滚动
      setTimeout(() => {
        if (containerRef.current) {
          containerRef.current.scrollTop = positions.current[key] || 0
        }
      }, 0)
    }
  }

  return {
    containerRef,
    savePosition,
    restorePosition,
  }
}
