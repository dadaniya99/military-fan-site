import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/Home'
import EquipmentDetail from './components/equipment/EquipmentDetail'
import AddEquipment from './pages/AddEquipment'
import EditEquipment from './pages/EditEquipment'
import ProtectedRoute from './components/common/ProtectedRoute'
import { useAuthStore } from './store/authStore'

function App() {
  const init = useAuthStore((state) => state.init)

  // 初始化：检查现有session
  useEffect(() => {
    init()
  }, [init])

  return (
    <BrowserRouter>
      <Routes>
        {/* 根路径重定向到海军 */}
        <Route path="/" element={<Navigate to="/navy" replace />} />

        {/* 4个军种标签页都使用 HomePage 组件 */}
        <Route path="/navy" element={<HomePage />} />
        <Route path="/air-force" element={<HomePage />} />
        <Route path="/army" element={<HomePage />} />
        <Route path="/rocket-force" element={<HomePage />} />

        {/* 编辑装备（须在 /equipment/:id 之前，避免 :id 匹配到 edit） */}
        <Route
          path="/equipment/:id/edit"
          element={
            <ProtectedRoute>
              <EditEquipment />
            </ProtectedRoute>
          }
        />
        {/* 装备详情页 */}
        <Route path="/equipment/:id" element={<EquipmentDetail />} />

        {/* 添加装备页面（仅管理员） */}
        <Route
          path="/add-equipment"
          element={
            <ProtectedRoute>
              <AddEquipment />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
