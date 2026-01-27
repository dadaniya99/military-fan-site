import { useNavigate, useLocation } from 'react-router-dom'
import { TABS } from '@/utils/constants'

/**
 * TabNavigation 组件 - 军种标签页导航
 * 
 * 功能：
 * 1. 显示4个标签页：海军、空军、陆军、火箭军
 * 2. 根据当前 URL 高亮选中的标签页
 * 3. 点击标签页时切换路由
 * 
 * 样式特点：
 * - 横向4个文本按钮
 * - 纯文字样式，字体较小
 * - 选中状态：深军绿色 + 加粗
 * - 未选中状态：灰色文字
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

  // 点击标签页，导航到对应路由
  const handleTabClick = (tab) => {
    navigate(tab.path)
  }

  return (
    <nav className="flex justify-center gap-3">
      {TABS.map((tab) => {
        const isActive = currentTab === tab.id

        return (
          <button
            key={tab.id}
            className={`font-medium transition-all whitespace-nowrap ${
              isActive
                ? 'text-military-green font-bold text-sm'
                : 'text-gray-500 hover:text-gray-700 text-xs'
            }`}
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
