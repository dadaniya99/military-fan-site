/**
 * EquipmentCard 组件 - 装备卡片
 * 
 * 功能：
 * 1. 展示装备缩略图、名称、简介和标签
 * 2. 支持点击交互，跳转到详情页
 * 3. 管理员模式显示拖动手柄
 * 
 * @param {Object} props
 * @param {Object} props.equipment - 装备数据 { id, name, summary, thumbnail_url, tags }
 * @param {Function} props.onClick - 点击卡片时的回调函数
 * @param {boolean} props.isAdmin - 是否为管理员模式（可选，默认 false）
 */
function EquipmentCard({ equipment, onClick, isAdmin = false }) {
  const { name, summary, thumbnail_url, tags } = equipment

  return (
    <div
      className="bg-white border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105 hover:-translate-y-1 cursor-pointer relative"
      onClick={onClick}
    >
      {/* 管理员模式：拖动手柄 */}
      {isAdmin && (
        <div className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 z-10">
          ☰
        </div>
      )}

      {/* 缩略图 */}
      {thumbnail_url ? (
        <img
          src={thumbnail_url}
          alt={name}
          className="w-full h-40 object-cover"
        />
      ) : (
        <div className="w-full h-40 bg-gray-200 flex items-center justify-center">
          <span className="text-gray-400 text-4xl">🎖️</span>
        </div>
      )}

      {/* 内容区域 */}
      <div className="p-4">
        {/* 装备名称 */}
        <h3 className="text-military-green font-bold text-lg mb-1 truncate">
          {name}
        </h3>

        {/* 一句话介绍 */}
        <p className="text-gray-600 text-sm mb-2 line-clamp-2">
          {summary || '暂无简介'}
        </p>

        {/* 标签 */}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tags.map((tag, index) => (
              <span
                key={index}
                className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default EquipmentCard
