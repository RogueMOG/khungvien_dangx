import { ImagePlus, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { type PhotoSource, loadPhoto } from '@/lib/render'

interface Props {
  hasPhoto: boolean
  onPhoto: (photo: PhotoSource) => void
}

export function PhotoDrop({ hasPhoto, onPhoto }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)

  const handle = useCallback(
    async (file: File | undefined) => {
      if (!file) return
      if (!file.type.startsWith('image/')) {
        toast.error('Vui lòng chọn một tệp ảnh.')
        return
      }
      setBusy(true)
      try {
        onPhoto(await loadPhoto(file))
      } catch {
        toast.error('Không đọc được ảnh này. Thử định dạng PNG hoặc JPG.')
      } finally {
        setBusy(false)
      }
    },
    [onPhoto],
  )

  // paste an image straight from the clipboard
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const file = Array.from(e.clipboardData?.files ?? []).find((f) => f.type.startsWith('image/'))
      if (file) void handle(file)
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [handle])

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        void handle(e.dataTransfer.files[0])
      }}
      className="rounded-2xl p-3 transition-colors"
      style={{
        background: dragging ? 'rgba(133,177,237,0.18)' : 'var(--surface-strong)',
        border: `1.5px dashed ${dragging ? 'var(--focus)' : 'var(--border-strong)'}`,
      }}
    >
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => void handle(e.target.files?.[0])} />
      <button
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
        style={hasPhoto ? { color: 'var(--ink)' } : { background: 'var(--accent)', color: '#fff' }}
      >
        {hasPhoto ? <RefreshCw className="size-4" /> : <ImagePlus className="size-4" />}
        {busy ? 'Đang đọc ảnh...' : hasPhoto ? 'Đổi ảnh khác' : 'Chọn ảnh của bạn'}
      </button>
      {!hasPhoto && (
        <p className="mt-2 text-center text-xs text-pretty" style={{ color: 'var(--muted)' }}>
          Kéo thả, dán (Ctrl/Cmd+V) hoặc chọn tệp. Ảnh chỉ xử lý trên trình duyệt của bạn.
        </p>
      )}
    </div>
  )
}
