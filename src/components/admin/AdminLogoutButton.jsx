import { useAuthStore } from '@/store/authStore'

/**
 * AdminLogoutButton 组件 - 退出管理员模式按钮
 * 
 * 功能：
 * 1. 只在管理员模式下显示
 * 2. 点击退出登录
 * 3. 样式：小按钮，清晰可见
 */
function AdminLogoutButton() {
  const { isAdmin, signOut } = useAuthStore()

  if (!isAdmin) return null

  return (
    <button
      onClick={signOut}
      className="text-xs text-military-green hover:underline transition-colors"
    >
      退出管理员模式
    </button>
  )
}

export default AdminLogoutButton
