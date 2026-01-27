import { useState } from 'react'
import {
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { supabase } from '@/services/supabase'
import { useAuthStore } from '@/store/authStore'

/**
 * useEquipmentDragDrop Hook - 拖动排序逻辑
 * 
 * @param {Array} equipments - 装备列表
 * @param {Function} setEquipments - 更新装备列表的函数
 * @param {Function} onOrderSaved - 可选：顺序保存成功后的回调（用于刷新数据）
 * @returns {object} 拖动相关的方法和状态
 */
export function useEquipmentDragDrop(equipments, setEquipments, onOrderSaved) {
  const { isAdmin } = useAuthStore()
  const [activeId, setActiveId] = useState(null)
  const [saving, setSaving] = useState(false)

  // 配置传感器：指针传感器，10px移动后才开始拖动
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 10, // 10px移动后才开始拖动
      },
    })
  )

  // 拖动开始
  const handleDragStart = (event) => {
    setActiveId(event.active.id)
  }

  // 拖动结束处理
  const handleDragEnd = async (event) => {
    const { active, over } = event

    setActiveId(null)

    if (!over || active.id === over.id) {
      return // 没有目标或位置没变，不处理
    }

    const oldIndex = equipments.findIndex((item) => item.id === active.id)
    const newIndex = equipments.findIndex((item) => item.id === over.id)

    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
      return // 无效的索引或位置没变
    }

    // 创建新数组
    const newEquipments = [...equipments]
    const [removed] = newEquipments.splice(oldIndex, 1)
    newEquipments.splice(newIndex, 0, removed)

    // 分离真实装备和mock数据
    const realEquipments = newEquipments.filter(
      (eq) => !String(eq.id).startsWith('mock-local-')
    )
    
    // 只给真实装备分配order（从1开始，连续递增）
    // 这样刷新后，数据库按order排序时，真实装备的顺序就是正确的
    const updatedRealEquipments = realEquipments.map((item, index) => ({
      ...item,
      order: index + 1,
    }))

    // 重新组合：保持mock数据在列表中的位置，但只更新真实装备的order
    const updatedEquipments = []
    let realIndex = 0
    for (const item of newEquipments) {
      if (String(item.id).startsWith('mock-local-')) {
        // mock数据保持原样（不参与order排序）
        updatedEquipments.push(item)
      } else {
        // 真实装备使用更新后的order
        updatedEquipments.push(updatedRealEquipments[realIndex])
        realIndex++
      }
    }
    
    console.log('🔄 拖动后重新计算的order:')
    console.log('真实装备:', updatedRealEquipments.map((eq) => ({ id: eq.id, name: eq.name, order: eq.order })))

    // 更新本地状态
    setEquipments(updatedEquipments)

    // 保存到Supabase（批量更新）
    try {
      // 检查是否已登录管理员
      if (!isAdmin) {
        throw new Error('需要管理员权限才能保存顺序')
      }

      // 检查Supabase session
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (!session) {
        throw new Error('未登录，请先登录管理员账号')
      }

      setSaving(true)
      await saveOrderToSupabase(updatedEquipments)
      showOrderSavedToast()
      
      // 如果提供了回调，调用它来刷新数据
      // 注意：不要立即刷新，因为刷新会重新从数据库获取数据，可能会覆盖本地状态
      // 只有在切换标签页时才会重新获取数据
      // 所以这里不调用 onOrderSaved，让用户手动切换标签页来验证
      // if (onOrderSaved) {
      //   setTimeout(() => {
      //     onOrderSaved()
      //   }, 100)
      // }
    } catch (error) {
      console.error('保存顺序失败:', error)
      // 如果保存失败，恢复原状态
      setEquipments(equipments)
      // 显示更详细的错误信息
      const errorMessage =
        error?.message || error?.toString() || '未知错误'
      alert(`保存顺序失败: ${errorMessage}\n\n请检查：\n1. 是否已登录管理员账号\n2. 网络连接是否正常\n3. 数据库权限（RLS策略）是否正确`)
    } finally {
      setSaving(false)
    }
  }

  return {
    activeId,
    sensors,
    handleDragStart,
    handleDragEnd,
    saving,
  }
}

// 保存order到Supabase
async function saveOrderToSupabase(equipments) {
  // 过滤掉mock数据（mock-local-前缀）
  const realEquipments = equipments.filter(
    (eq) => !String(eq.id).startsWith('mock-local-')
  )

  if (realEquipments.length === 0) {
    return // 没有真实数据需要保存
  }

  console.log('准备保存顺序，装备数量:', realEquipments.length)
  console.log('更新数据:', realEquipments.map((eq) => ({ id: eq.id, name: eq.name, order: eq.order })))
  
  // 重要：确保所有真实装备的order都被更新
  // 如果只有一个装备，也要确保它的order被正确更新
  if (realEquipments.length === 0) {
    console.warn('⚠️ 没有真实装备需要保存')
    return
  }

  // 使用批量更新：逐个更新每个装备的order字段
  // 使用 Promise.all 并行执行以提高效率
  const updatePromises = realEquipments.map((eq) =>
    supabase
      .from('equipments')
      .update({ order: eq.order })
      .eq('id', eq.id)
      .select() // 添加select以获取更新后的数据，验证是否成功
  )

  const results = await Promise.all(updatePromises)

  // 检查是否有任何更新失败
  const errors = results.filter((result) => result.error)
  if (errors.length > 0) {
    const firstError = errors[0].error
    console.error('批量更新失败:', firstError)
    throw new Error(`保存顺序失败: ${firstError.message || firstError}`)
  }

  // 检查是否真的更新了数据（检查返回的数据行数）
  const failedUpdates = results.filter(
    (result) => !result.error && (!result.data || result.data.length === 0)
  )
  if (failedUpdates.length > 0) {
    console.warn('部分更新可能失败，没有返回数据:', failedUpdates.length)
    // 不抛出错误，因为可能是RLS策略导致的，但至少尝试了更新
  }

  // 验证更新结果
  const successCount = results.filter(
    (result) => !result.error && result.data && result.data.length > 0
  ).length
  console.log(`成功更新 ${successCount}/${realEquipments.length} 个装备的顺序`)

  if (successCount === 0 && realEquipments.length > 0) {
    throw new Error(
      '更新失败：没有成功更新任何装备的顺序。请检查数据库权限（RLS策略）是否允许更新操作。'
    )
  }

  // 验证更新后的数据：重新查询一次，确认order确实被保存
  console.log('验证更新结果：重新查询数据...')
  const verifyQuery = await supabase
    .from('equipments')
    .select('id, name, order, tab')
    .in(
      'id',
      realEquipments.map((eq) => eq.id)
    )
    .order('order', { ascending: true })

  if (verifyQuery.error) {
    console.warn('验证查询失败:', verifyQuery.error)
  } else {
    console.log('验证查询结果（按order排序）:', verifyQuery.data.map((eq) => ({ id: eq.id, name: eq.name, order: eq.order, tab: eq.tab })))
    // 检查order是否匹配
    const orderMatches = realEquipments.every((eq) => {
      const dbItem = verifyQuery.data.find((item) => item.id === eq.id)
      const matches = dbItem && dbItem.order === eq.order
      if (!matches) {
        console.warn(`❌ 装备 ${eq.name} (${eq.id}) order不匹配: 预期=${eq.order}, 实际=${dbItem?.order}`)
      }
      return matches
    })
    if (!orderMatches) {
      console.warn('⚠️ 警告：更新后的order与预期不匹配！')
      console.log('预期:', realEquipments.map((eq) => ({ id: eq.id, name: eq.name, order: eq.order })))
      console.log('实际:', verifyQuery.data.map((eq) => ({ id: eq.id, name: eq.name, order: eq.order })))
    } else {
      console.log('✅ 验证通过：order已正确保存到数据库')
      console.log('📊 保存后的顺序:', verifyQuery.data.map((eq) => `${eq.name}(order=${eq.order})`).join(' → '))
    }
  }
}

// 显示"顺序已保存"提示
function showOrderSavedToast() {
  // 创建一个临时的提示元素
  const toast = document.createElement('div')
  toast.className =
    'fixed bottom-4 left-1/2 -translate-x-1/2 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg z-50 flex items-center gap-2'
  toast.innerHTML = '<span>✓</span><span>顺序已保存</span>'
  document.body.appendChild(toast)

  setTimeout(() => {
    toast.style.opacity = '0'
    toast.style.transition = 'opacity 0.3s'
    setTimeout(() => {
      toast.remove()
    }, 300)
  }, 2000)
}
