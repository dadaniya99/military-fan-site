import { create } from 'zustand'
import { supabase } from '@/services/supabase'

/**
 * useAuthStore - 认证状态管理
 * 
 * 功能：
 * 1. 管理用户登录状态
 * 2. 提供登录和退出方法
 * 3. 使用Zustand进行全局状态管理
 */
export const useAuthStore = create((set) => ({
  // 状态
  user: null,
  isAuthenticated: false,
  isAdmin: false,
  loading: false,
  error: null,

  // 初始化：检查现有session
  init: async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession()
    if (session?.user) {
      set({
        user: session.user,
        isAuthenticated: true,
        isAdmin: true, // 假设所有登录用户都是管理员
      })
    }

    // 监听auth状态变化
    supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        set({
          user: session.user,
          isAuthenticated: true,
          isAdmin: true,
        })
      } else {
        set({
          user: null,
          isAuthenticated: false,
          isAdmin: false,
        })
      }
    })
  },

  // 登录方法
  signIn: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        set({ error: error.message, loading: false })
        return false
      }

      set({
        user: data.user,
        isAuthenticated: true,
        isAdmin: true, // 假设所有登录用户都是管理员
        loading: false,
      })
      return true
    } catch (error) {
      set({ error: error.message, loading: false })
      return false
    }
  },

  // 退出方法
  signOut: async () => {
    await supabase.auth.signOut()
    set({
      user: null,
      isAuthenticated: false,
      isAdmin: false,
    })
  },

  // 清除错误
  clearError: () => set({ error: null }),
}))
