import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from '@tiptap/extension-table-header'
import { useEffect, useRef, useState } from 'react'
import { supabase } from '@/services/supabase'

function escapeHtml(s) {
  if (s == null) return ''
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * RichTextEditor 组件 - TipTap富文本编辑器
 *
 * @param {Object} props
 * @param {string} props.value - 编辑器内容（HTML格式）
 * @param {Function} props.onChange - 内容变化回调
 * @param {string} props.placeholder - 占位符文本
 */
function RichTextEditor({ value = '', onChange, placeholder = '开始编写装备详细介绍...' }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4],
        },
        bulletList: {
          keepMarks: true,
          keepAttributes: false,
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false,
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-blue-600 underline hover:text-blue-800',
        },
      }),
      Image.configure({
        inline: false,
        HTMLAttributes: {
          class: 'max-w-full h-auto rounded',
        },
      }),
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: 'border-collapse border border-gray-300',
        },
      }),
      TableRow.configure({
        HTMLAttributes: {
          class: 'border border-gray-300',
        },
      }),
      TableHeader.configure({
        HTMLAttributes: {
          class: 'border border-gray-300 bg-gray-100 px-2 py-1 font-semibold',
        },
      }),
      TableCell.configure({
        HTMLAttributes: {
          class: 'border border-gray-300 px-2 py-1',
        },
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-xl focus:outline-none min-h-[300px] px-4 py-3',
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  // 当value属性变化时更新编辑器内容
  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value)
    }
  }, [value, editor])

  const fileInputRef = useRef(null)
  const [insertingImage, setInsertingImage] = useState(false)

  // 插入图片：选择文件 → 上传到 Supabase → 插入到光标
  const handleInsertImage = async (e) => {
    const file = e.target?.files?.[0]
    e.target.value = ''
    if (!file || !editor) return
    if (!file.type.startsWith('image/')) {
      alert('请选择图片文件（JPG、PNG、GIF 等）')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('图片大小不能超过 5MB')
      return
    }
    setInsertingImage(true)
    try {
      const ext = file.name.split('.').pop() || 'jpg'
      const filePath = `equipment-content/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('equipment-images')
        .upload(filePath, file)
      if (uploadError) throw uploadError
      const { data: { publicUrl } } = supabase.storage.from('equipment-images').getPublicUrl(filePath)
      editor.chain().focus().setImage({ src: publicUrl, alt: '' }).run()
    } catch (err) {
      console.error('上传图片失败:', err)
      alert('上传图片失败，请重试')
    } finally {
      setInsertingImage(false)
    }
  }

  // 粘贴为表格：支持 HTML <table> 或 制表符分隔(TSV) 纯文本
  const handlePasteAsTable = async () => {
    let text = ''
    try {
      text = await navigator.clipboard.readText()
    } catch (e) {
      alert('无法读取剪贴板，请确保已授权访问。')
      return
    }
    if (!text || !text.trim()) {
      alert('剪贴板为空，请先复制 HTML 表格或制表符分隔的文本。')
      return
    }

    // 1) 识别 HTML 表格：<table>...</table>
    const tableMatch = text.match(/<table[\s\S]*?<\/table>/i)
    if (tableMatch) {
      editor.chain().focus().insertContent(tableMatch[0]).run()
      return
    }

    // 2) 识别制表符分隔(TSV)：行由 \n 分，列由 \t 分
    const hasTabs = /\t/.test(text)
    if (hasTabs) {
      const rows = text
        .trim()
        .split(/\r?\n/)
        .map((line) => line.split('\t').map((c) => c.trim()))
        .filter((r) => r.some((c) => c.length > 0))
      if (rows.length === 0) {
        alert('未解析到有效行，请检查制表符与换行。')
        return
      }
      const colCount = Math.max(...rows.map((r) => r.length))
      const tableClass = 'border-collapse border border-gray-300'
      const thClass = 'border border-gray-300 bg-gray-100 px-2 py-1 font-semibold'
      const tdClass = 'border border-gray-300 px-2 py-1'
      // 使用 tbody 结构以兼容 TipTap：首行用 th，其余用 td
      let html = `<table class="${tableClass}"><tbody>`
      for (let r = 0; r < rows.length; r++) {
        const isHeader = r === 0
        html += '<tr>'
        for (let i = 0; i < colCount; i++) {
          const tag = isHeader ? 'th' : 'td'
          const cls = isHeader ? thClass : tdClass
          html += `<${tag} class="${cls}"><p>${escapeHtml(rows[r][i] || '')}</p></${tag}>`
        }
        html += '</tr>'
      }
      html += '</tbody></table>'
      editor.chain().focus().insertContent(html).run()
      return
    }

    alert('未检测到表格：请粘贴包含 <table> 的 HTML 或 制表符(Tab) 分隔的文本。')
  }

  // 工具栏按钮组件
  const ToolbarButton = ({ onClick, isActive, children, title, disabled }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      disabled={disabled}
      className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
        isActive
          ? 'bg-military-green text-white'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </button>
  )

  if (!editor) {
    return <div className="p-4 bg-gray-50 rounded-lg">加载编辑器...</div>
  }

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      {/* 工具栏 */}
      <div className="bg-gray-50 border-b border-gray-300 p-2 flex flex-wrap gap-1">
        {/* 标题 */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          isActive={editor.isActive('heading', { level: 1 })}
          title="一级标题"
        >
          H1
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          isActive={editor.isActive('heading', { level: 2 })}
          title="二级标题"
        >
          H2
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          isActive={editor.isActive('heading', { level: 3 })}
          title="三级标题"
        >
          H3
        </ToolbarButton>

        <div className="w-px bg-gray-300 mx-1" />

        {/* 文本格式 */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive('bold')}
          title="加粗 (Ctrl+B)"
        >
          <strong>B</strong>
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive('italic')}
          title="斜体 (Ctrl+I)"
        >
          <em>I</em>
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleStrike().run()}
          isActive={editor.isActive('strike')}
          title="删除线"
        >
          <s>S</s>
        </ToolbarButton>

        <div className="w-px bg-gray-300 mx-1" />

        {/* 列表 */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive('bulletList')}
          title="无序列表"
        >
          • 列表
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive('orderedList')}
          title="有序列表"
        >
          1. 列表
        </ToolbarButton>

        <div className="w-px bg-gray-300 mx-1" />

        {/* 其他 */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          isActive={editor.isActive('codeBlock')}
          title="代码块"
        >
          &lt;/&gt;
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive('blockquote')}
          title="引用"
        >
          " "
        </ToolbarButton>

        <div className="w-px bg-gray-300 mx-1" />

        {/* 插入图片：上传到 Supabase 后插入到光标 */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleInsertImage}
          className="hidden"
        />
        <ToolbarButton
          onClick={() => fileInputRef.current?.click()}
          isActive={false}
          title="插入图片（上传至站内，图文夹杂）"
          disabled={insertingImage}
        >
          {insertingImage ? '上传中…' : '🖼️ 图片'}
        </ToolbarButton>

        <div className="w-px bg-gray-300 mx-1" />

        {/* 表格 */}
        <ToolbarButton
          onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
          title="插入表格"
        >
          📊 表格
        </ToolbarButton>
        <ToolbarButton
          onClick={handlePasteAsTable}
          title="从剪贴板粘贴：HTML <table> 或 制表符(Tab) 分隔文本"
        >
          📋 粘贴表格
        </ToolbarButton>
        {editor.isActive('table') && (
          <>
            <ToolbarButton
              onClick={() => editor.chain().focus().addColumnBefore().run()}
              title="在左侧添加列"
            >
              ⬅️ 列
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().addColumnAfter().run()}
              title="在右侧添加列"
            >
              列 ➡️
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().deleteColumn().run()}
              title="删除列"
            >
              ❌ 列
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().addRowBefore().run()}
              title="在上方添加行"
            >
              ⬆️ 行
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().addRowAfter().run()}
              title="在下方添加行"
            >
              行 ⬇️
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().deleteRow().run()}
              title="删除行"
            >
              ❌ 行
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().deleteTable().run()}
              title="删除表格"
            >
              🗑️ 表格
            </ToolbarButton>
          </>
        )}

        <div className="w-px bg-gray-300 mx-1" />

        {/* 撤销重做 */}
        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          title="撤销 (Ctrl+Z)"
        >
          ↶
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          title="重做 (Ctrl+Shift+Z)"
        >
          ↷
        </ToolbarButton>
      </div>

      {/* 编辑器内容区 */}
      <div className="bg-white">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}

export default RichTextEditor
