import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '@/services/supabase'
import RichTextEditor from './RichTextEditor'
import ImageUpload from './ImageUpload'
import { TABS, PRESET_FIELDS } from '@/utils/constants'

/**
 * AddEquipmentForm 组件 - 添加/编辑装备表单
 *
 * 功能：
 * 1. 装备基本信息（名称、分类、简介）
 * 2. 缩略图上传
 * 3. 详细内容（富文本编辑器）
 * 4. 保存到Supabase（INSERT 或 UPDATE）
 * 5. 成功后跳转到详情页
 *
 * @param {Object} props
 * @param {string} [props.equipmentId] - 装备ID（编辑模式）
 * @param {boolean} [props.isEditMode] - 是否为编辑模式
 */
function AddEquipmentForm({ equipmentId: propEquipmentId, isEditMode: propIsEditMode }) {
  const navigate = useNavigate()
  const params = useParams()

  const equipmentId = propEquipmentId ?? params.id
  const isEditMode = propIsEditMode ?? !!equipmentId

  // 表单状态
  const [formData, setFormData] = useState({
    name: '',
    tab: 'navy',
    summary: '',
    thumbnail_url: '',
    content: '',
    tags: [],
    is_featured: false,
    basic_info: {}, // 基础信息卡片数据
  })

  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(isEditMode)
  const [error, setError] = useState(null)

  // 获取当前标签页的预设字段
  const getCurrentTabFields = () => {
    const tabFieldMap = {
      'navy': PRESET_FIELDS.navy,
      'air-force': PRESET_FIELDS.airforce,
      'army': PRESET_FIELDS.army,
      'rocket-force': PRESET_FIELDS.rocket,
    }
    return [...PRESET_FIELDS.common, ...(tabFieldMap[formData.tab] || [])]
  }

  // 更新基础信息字段
  const updateBasicInfo = (fieldId, value) => {
    setFormData((prev) => ({
      ...prev,
      basic_info: {
        ...prev.basic_info,
        [fieldId]: value,
      },
    }))
  }

  // 加载装备数据（编辑模式）
  useEffect(() => {
    async function loadEquipment() {
      if (!isEditMode || !equipmentId) {
        setLoading(false)
        return
      }
      setLoading(true)
      setError(null)
      try {
        const { data, error: queryError } = await supabase
          .from('equipments')
          .select('*')
          .eq('id', equipmentId)
          .single()

        if (queryError) throw queryError

        if (data) {
          setFormData({
            name: data.name || '',
            tab: data.tab || 'navy',
            summary: data.summary || '',
            thumbnail_url: data.thumbnail_url || '',
            content: data.content || '',
            tags: Array.isArray(data.tags) ? data.tags : [],
            is_featured: !!data.is_featured,
            basic_info: data.basic_info || {},
          })
        }
      } catch (err) {
        console.error('加载装备数据失败:', err)
        setError('加载装备数据失败，请返回重试')
      } finally {
        setLoading(false)
      }
    }
    loadEquipment()
  }, [isEditMode, equipmentId])

  // 更新表单字段
  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  // 表单验证
  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('请输入装备名称')
      return false
    }

    if (!formData.summary.trim()) {
      setError('请输入一句话简介')
      return false
    }

    if (!formData.content.trim() || formData.content.trim() === '<p></p>') {
      setError('请输入详细内容')
      return false
    }

    if (!formData.thumbnail_url) {
      setError('请上传缩略图')
      return false
    }

    return true
  }

  // 保存装备（INSERT 或 UPDATE）
  const handleSave = async () => {
    if (!validateForm()) return

    setSaving(true)
    setError(null)

    try {
      if (isEditMode && equipmentId) {
        const { error: updateError } = await supabase
          .from('equipments')
          .update({
            name: formData.name.trim(),
            tab: formData.tab,
            summary: formData.summary.trim(),
            thumbnail_url: formData.thumbnail_url,
            content: formData.content,
            tags: formData.tags,
            is_featured: formData.is_featured,
            basic_info: formData.basic_info,
            updated_at: new Date().toISOString(),
          })
          .eq('id', equipmentId)

        if (updateError) throw updateError
        navigate(`/equipment/${equipmentId}`)
      } else {
        const { data: maxOrderData, error: maxOrderError } = await supabase
          .from('equipments')
          .select('order')
          .eq('tab', formData.tab)
          .order('order', { ascending: false })
          .limit(1)
          .maybeSingle()

        if (maxOrderError && maxOrderError.code !== 'PGRST116') throw maxOrderError
        const nextOrder = (maxOrderData?.order ?? 0) + 1

        const { data, error: insertError } = await supabase
          .from('equipments')
          .insert({
            name: formData.name.trim(),
            tab: formData.tab,
            summary: formData.summary.trim(),
            thumbnail_url: formData.thumbnail_url,
            content: formData.content,
            tags: formData.tags,
            is_featured: formData.is_featured,
            basic_info: formData.basic_info,
            order: nextOrder,
          })
          .select()
          .single()

        if (insertError) throw insertError
        navigate(`/equipment/${data.id}`)
      }
    } catch (err) {
      console.error('保存装备失败:', err)
      setError(err.message || '保存失败，请重试')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    if (isEditMode && equipmentId) {
      navigate(`/equipment/${equipmentId}`)
    } else {
      navigate(-1)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
        <div className="flex justify-center items-center py-12">
          <div className="text-gray-500">加载中...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-military-green mb-6">
        {isEditMode ? '编辑装备' : '添加新装备'}
      </h2>

      {/* 错误提示 */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded">
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* 装备名称 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            装备名称 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="例如：歼-20"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-military-green outline-none"
            disabled={saving}
          />
        </div>

        {/* 分类标签 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            分类 <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => updateField('tab', tab.id)}
                disabled={saving}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  formData.tab === tab.id
                    ? 'bg-military-green text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                } ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {tab.icon} {tab.name}
              </button>
            ))}
          </div>
        </div>

        {/* 一句话简介 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            一句话简介 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.summary}
            onChange={(e) => updateField('summary', e.target.value)}
            placeholder="例如：中国第五代隐身战斗机"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-military-green outline-none"
            disabled={saving}
          />
        </div>

        {/* 设为精选装备 */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="is_featured"
            checked={formData.is_featured}
            onChange={(e) => updateField('is_featured', e.target.checked)}
            className="w-4 h-4 text-military-green rounded focus:ring-military-green"
            disabled={saving}
          />
          <label htmlFor="is_featured" className="text-sm font-medium text-gray-700 cursor-pointer">
            ⭐ 设为精选装备（在首页Hero区轮播展示）
          </label>
        </div>

        {/* 基础信息卡片 */}
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            📋 基础信息 <span className="text-gray-500 font-normal">（选填）</span>
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {getCurrentTabFields().map((field) => (
              <div key={field.id}>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  {field.name}
                </label>
                <input
                  type="text"
                  value={formData.basic_info[field.id] || ''}
                  onChange={(e) => updateBasicInfo(field.id, e.target.value)}
                  placeholder={`请输入${field.name}`}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-military-green focus:border-transparent outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={saving}
                />
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-2">
            💡 提示：这些信息将显示在详情页的"基础信息"卡片中
          </p>
        </div>

        {/* 缩略图上传 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            缩略图 <span className="text-red-500">*</span>
          </label>
          <ImageUpload
            value={formData.thumbnail_url}
            onChange={(url) => updateField('thumbnail_url', url)}
          />
        </div>

        {/* 详细内容 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            详细内容 <span className="text-red-500">*</span>
          </label>
          <RichTextEditor
            value={formData.content}
            onChange={(html) => updateField('content', html)}
            placeholder="开始编写装备详细介绍..."
          />
        </div>

        {/* 按钮组 */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-military-green text-white rounded-lg hover:opacity-90 disabled:opacity-50 font-medium"
          >
            {saving ? '保存中...' : '保存'}
          </button>
          <button
            onClick={handleCancel}
            disabled={saving}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium disabled:opacity-50"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  )
}

export default AddEquipmentForm
