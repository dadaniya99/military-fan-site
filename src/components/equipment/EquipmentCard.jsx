import { useAuthStore } from '@/store/authStore'

/**
 * EquipmentCard 组件 - 装备卡片
 * 
 * 功能：
 * 1. 展示装备图片，底部叠加渐变蒙层和文字
 * 2. 支持点击交互，跳转到详情页
 * 3. 管理员模式显示拖动手柄
 * 4. 支持拖动排序（管理员模式）
 * 
 * 样式特点：
 * - 卡片就是一张图片
 * - 底部渐变蒙层叠加文字
 * - 悬停效果：放大、阴影加深
 * - 拖动时透明度降低
 */
function EquipmentCard({ equipment, onClick, isDragging = false, dragHandleProps }) {
  const { isAdmin } = useAuthStore()
  const { name, summary, thumbnail_url, is_featured } = equipment
  const cardImage = thumbnail_url

  return (
    <div
      onClick={onClick}
      className={`relative rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-200 hover:scale-[1.03] cursor-pointer ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      {/* 管理员模式：精选标记 + 拖动手柄 */}
      {isAdmin && (
        <div className="absolute top-2 right-2 flex items-center gap-2 z-10">
          {is_featured && (
            <span className="bg-yellow-400 text-yellow-900 text-xs px-2 py-1 rounded-full font-medium shadow-sm">
              ⭐ 精选
            </span>
          )}
          <div
            {...(dragHandleProps || {})}
            className="text-white/80 hover:text-white bg-black/30 rounded-full w-8 h-8 flex items-center justify-center backdrop-blur-sm cursor-move"
            onClick={(e) => e.stopPropagation()}
          >
            ☰
          </div>
        </div>
      )}

      {/* 背景图 */}
      {cardImage ? (
        <img
          src={cardImage}
          alt={name}
          className="w-full h-36 object-cover"
          loading="lazy"
        />
      ) : (
        <div className="w-full h-36 bg-gray-300 flex items-center justify-center">
          <span className="text-gray-400 text-5xl">🎖️</span>
        </div>
      )}

      {/* 底部渐变蒙层 */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3">
        {/* 装备名称 */}
        <h3 className="text-white font-bold text-sm mb-1 line-clamp-1">
          {name}
        </h3>
        {/* 一句话介绍 */}
        <p className="text-white/90 text-xs line-clamp-2">
          {summary || '暂无简介'}
        </p>
      </div>
    </div>
  )
}

export default EquipmentCard
