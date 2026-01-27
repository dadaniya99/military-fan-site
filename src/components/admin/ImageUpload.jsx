import { useState } from 'react'
import { supabase } from '@/services/supabase'

/**
 * ImageUpload 组件 - 图片上传
 *
 * @param {Object} props
 * @param {string} props.value - 当前图片URL
 * @param {Function} props.onChange - 图片URL变化回调
 * @param {string} props.folder - Supabase Storage文件夹名称
 */
function ImageUpload({ value = '', onChange, folder = 'equipment-thumbnails' }) {
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState(value)

  // 选择图片
  const handleSelectImage = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      alert('请选择图片文件')
      return
    }

    // 验证文件大小（最大5MB）
    if (file.size > 5 * 1024 * 1024) {
      alert('图片大小不能超过5MB')
      return
    }

    setUploading(true)

    try {
      // 生成唯一文件名
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}.${fileExt}`
      const filePath = `${folder}/${fileName}`

      // 上传到Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('equipment-images')
        .upload(filePath, file)

      if (uploadError) {
        throw uploadError
      }

      // 获取公共URL
      const { data: { publicUrl } } = supabase.storage
        .from('equipment-images')
        .getPublicUrl(filePath)

      // 更新预览和回调
      setPreview(publicUrl)
      onChange(publicUrl)
    } catch (error) {
      console.error('上传图片失败:', error)
      alert('上传图片失败，请重试')
    } finally {
      setUploading(false)
    }
  }

  // 删除图片
  const handleRemoveImage = () => {
    setPreview('')
    onChange('')
  }

  return (
    <div className="space-y-2">
      {/* 图片预览 */}
      {preview ? (
        <div className="relative inline-block">
          <img
            src={preview}
            alt="预览"
            className="w-48 h-32 object-cover rounded-lg border border-gray-300"
          />
          <button
            onClick={handleRemoveImage}
            className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
            title="删除图片"
          >
            ×
          </button>
        </div>
      ) : (
        <div className="w-48 h-32 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
          <span className="text-gray-400 text-sm">暂无图片</span>
        </div>
      )}

      {/* 上传按钮 */}
      <div>
        <label className="inline-block">
          <input
            type="file"
            accept="image/*"
            onChange={handleSelectImage}
            disabled={uploading}
            className="hidden"
          />
          <span className={`inline-block px-4 py-2 bg-military-green text-white rounded hover:opacity-90 cursor-pointer text-sm ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
            {uploading ? '上传中...' : '选择图片'}
          </span>
        </label>
        <p className="text-xs text-gray-500 mt-1">支持 JPG、PNG、GIF 格式，最大5MB</p>
      </div>
    </div>
  )
}

export default ImageUpload
