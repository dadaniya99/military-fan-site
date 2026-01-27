// 标签页配置
export const TABS = [
  { id: 'navy', name: '海军', path: '/navy', color: 'navy', icon: '🚢' },
  { id: 'air-force', name: '空军', path: '/air-force', color: 'airforce', icon: '✈️' },
  { id: 'army', name: '陆军', path: '/army', color: 'army', icon: '🎖️' },
  { id: 'rocket-force', name: '火箭军', path: '/rocket-force', color: 'rocket', icon: '🚀' },
]

// 默认标签页
export const DEFAULT_TAB = 'navy'

// 配色方案
export const COLORS = {
  navy: {
    light: '#87CEEB',
    primary: '#1E90FF',
  },
  airforce: {
    light: '#B0E0E6',
    primary: '#00BFFF',
  },
  army: {
    light: '#8FBC8F',
    primary: '#556B2F',
  },
  rocket: {
    light: '#FFB347',
    primary: '#FF8C00',
  },
}

// 预设字段池（基础信息卡片）
export const PRESET_FIELDS = {
  common: [
    { id: 'project_start', name: '立项时间', category: '通用' },
    { id: 'design_purpose', name: '设计定位', category: '通用' },
    { id: 'developer', name: '研发单位', category: '通用' },
    { id: 'service_date', name: '正式入列/服役时间', category: '通用' },
    { id: 'quantity', name: '装备数量', category: '通用' },
    { id: 'production', name: '生产数量', category: '通用' },
    { id: 'status', name: '服役状态', category: '通用' },
  ],
  airforce: [
    { id: 'first_flight', name: '首次试飞', category: '空军' },
    { id: 'max_speed', name: '最大速度', category: '空军' },
    { id: 'max_range', name: '最大航程', category: '空军' },
    { id: 'combat_radius', name: '作战半径', category: '空军' },
    { id: 'service_ceiling', name: '实用升限', category: '空军' },
    { id: 'engine', name: '发动机型号', category: '空军' },
    { id: 'crew', name: '乘员人数', category: '空军' },
    { id: 'dimensions', name: '机长/翼展/机高', category: '空军' },
  ],
  navy: [
    { id: 'first_sea_trial', name: '首次海试', category: '海军' },
    { id: 'displacement', name: '排水量（满载/标准）', category: '海军' },
    { id: 'ship_type', name: '舰种', category: '海军' },
    { id: 'ship_length', name: '舰长', category: '海军' },
    { id: 'hull_number', name: '舷号', category: '海军' },
    { id: 'fleet', name: '服役舰队', category: '海军' },
    { id: 'full_displacement', name: '满载排水量', category: '海军' },
  ],
  army: [
    { id: 'first_test', name: '首次测试', category: '陆军' },
    { id: 'combat_weight', name: '战斗全重', category: '陆军' },
    { id: 'max_speed_road', name: '最大速度（公路）', category: '陆军' },
    { id: 'max_speed_offroad', name: '最大速度（越野）', category: '陆军' },
    { id: 'max_range', name: '最大行程', category: '陆军' },
    { id: 'crew', name: '乘员人数', category: '陆军' },
    { id: 'main_weapon', name: '主要武器', category: '陆军' },
    { id: 'dimensions', name: '车长/车宽/车高', category: '陆军' },
  ],
  rocket: [
    { id: 'first_test', name: '首次试射', category: '火箭军' },
    { id: 'missile_type', name: '导弹类型', category: '火箭军' },
    { id: 'range', name: '射程', category: '火箭军' },
    { id: 'accuracy', name: '精度(CEP)', category: '火箭军' },
    { id: 'launch_mode', name: '发射方式', category: '火箭军' },
    { id: 'warhead', name: '弹头类型', category: '火箭军' },
    { id: 'dimensions', name: '长度/直径/重量', category: '火箭军' },
  ],
}
