import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import TopBar from '@/components/layout/TopBar'
import HeroSection from '@/components/layout/HeroSection'
import TabNavigation from '@/components/equipment/TabNavigation'
import EquipmentList from '@/components/equipment/EquipmentList'
import PlaceholderButtons from '@/components/common/PlaceholderButtons'
import { useScrollPosition } from '@/hooks/useScrollPosition'

/**
 * HomePage 组件 - 首页
 * 
 * 布局：
 * - 顶栏：TopBar（标题 + 搜索框 + copyright）
 * - 主内容区：左右分栏（80%:20%）
 *   - 左侧：HeroSection（Hero大图区）
 *   - 右侧：标签页导航 + 装备列表 + 占位按钮
 */
function HomePage() {
  const location = useLocation()
  const [searchQuery, setSearchQuery] = useState('')

  // 从当前 URL 路径确定选中的标签页
  const getCurrentTab = () => {
    const pathMap = {
      '/navy': 'navy',
      '/air-force': 'air-force',
      '/army': 'army',
      '/rocket-force': 'rocket-force',
    }
    return pathMap[location.pathname] || 'navy'
  }

  const currentTab = getCurrentTab()

  // 滚动位置记忆
  const { containerRef, savePosition, restorePosition } = useScrollPosition(currentTab)

  // 切换标签页前保存当前位置
  useEffect(() => {
    return () => {
      savePosition()
    }
  }, [currentTab, savePosition])

  // 切换标签页后恢复位置
  useEffect(() => {
    restorePosition()
  }, [currentTab, restorePosition])

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶栏（包含搜索框） */}
      <TopBar
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
      />

      {/* 主内容区域：左右分栏 */}
      <div className="flex-1 container mx-auto px-4 py-4">
        <div className="flex gap-4 h-[calc(100vh-80px)]">
          {/* 左侧：Hero大图区 (80%) */}
          <div className="w-[80%]">
            <HeroSection />
          </div>

          {/* 右侧：内容区 (20%) */}
          <div className="w-[20%] flex flex-col">
            {/* 标签页导航 */}
            <div className="mb-3 shrink-0">
              <TabNavigation />
            </div>

            {/* 装备列表（可滚动）- 添加containerRef用于滚动位置记忆 */}
            <div
              ref={containerRef}
              className="flex-1 overflow-y-auto px-3"
            >
              <EquipmentList
                tab={currentTab}
                searchQuery={searchQuery}
                animationKey={currentTab}
              />
            </div>

            {/* 占位按钮 */}
            <div className="mt-3 shrink-0">
              <PlaceholderButtons />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomePage
