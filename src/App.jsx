import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/Home'
import EquipmentDetail from './components/equipment/EquipmentDetail'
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

        {/* 装备详情页 */}
        <Route path="/equipment/:id" element={<EquipmentDetail />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
