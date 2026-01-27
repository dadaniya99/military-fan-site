import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/services/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import j20Image from '../../../pics/歼20-2.jpeg'
import fujianImage from '../../../pics/福建舰02.jpg'

/**
 * HeroSection 组件 - Hero大图区
 * 
 * 功能：
 * 1. 显示精选装备的大图
 * 2. 底部渐变蒙层叠加文字
 * 3. 左右切换箭头（手动切换）
 * 4. 自动轮播（每15秒切换）
 * 5. 默认显示福建舰
 */
function HeroSection() {
  const navigate = useNavigate()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [equipments, setEquipments] = useState([])
  const [loading, setLoading] = useState(true)

  // 精选装备名称列表（默认第一个是福建舰）
  const FEATURED_EQUIPMENT_NAMES = [
    '福建舰',
    '歼-20',
    '055型驱逐舰',
    '东风-41',
  ]

  // 获取所有精选装备数据
  useEffect(() => {
    async function fetchFeaturedEquipments() {
      try {
        const { data, error } = await supabase
          .from('equipments')
          .select('*')
          .in('name', FEATURED_EQUIPMENT_NAMES)

        if (error) {
          console.error('获取精选装备失败:', error)
          return
        }

        // 按照FEATURED_EQUIPMENT_NAMES的顺序排序
        const sortedData = FEATURED_EQUIPMENT_NAMES
          .map((name) => data.find((eq) => eq.name === name))
          .filter(Boolean)

        setEquipments(sortedData.length > 0 ? sortedData : data || [])
      } catch (err) {
        console.error('获取精选装备出错:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchFeaturedEquipments()
  }, [])

  // 自动轮播
  useEffect(() => {
    if (equipments.length <= 1) return

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % equipments.length)
    }, 15000) // 15秒

    return () => clearInterval(timer)
  }, [equipments.length])

  // 手动切换
  const handlePrev = () => {
    if (equipments.length <= 1) return
    setCurrentIndex((prev) => (prev - 1 + equipments.length) % equipments.length)
  }

  const handleNext = () => {
    if (equipments.length <= 1) return
    setCurrentIndex((prev) => (prev + 1) % equipments.length)
  }

  // 跳转详情页
  const handleViewDetail = () => {
    const currentEquipment = equipments[currentIndex]
    if (currentEquipment?.id) {
      navigate(`/equipment/${currentEquipment.id}`)
    }
  }

  // 加载中状态
  if (loading) {
    return (
      <div className="h-full bg-gray-200 animate-pulse rounded-l-lg" />
    )
  }

  // 无数据状态
  if (equipments.length === 0) {
    return (
      <div className="h-full bg-gray-200 rounded-l-lg flex items-center justify-center">
        <span className="text-gray-400">暂无精选装备</span>
      </div>
    )
  }

  const currentEquipment = equipments[currentIndex]

  // 根据装备名称返回对应的本地展示图片（如果有）
  const getHeroImage = (equipment) => {
    if (!equipment) return null
    if (equipment.name === '歼-20') return j20Image
    if (equipment.name === '福建舰') return fujianImage
    return equipment.thumbnail_url
  }

  const heroImage = getHeroImage(currentEquipment)

  return (
    <div className="relative h-full rounded-l-lg overflow-hidden shadow-lg">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0"
        >
          {/* 大图 */}
          {heroImage ? (
            <img
              src={heroImage}
              alt={currentEquipment.name}
              className="w-full h-full object-cover"
              loading="eager"
            />
          ) : (
            <div className="w-full h-full bg-gray-300 flex items-center justify-center">
              <span className="text-6xl">🎖️</span>
            </div>
          )}

          {/* 渐变蒙层 */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

          {/* 内容叠加 */}
          <div className="absolute bottom-0 left-0 right-0 p-8">
            <h2 className="text-white text-4xl font-bold mb-3">
              {currentEquipment.name}
            </h2>
            <p className="text-white/90 text-lg mb-6 line-clamp-2">
              {currentEquipment.summary || '暂无简介'}
            </p>
            <button
              onClick={handleViewDetail}
              className="px-6 py-3 bg-military-green text-white rounded-lg hover:opacity-90 transition-opacity font-medium"
            >
              查看详情 →
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* 左右切换箭头（仅在有多张图片时显示） */}
      {equipments.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white text-xl transition-colors backdrop-blur-sm z-10"
            aria-label="上一张"
          >
            ←
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white text-xl transition-colors backdrop-blur-sm z-10"
            aria-label="下一张"
          >
            →
          </button>

          {/* 轮播指示器 */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            {equipments.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentIndex
                    ? 'bg-white w-6'
                    : 'bg-white/50 hover:bg-white/75'
                }`}
                aria-label={`切换到第${index + 1}张`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default HeroSection
