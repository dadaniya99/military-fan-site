import { useNavigate, useLocation } from 'react-router-dom'
import { TABS } from '@/utils/constants'

/**
 * TabNavigation 组件 - 军种标签页导航
 * 
 * 功能：
 * 1. 显示4个标签页：海军、空军、陆军、火箭军
 * 2. 根据当前 URL 高亮选中的标签页
 * 3. 点击标签页时切换路由
 */
function TabNavigation() {
  const navigate = useNavigate()
  const location = useLocation()

  // 获取当前选中的标签页（从 URL pathname 判断）
  const getCurrentTab = () => {
    const path = location.pathname
    const tab = TABS.find((t) => t.path === path)
    return tab?.id || 'navy' // 默认选中海军
  }

  const currentTab = getCurrentTab()

  // 根据标签颜色类型返回对应的 Tailwind 类名
  const getTabStyles = (tab, isActive) => {
    if (!isActive) {
      return 'text-gray-600 border-b-2 border-transparent'
    }

    // 选中状态：根据军种返回对应颜色
    const colorMap = {
      navy: 'text-navy-primary border-b-2 border-navy-primary',
      airforce: 'text-airforce-primary border-b-2 border-airforce-primary',
      army: 'text-army-primary border-b-2 border-army-primary',
      rocket: 'text-rocket-primary border-b-2 border-rocket-primary',
    }

    return colorMap[tab.color] || 'text-gray-600 border-b-2 border-gray-600'
  }

  // 点击标签页，导航到对应路由
  const handleTabClick = (tab) => {
    navigate(tab.path)
  }

  return (
    <nav className="flex justify-center border-b border-gray-200">
      {TABS.map((tab) => {
        const isActive = currentTab === tab.id
        const tabStyles = getTabStyles(tab, isActive)

        return (
          <button
            key={tab.id}
            className={`px-6 py-2 font-medium transition-colors ${tabStyles}`}
            onClick={() => handleTabClick(tab)}
          >
            {tab.name}
          </button>
        )
      })}
    </nav>
  )
}

export default TabNavigation
