import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '@/services/supabase'
import { useAuthStore } from '@/store/authStore'
import { PRESET_FIELDS } from '@/utils/constants'

/**
 * EquipmentDetail 组件 - 装备详情页
 * 
 * 功能：
 * 1. 展示装备全景图
 * 2. 显示标题区（装备名称 + 一句话介绍 + 标签）
 * 3. 基础信息卡片（立项时间、设计定位等）
 * 4. 详细介绍（Markdown渲染）
 * 5. 参数对比卡片（可选）
 * 6. 返回列表按钮
 */
function EquipmentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isAdmin = useAuthStore((s) => s.isAdmin)

  // 状态管理
  const [equipment, setEquipment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // 获取装备详情数据
  useEffect(() => {
    async function fetchEquipment() {
      setLoading(true)
      setError(null)

      try {
        const { data, error: queryError } = await supabase
          .from('equipments')
          .select('*')
          .eq('id', id)
          .single()

        if (queryError) {
          // 检查是否是数据不存在
          if (queryError.code === 'PGRST116') {
            setError('装备不存在')
          } else {
            console.error('查询装备详情失败:', queryError.message)
            setError('加载失败，请重试')
          }
          return
        }

        setEquipment(data)
      } catch (err) {
        console.error('获取装备详情出错:', err)
        setError('加载失败，请重试')
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchEquipment()
    }
  }, [id])

  // 返回列表：按装备所属军种跳到对应 tab 列表，避免从编辑页保存后 -1 回到编辑页
  const handleBack = () => {
    if (equipment?.tab) {
      navigate(`/${equipment.tab}`)
    } else {
      navigate(-1)
    }
  }

  // 删除装备
  const handleDelete = async () => {
    if (!equipment) return

    setDeleting(true)
    try {
      const { error: deleteError } = await supabase
        .from('equipments')
        .delete()
        .eq('id', id)

      if (deleteError) throw deleteError

      // 删除成功，跳转回对应标签页列表
      alert('删除成功')
      navigate(`/${equipment.tab}`)
    } catch (err) {
      console.error('删除装备失败:', err)
      alert('删除失败：' + err.message)
    } finally {
      setDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  // 获取字段ID对应的中文名称
  const getFieldName = (fieldId) => {
    const allFields = [
      ...PRESET_FIELDS.common,
      ...PRESET_FIELDS.airforce,
      ...PRESET_FIELDS.navy,
      ...PRESET_FIELDS.army,
      ...PRESET_FIELDS.rocket,
    ]
    const field = allFields.find(f => f.id === fieldId)
    return field?.name || fieldId
  }

  // 根据装备所属军种获取主题色
  const getTabColors = () => {
    const colorMap = {
      'navy': { light: 'bg-navy-light', primary: 'border-navy-primary' },
      'air-force': { light: 'bg-airforce-light', primary: 'border-airforce-primary' },
      'army': { light: 'bg-army-light', primary: 'border-army-primary' },
      'rocket-force': { light: 'bg-rocket-light', primary: 'border-rocket-primary' },
    }
    return colorMap[equipment?.tab] || { light: 'bg-gray-50', primary: 'border-gray-200' }
  }

  const tabColors = getTabColors()

  // 详情页顶部大图：使用后端 thumbnail_url（不再写死本地图，编辑后上传的新缩略图会正确展示）
  const getDetailImage = () => equipment?.thumbnail_url || null

  // 加载中状态
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500 text-lg">加载中...</div>
      </div>
    )
  }

  // 错误状态
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <div className="text-red-500 text-lg mb-4">{error}</div>
        <button
          onClick={handleBack}
          className="px-4 py-2 bg-military-green text-white rounded-lg hover:opacity-90"
        >
          返回列表
        </button>
      </div>
    )
  }

  return (
    <motion.div
      className="min-h-screen bg-gray-50"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* 固定在顶部的返回与编辑 */}
      <div className="sticky top-0 bg-white border-b z-10 px-4 py-3 shadow-sm">
        <div className="container mx-auto flex items-center justify-between">
          <button
            onClick={handleBack}
            className="flex items-center text-gray-700 hover:text-military-green transition-colors"
          >
            <span className="mr-2 text-lg">←</span>
            <span>返回列表</span>
          </button>
          {isAdmin && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
              >
                🗑️ 删除装备
              </button>
              <button
                onClick={() => navigate(`/equipment/${id}/edit`)}
                className="px-4 py-2 bg-military-green text-white rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
              >
                ✏️ 编辑装备
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 详情内容区域 */}
      <div className="container mx-auto px-4 py-6">
        <motion.div
          className="max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          {/* 全景图 */}
          <div className="w-full rounded-lg overflow-hidden mb-6 shadow-md">
            {getDetailImage() ? (
              <img
                src={getDetailImage()}
                alt={equipment?.name}
                className="w-full h-auto"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-64 bg-gray-200 flex items-center justify-center">
                <span className="text-6xl">🎖️</span>
              </div>
            )}
          </div>

          {/* 标题区：装备名称 + 一句话介绍 + 标签 */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <h1 className="text-3xl font-bold text-military-green mb-2">
              {equipment?.name}
            </h1>
            <p className="text-gray-600 mb-4">
              {equipment?.summary || '暂无简介'}
            </p>
            {equipment?.tags && equipment.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {equipment.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </motion.div>

          {/* 基础信息卡片 */}
          {equipment?.basic_info && Object.keys(equipment.basic_info).length > 0 && (
            <motion.div
              className={`bg-white rounded-lg p-6 mb-6 border-l-4 shadow-md ${tabColors.primary}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.3 }}
            >
              <h2 className="text-xl font-bold mb-4 text-gray-800">📋 基础信息</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(equipment.basic_info).map(([key, value]) => (
                  value && (
                    <div key={key} className="flex">
                      <span className="font-medium w-32 text-gray-700 shrink-0">{getFieldName(key)}:</span>
                      <span className="text-gray-600">{value}</span>
                    </div>
                  )
                ))}
              </div>
            </motion.div>
          )}

          {/* 详细介绍（HTML渲染） */}
          <motion.div
            className="bg-white rounded-lg p-6 mb-6 border border-gray-200"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            <h2 className="text-xl font-bold mb-4 text-gray-800">📖 详细介绍</h2>
            <div 
              className="prose prose-gray max-w-none"
              dangerouslySetInnerHTML={{ 
                __html: equipment?.content || '<p>暂无详细介绍</p>' 
              }}
            />
          </motion.div>

          {/* 参数对比卡片（可选，有数据时才显示） */}
          {equipment?.comparison_data && equipment.comparison_data.target && (
            <motion.div
              className="bg-blue-50 rounded-lg p-6 mb-6 border border-blue-200"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.5 }}
            >
              <h2 className="text-xl font-bold mb-4 text-gray-800">⚔️ 参数对比</h2>
              <p className="text-gray-600 mb-4">
                <span className="font-medium text-military-green">{equipment.name}</span>
                {' vs '}
                <span className="font-medium">{equipment.comparison_data.target}</span>
              </p>
              <div className="space-y-3">
                {equipment.comparison_data.params?.map((param, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-white rounded-lg px-4 py-3"
                  >
                    <span className="font-medium text-gray-700">{param.name}</span>
                    <div className="flex items-center gap-2">
                      <span className={param.advantage === 'our' ? 'text-green-600 font-medium' : 'text-gray-600'}>
                        {param.our}
                      </span>
                      <span className="text-gray-400">vs</span>
                      <span className={param.advantage === 'their' ? 'text-green-600 font-medium' : 'text-gray-600'}>
                        {param.their}
                      </span>
                      {param.advantage === 'our' && <span className="text-green-600">✅</span>}
                      {param.advantage === 'their' && <span className="text-red-500">❌</span>}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 底部留白 */}
          <div className="h-8"></div>
        </motion.div>
      </div>

      {/* 删除确认对话框 */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
          >
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              ⚠️ 确认删除
            </h3>
            <p className="text-gray-600 mb-6">
              确定要删除装备「<span className="font-semibold text-military-green">{equipment?.name}</span>」吗？
              <br />
              <span className="text-red-500 font-medium">此操作不可恢复！</span>
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                取消
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deleting ? '删除中...' : '确认删除'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}

export default EquipmentDetail
