import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

/**
 * PlaceholderButtons 组件 - 占位按钮
 * 
 * 功能：
 * 1. AI小助手占位按钮
 * 2. 留言板占位按钮
 * 3. 管理员功能：添加装备按钮
 * 4. 扁平小按钮，图标在左、文字在右，占用更少空间
 */
function PlaceholderButtons() {
  const navigate = useNavigate()
  const { isAdmin } = useAuthStore()

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {/* AI小助手占位按钮 */}
        <button
          type="button"
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-full border border-blue-200 bg-blue-50 text-[11px] text-gray-700 hover:bg-blue-100 transition-colors"
        >
          <span className="text-sm">🤖</span>
          <span>AI小助手</span>
        </button>

        {/* 留言板占位按钮 */}
        <button
          type="button"
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-full border border-blue-200 bg-blue-50 text-[11px] text-gray-700 hover:bg-blue-100 transition-colors"
        >
          <span className="text-sm">💬</span>
          <span>留言板</span>
        </button>
      </div>

      {/* 管理员功能：添加装备按钮 */}
      {isAdmin && (
        <button
          onClick={() => navigate('/add-equipment')}
          className="w-full px-4 py-2 bg-military-green text-white rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
        >
          ➕ 添加装备
        </button>
      )}
    </div>
  )
}

export default PlaceholderButtons
