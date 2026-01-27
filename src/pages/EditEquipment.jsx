import AddEquipmentForm from '@/components/admin/AddEquipmentForm'

/**
 * EditEquipment 页面 - 编辑装备
 * 复用 AddEquipmentForm，通过 /equipment/:id/edit 的 id 自动进入编辑模式
 */
function EditEquipmentPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <AddEquipmentForm />
    </div>
  )
}

export default EditEquipmentPage
