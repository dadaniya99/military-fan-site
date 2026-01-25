/**
 * Footer 组件 - 网站底部 Copyright
 * 
 * 功能：
 * 1. 显示 copyright 文字
 * 2. 隐藏的管理员登录入口（点击 copyright 触发登录）
 * 
 * @param {Object} props
 * @param {Function} props.onLoginClick - 点击时触发的回调函数（用于打开登录弹窗）
 */
function Footer({ onLoginClick = () => {} }) {
  return (
    <footer>
      {/* 
        Copyright 文字 - 同时也是隐藏的管理员登录入口
        点击后触发 onLoginClick 回调，用于打开登录弹窗
      */}
      <p
        className="text-center text-gray-500 text-xs py-4 cursor-pointer hover:text-military-green transition-colors"
        onClick={onLoginClick}
      >
        © 猫南北 2026
      </p>
    </footer>
  )
}

export default Footer
