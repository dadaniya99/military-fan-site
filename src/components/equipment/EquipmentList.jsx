import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  DndContext,
  closestCenter,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { supabase } from '@/services/supabase'
import { useAuthStore } from '@/store/authStore'
import { useEquipmentDragDrop } from '@/hooks/useEquipmentDragDrop'
import EquipmentCard from './EquipmentCard'
import shandongImage from '../../../pics/山东舰.jpeg'
import liaoningImage from '../../../pics/辽宁舰.jpeg'

/**
 * EquipmentList 组件 - 装备列表
 *
 * 功能：
 * 1. 从 Supabase 获取装备数据：无搜索时仅当前标签页，搜索≥2字时跨所有标签页
 * 2. 单列纵向布局展示装备卡片
 * 3. 支持搜索（名称、简介），跨海军/空军/陆军/火箭军
 * 4. 处理加载、错误、空数据状态
 * 5. 标签页切换 fade 动画；跨标签搜索时禁用拖动排序
 *
 * @param {Object} props
 * @param {string} props.tab - 当前标签页（无搜索时筛选用）
 * @param {string} props.searchQuery - 搜索关键词；≥2 字时跨全站搜索
 * @param {string} props.animationKey - 动画 key（通常等于 tab）
 */
function EquipmentList({ tab, searchQuery = '', animationKey }) {
  const navigate = useNavigate()
  const { isAdmin } = useAuthStore()
  
  // 状态管理
  const [equipments, setEquipments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  // 记住mock数据的位置（用于切换标签页后恢复）
  // 从localStorage读取保存的位置，如果没有则使用空对象
  const [mockPositions, setMockPositions] = useState(() => {
    try {
      const saved = localStorage.getItem('equipment-mock-positions')
      return saved ? JSON.parse(saved) : {}
    } catch (err) {
      console.warn('读取mock位置失败:', err)
      return {}
    }
  })
  // 使用ref保存最新的equipments，用于在拖动结束后获取最新状态
  const equipmentsRef = useRef(equipments)
  useEffect(() => {
    equipmentsRef.current = equipments
  }, [equipments])

  // 有搜索词且≥2字时，跨所有标签页搜索；否则只查当前标签页
  const isSearching = !!(searchQuery && searchQuery.trim().length >= 2)

  // 获取装备数据的函数（提取出来，可以在其他地方调用）
  const fetchEquipments = async () => {
      setLoading(true)
      setError(null)

      try {
        let query = supabase
          .from('equipments')
          .select('id, name, summary, thumbnail_url, tags, order, is_featured')

        if (isSearching) {
          // 跨所有标签页搜索：不加 .eq('tab')，只按关键词过滤，按 tab 再 order 排序
          const searchTerm = `%${searchQuery.trim()}%`
          query = query
            .or(`name.ilike.${searchTerm},summary.ilike.${searchTerm}`)
            .order('tab', { ascending: true })
            .order('order', { ascending: true })
        } else {
          // 无搜索或不足2字：只查当前标签页
          query = query.eq('tab', tab).order('order', { ascending: true })
        }

        const { data, error: queryError } = await query

        if (queryError) {
          console.error('查询装备数据失败:', queryError.message)
          setError('加载失败，请刷新重试')
          return
        }

        let list = data || []
        console.log(`📥 ${isSearching ? '全标签搜索' : `[${tab}]`} 装备:`, list.map((eq) => ({ id: eq.id, name: eq.name, order: eq.order })))

        // 山东舰/辽宁舰 mock：仅在海军且未跨标签搜索时插入
        if (tab === 'navy' && !isSearching) {
          const hasShandong = list.some((item) => item.name === '山东舰')
          const hasLiaoning = list.some((item) => item.name === '辽宁舰')

          // 创建mock数据对象
          const mockShandong = {
            id: 'mock-local-shandong',
            name: '山东舰',
            summary: '中国第二艘航空母舰，首艘国产航母，用于验证与编队训练。',
            thumbnail_url: shandongImage,
            tags: ['航母', '海军'],
          }
          const mockLiaoning = {
            id: 'mock-local-liaoning',
            name: '辽宁舰',
            summary: '中国第一艘航空母舰，标志中国海军进入航母时代。',
            thumbnail_url: liaoningImage,
            tags: ['航母', '海军'],
          }

          // 如果有保存的位置，按位置插入；否则插入到末尾
          if (!hasShandong) {
            const position = mockPositions['mock-local-shandong']
            if (position !== undefined && position >= 0 && position <= list.length) {
              list.splice(position, 0, mockShandong)
              console.log(`📍 按保存位置插入山东舰到位置 ${position}`)
            } else {
              list.push(mockShandong)
              console.log(`📍 插入山东舰到末尾（位置 ${list.length - 1}）`)
            }
          }

          if (!hasLiaoning) {
            const position = mockPositions['mock-local-liaoning']
            if (position !== undefined && position >= 0 && position <= list.length) {
              list.splice(position, 0, mockLiaoning)
              console.log(`📍 按保存位置插入辽宁舰到位置 ${position}`)
            } else {
              list.push(mockLiaoning)
              console.log(`📍 插入辽宁舰到末尾（位置 ${list.length - 1}）`)
            }
          }
        }

        setEquipments(list)
      } catch (err) {
        console.error('获取装备数据出错:', err)
        setError('加载失败，请刷新重试')
      } finally {
        setLoading(false)
      }
    }

  // 当 tab 或 searchQuery 变化时，重新获取数据
  useEffect(() => {
    fetchEquipments()
  }, [tab, searchQuery])

  // 拖动排序功能（仅管理员模式）
  // 不传入刷新回调，保存后不立即刷新，保持本地状态
  // 只有在切换标签页时才会重新获取数据
  const { activeId, sensors, handleDragStart, handleDragEnd: originalHandleDragEnd } =
    useEquipmentDragDrop(equipments, setEquipments)

  // 包装handleDragEnd，在拖动结束后保存mock位置
  const handleDragEnd = async (event) => {
    await originalHandleDragEnd(event)
    // 拖动结束后，equipments状态已经更新，现在更新mock位置
    // 使用setTimeout确保状态已更新，然后使用ref获取最新状态
    setTimeout(() => {
      const newMockPositions = { ...mockPositions }
      equipmentsRef.current.forEach((eq, index) => {
        if (String(eq.id).startsWith('mock-local-')) {
          newMockPositions[eq.id] = index
        }
      })
      setMockPositions(newMockPositions)
      // 同时保存到localStorage，以便刷新页面后恢复
      try {
        localStorage.setItem('equipment-mock-positions', JSON.stringify(newMockPositions))
        console.log('📍 更新mock数据位置并保存到localStorage:', newMockPositions)
      } catch (err) {
        console.warn('保存mock位置到localStorage失败:', err)
        console.log('📍 更新mock数据位置（未保存到localStorage）:', newMockPositions)
      }
    }, 100)
  }

  // 点击卡片，跳转到详情页
  const handleCardClick = (equipmentId) => {
    // 本地示例数据（mock-local-前缀）仅用于展示效果，不跳转详情
    if (!equipmentId || String(equipmentId).startsWith('mock-local-')) return
    navigate(`/equipment/${equipmentId}`)
  }

  // 使用animationKey或tab作为动画key
  const key = animationKey || tab

  // 渲染普通列表（非管理员模式或加载中/错误/空数据）
  const renderNormalList = () => (
    <div className="space-y-3">
      {equipments.map((equipment) => (
        <EquipmentCard
          key={equipment.id}
          equipment={equipment}
          onClick={() => handleCardClick(equipment.id)}
        />
      ))}
    </div>
  )

  // 渲染可拖动列表（管理员模式）
  const renderSortableList = () => {
    // 如果只有一个或没有装备，不启用拖动
    if (equipments.length <= 1) {
      return renderNormalList()
    }

    return (
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={equipments.map((eq) => eq.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3">
            {equipments.map((equipment) => (
              <SortableItem
                key={equipment.id}
                id={equipment.id}
                equipment={equipment}
                isDragging={activeId === equipment.id}
                onClick={() => handleCardClick(equipment.id)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    )
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={key}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{
          duration: 0.2,
          ease: 'easeInOut',
        }}
      >
        {/* 加载中状态 */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="text-gray-500">加载中...</div>
          </div>
        )}

        {/* 错误状态 */}
        {!loading && error && (
          <div className="flex justify-center items-center py-12">
            <div className="text-red-500">{error}</div>
          </div>
        )}

        {/* 空数据状态 */}
        {!loading && !error && equipments.length === 0 && (
          <div className="flex justify-center items-center py-12">
            <div className="text-gray-500">
              {searchQuery && searchQuery.trim().length >= 2
                ? '未找到相关装备'
                : '管理员正在加速更新'}
            </div>
          </div>
        )}

        {/* 正常渲染装备列表（单列纵向布局）；跨标签搜索时禁用拖动 */}
        {!loading && !error && equipments.length > 0 && (
          <>
            {isAdmin && !isSearching ? renderSortableList() : renderNormalList()}
          </>
        )}
      </motion.div>
    </AnimatePresence>
  )
}

// SortableItem组件（内部组件）
function SortableItem({ id, equipment, isDragging, onClick }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <EquipmentCard
        equipment={equipment}
        onClick={onClick}
        isDragging={isDragging}
        dragHandleProps={listeners}
      />
    </div>
  )
}

export default EquipmentList
