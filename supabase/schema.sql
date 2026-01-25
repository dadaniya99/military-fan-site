-- ============================================
-- 小白军迷科普站 - Supabase数据库表结构
-- ============================================

-- 1. 装备表 (equipments)
CREATE TABLE IF NOT EXISTS equipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,                    -- 装备名称（唯一）
  tab TEXT NOT NULL CHECK (tab IN ('navy', 'air-force', 'army', 'rocket-force')), -- 所属标签页
  summary TEXT,                                 -- 一句话介绍
  "order" INTEGER NOT NULL DEFAULT 0,          -- 显示顺序
  thumbnail_url TEXT,                          -- 缩略图URL
  basic_info JSONB DEFAULT '{}',                -- 基础信息卡片 {字段名: 字段值}
  content TEXT,                                -- 详细介绍（Markdown格式）
  comparison_data JSONB,                       -- 参数对比数据（可选）
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],          -- 标签数组
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_equipments_tab ON equipments(tab);
CREATE INDEX IF NOT EXISTS idx_equipments_order ON equipments("order");
CREATE INDEX IF NOT EXISTS idx_equipments_name ON equipments(name);

-- 2. 新闻表 (news)
CREATE TABLE IF NOT EXISTS news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,                          -- 新闻标题
  url TEXT NOT NULL,                            -- 新闻链接
  source TEXT,                                  -- 来源（央视军事/中国军号/自定义）
  "order" INTEGER NOT NULL DEFAULT 0,          -- 显示顺序
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_news_order ON news("order");

-- 3. 站点配置表 (site_config)
CREATE TABLE IF NOT EXISTS site_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,                    -- 配置项名称（如 'slogan'）
  value TEXT,                                   -- 配置项值
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 插入默认Slogan
INSERT INTO site_config (key, value)
VALUES ('slogan', '现在的中国军迷有福了，想当年......')
ON CONFLICT (key) DO NOTHING;

-- ============================================
-- 启用Row Level Security (RLS)
-- ============================================

-- 装备表RLS
ALTER TABLE equipments ENABLE ROW LEVEL SECURITY;

-- 允许所有人读取装备数据
CREATE POLICY "Equipments are viewable by everyone"
  ON equipments FOR SELECT
  USING (true);

-- 仅允许认证用户插入、更新、删除装备
CREATE POLICY "Only authenticated users can modify equipments"
  ON equipments FOR ALL
  USING (auth.role() = 'authenticated');

-- 新闻表RLS
ALTER TABLE news ENABLE ROW LEVEL SECURITY;

CREATE POLICY "News are viewable by everyone"
  ON news FOR SELECT
  USING (true);

CREATE POLICY "Only authenticated users can modify news"
  ON news FOR ALL
  USING (auth.role() = 'authenticated');

-- 站点配置表RLS
ALTER TABLE site_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Site config is viewable by everyone"
  ON site_config FOR SELECT
  USING (true);

CREATE POLICY "Only authenticated users can modify site config"
  ON site_config FOR ALL
  USING (auth.role() = 'authenticated');

-- ============================================
-- 示例数据（可选）
-- ============================================

-- 插入示例装备数据
INSERT INTO equipments (name, tab, summary, "order", basic_info, content) VALUES
  (
    '福建舰',
    'navy',
    '中国第三艘航空母舰',
    1,
    '{"立项时间": "2017年", "设计定位": "常规动力航母", "正式入列": "2022年"}'::jsonb,
    '# 福建舰

福建舰是中国第三艘航空母舰，也是中国首艘平甲板弹射型航空母舰。

## 基础信息

- **满载排水量**: 8万余吨
- **舰长**: 约300米
- **舰宽**: 约40米

## 技术特点

采用平直通长飞行甲板，配置电磁弹射和阻拦装置。
'
  ),
  (
    '歼-20',
    'air-force',
    '中国第五代隐身战斗机',
    1,
    '{"立项时间": "2007年", "设计定位": "第五代隐身重型战斗机", "首次试飞": "2011年1月11日", "正式入列": "2017年"}'::jsonb,
    '# 歼-20

歼-20（代号：威龙）是中国成都飞机工业集团研制的第五代隐身战斗机。
'
  )
ON CONFLICT (name) DO NOTHING;

-- 插入示例新闻数据
INSERT INTO news (title, url, source, "order") VALUES
  (
    '东风-41洲际导弹震撼亮相央视军事',
    'https://example.com/news1',
    '央视军事',
    1
  ),
  (
    '歼-20批量列装形成作战能力',
    'https://example.com/news2',
    '中国军号',
    2
  ),
  (
    '山东舰在西太平洋开展实战化训练',
    'https://example.com/news3',
    '央视军事',
    3
  )
ON CONFLICT DO NOTHING;

-- ============================================
-- 自动更新 updated_at 触发器
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_equipments_updated_at
    BEFORE UPDATE ON equipments
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_site_config_updated_at
    BEFORE UPDATE ON site_config
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
