import { useState, useEffect } from 'react'
import { supabase } from '@/services/supabase'

/**
 * Header 组件 - 网站顶部标题和 Slogan
 * 
 * 功能：
 * 1. 显示网站标题"小白军迷科普站"
 * 2. 从 Supabase 获取并显示 Slogan
 */
function Header() {
  // Slogan 状态，默认值作为后备
  const [slogan, setSlogan] = useState('现在的中国军迷有福了，想当年......')

  // 组件加载时从 Supabase 获取 Slogan
  useEffect(() => {
    async function fetchSlogan() {
      try {
        // 从 site_config 表查询 slogan 配置
        const { data, error } = await supabase
          .from('site_config')
          .select('value')
          .eq('key', 'slogan')
          .single()

        if (error) {
          console.warn('获取 Slogan 失败，使用默认值:', error.message)
          return
        }

        // 如果成功获取到数据，更新 slogan
        if (data?.value) {
          setSlogan(data.value)
        }
      } catch (err) {
        console.warn('获取 Slogan 出错，使用默认值:', err)
      }
    }

    fetchSlogan()
  }, [])

  return (
    <header>
      {/* 网站标题 */}
      <h1 className="text-4xl font-bold text-military-green text-center py-4">
        小白军迷科普站
      </h1>
      
      {/* Slogan */}
      <p className="text-center text-gray-600 mb-4">
        {slogan}
      </p>
    </header>
  )
}

export default Header
