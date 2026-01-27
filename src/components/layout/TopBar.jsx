import { useState } from 'react'
import SearchBar from '@/components/common/SearchBar'
import AdminLogoutButton from '@/components/admin/AdminLogoutButton'
import LoginModal from '@/components/admin/LoginModal'

/**
 * TopBar 组件 - 顶栏
 * 
 * 功能：
 * 1. 左侧显示网站标题"小白军迷科普站"（深军绿色）
 * 2. 中间显示搜索框
 * 3. 右侧显示退出按钮（管理员模式）和 copyright（可点击，触发登录弹窗）
 * 4. 固定在页面顶部
 */
function TopBar({ searchQuery, onSearch }) {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="container mx-auto px-4 h-10 flex items-center justify-between gap-4">
        {/* 左侧：标题 */}
        <h1 className="text-lg font-bold text-military-green shrink-0">
          小白军迷科普站
        </h1>

        {/* 中间：搜索框 */}
        <div className="flex-1 max-w-md mx-2">
          <SearchBar onSearch={onSearch} value={searchQuery} />
        </div>

        {/* 右侧区域 */}
        <div className="flex items-center gap-3 shrink-0">
          {/* 退出按钮（管理员模式） */}
          <AdminLogoutButton />

          {/* Copyright（登录入口） */}
          <button
            onClick={() => setIsLoginModalOpen(true)}
            className="text-xs text-gray-500 hover:text-military-green transition-colors cursor-pointer"
          >
            © 猫南北 2026
          </button>
        </div>
      </div>

      {/* 登录模态框 */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />
    </header>
  )
}

export default TopBar
