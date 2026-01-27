-- 添加 is_featured 字段，用于 Hero 区精选装备轮播
-- 在 Supabase Dashboard → SQL Editor 中执行

-- 1. 添加 is_featured 字段
ALTER TABLE equipments
ADD COLUMN is_featured BOOLEAN DEFAULT FALSE;

-- 2. 把现有装备设为精选（根据装备名称）
UPDATE equipments
SET is_featured = TRUE
WHERE name IN ('福建舰', '歼-20', '055型驱逐舰', '东风-41', '山东舰', '辽宁舰');

-- 3. 验证结果（可选）
-- SELECT id, name, is_featured, "order"
-- FROM equipments
-- ORDER BY "order" ASC;
