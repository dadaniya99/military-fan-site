import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/services/supabase'
import EquipmentCard from './EquipmentCard'

/**
 * EquipmentList 组件 - 装备列表
 * 
 * 功能：
 * 1. 从 Supabase 获取指定标签页的装备数据
 * 2. 使用 Grid 布局展示装备卡片
 * 3. 处理加载、错误、空数据状态
 * 
 * @param {Object} props
 * @param {string} props.tab - 当前标签页类型 ('navy' | 'air-force' | 'army' | 'rocket-force')
 * @param {boolean} props.isAdmin - 是否为管理员模式
 */
function EquipmentList({ tab, isAdmin = false }) {
  const navigate = useNavigate()
  
  // 状态管理
  const [equipments, setEquipments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // 当 tab 变化时，重新获取数据
  useEffect(() => {
    async function fetchEquipments() {
      setLoading(true)
      setError(null)

      try {
        // 从 equipments 表查询数据
        const { data, error: queryError } = await supabase
          .from('equipments')
          .select('id, name, summary, thumbnail_url, tags')
          .eq('tab', tab)
          .order('order', { ascending: true })

        if (queryError) {
          console.error('查询装备数据失败:', queryError.message)
          setError('加载失败，请刷新重试')
          return
        }

        setEquipments(data || [])
      } catch (err) {
        console.error('获取装备数据出错:', err)
        setError('加载失败，请刷新重试')
      } finally {
        setLoading(false)
      }
    }

    fetchEquipments()
  }, [tab])

  // 点击卡片，跳转到详情页
  const handleCardClick = (equipmentId) => {
    navigate(`/equipment/${equipmentId}`)
  }

  // 加载中状态
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-500">加载中...</div>
      </div>
    )
  }

  // 错误状态
  if (error) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-red-500">{error}</div>
      </div>
    )
  }

  // 空数据状态
  if (equipments.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-gray-500">管理员正在加速更新</div>
      </div>
    )
  }

  // 正常渲染装备列表
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {equipments.map((equipment) => (
        <EquipmentCard
          key={equipment.id}
          equipment={equipment}
          onClick={() => handleCardClick(equipment.id)}
          isAdmin={isAdmin}
        />
      ))}
    </div>
  )
}

export default EquipmentList
