/**
 * Sidebar 组件 - 右侧边栏
 * 
 * V1.0 占位组件，包含：
 * 1. 上半部分：AI小助手占位区域
 * 2. 下半部分：留言板占位区域
 * 
 * 这两个功能将在后续版本中实现
 */
function Sidebar() {
  return (
    <aside className="md:w-[30%] flex flex-col flex-1">
      {/* 上半部分 - AI小助手占位 */}
      <div className="flex-1 bg-blue-50 border border-gray-200 rounded-lg p-5 mb-4">
        <h3 className="font-bold text-gray-700 mb-3">
          【AI小助手】 🚧
        </h3>
        <div className="text-gray-600 text-center py-8">
          <div className="text-4xl mb-2">🤖</div>
          <p>功能开发中...</p>
          <p>敬请期待！</p>
        </div>
      </div>

      {/* 下半部分 - 留言板占位 */}
      <div className="flex-1 bg-blue-50 border border-gray-200 rounded-lg p-5">
        <h3 className="font-bold text-gray-700 mb-3">
          【留言板】 🚧
        </h3>
        <div className="text-gray-600 text-center py-8">
          <div className="text-4xl mb-2">💬</div>
          <p>功能开发中...</p>
          <p>敬请期待！</p>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
