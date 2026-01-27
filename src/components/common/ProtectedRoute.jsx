import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

/**
 * ProtectedRoute 组件 - 保护路由，只有管理员可以访问
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - 要保护的内容
 */
function ProtectedRoute({ children }) {
  const { isAdmin, loading } = useAuthStore()

  // 如果还在加载中，显示加载提示
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    )
  }

  // 如果不是管理员，重定向到首页
  if (!isAdmin) {
    return <Navigate to="/navy" replace />
  }

  // 是管理员，显示内容
  return <>{children}</>
}

export default ProtectedRoute
