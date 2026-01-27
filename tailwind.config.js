/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 军种主题色
        'navy-light': '#87CEEB',      // 海军淡蓝
        'navy-primary': '#1E90FF',    // 海军指示器
        'airforce-light': '#B0E0E6',  // 空军淡蓝
        'airforce-primary': '#00BFFF',// 空军指示器
        'army-light': '#8FBC8F',      // 陆军浅绿
        'army-primary': '#556B2F',    // 陆军指示器
        'rocket-light': '#FFB347',    // 火箭军淡橙
        'rocket-primary': '#FF8C00',  // 火箭军指示器
        'military-green': '#2F4F4F',  // 装备名称统一色（深军绿）
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
