from pathlib import Path
import re

p = Path('THIEP_CUOI_ONL/fe/web/src/features/cinelove-editor/CineLoveEditorPage.tsx')
s = p.read_text(encoding='utf-8-sig')
backup = Path('.tmp-editor-ui-audit/Page.before-root108.tsx')
if not backup.exists():
    backup.parent.mkdir(parents=True, exist_ok=True)
    backup.write_text(s, encoding='utf-8')

def once(old, new):
    global s
    count = s.count(old)
    if count != 1:
        raise RuntimeError(f'Expected one marker, got {count}: {old[:100]}')
    s = s.replace(old, new, 1)

once("import { Link, useNavigate, useParams } from 'react-router-dom';", "import { Link, useNavigate, useParams } from 'react-router-dom';\nimport { EditorToolbar } from './EditorToolbar';\nimport { EditorPanel } from './EditorPanel';\nimport { EditorModal } from './EditorModal';\nimport { useEditorViewport } from './useEditorViewport';\nimport './editor-workspace.css';")
once("  const [zoom, setZoom] = useState<number>(0.92);", """  const [zoom, setZoom] = useState<number>(0.92);
  const [autoFit, setAutoFit] = useState(true);
  const [activePanel, setActivePanel] = useState<'library' | 'inspector' | null>(null);
  const { compact, rootRef, toolbarRef, viewportRef, size: workspaceSize } = useEditorViewport(page?.pageId);
  const canvasScale = autoFit ? Math.min(zoom, Math.max(.2, (workspaceSize.width - 8) / 500)) : zoom;
  const canvasHeight = Math.max(360, (workspaceSize.height - 4) / canvasScale);""")
once('<div className="flex h-screen w-screen flex-col overflow-hidden bg-white text-gray-900 select-none">', '<div ref={rootRef} className="cinelove-editor-workspace flex h-screen w-screen flex-col overflow-hidden bg-white text-gray-900" data-compact={compact}>')

a = s.index('      <header className="z-30 flex h-15')
b = s.index('      </header>', a) + len('      </header>')
status_start = s.index("          {saveBadgeState === 'SYNCED_SERVER'", a)
status_end = s.index('          <button', status_start)
status = s[status_start:status_end]
header = '''      <EditorToolbar toolbarRef={toolbarRef} title={page.settings.pageName}
        onTitleChange={value => updatePageSettings({ pageName: value })}
        compact={compact} activePanel={activePanel}
        onPanel={panel => setActivePanel(current => current === panel ? null : panel)}
        saving={isSaving} error={!!saveError} status={<>
STATUS
        </>}
        onUndo={handleUndo} canUndo={historyStack.length > 0}
        theme={studioTheme} onTheme={setStudioTheme}
        onSave={() => { void handleManualOrAutoSave(true); }} onPublish={() => { void handlePublish(); }}
        onPreview={() => { setIsPreviewMotionDemoPlaying(false); setIsPreviewLoading(true); setPreviewSessionId(v => v + 1); setShowPreviewModal(true); }}
        onDemo={() => { setIsPreviewMotionDemoPlaying(true); setIsPreviewLoading(true); setPreviewSessionId(v => v + 1); setShowPreviewModal(true); }}
      />'''.replace('STATUS', status)
s = s[:a] + header + s[b:]

once('<div className="flex min-h-0 flex-1 overflow-hidden">', '<div className="editor-workspace-body flex min-h-0 flex-1 overflow-hidden">')
once('<aside className="flex h-full shrink-0 border-r border-gray-200 bg-white">', '<EditorPanel id="editor-library-panel" title="Nội dung thiệp" side="left" compact={compact} open={activePanel === \'library\'} onDismiss={() => setActivePanel(null)} className="editor-library-panel flex h-full shrink-0 border-r border-gray-200 bg-white">\n          <div className="editor-library-shell">')
once('<div className="flex w-[76px] flex-col items-center justify-between border-r border-gray-100 bg-[#fcfafa] py-3 px-1.5">', '<div className="editor-library-rail flex w-[76px] flex-col items-center justify-between border-r border-gray-100 bg-[#fcfafa] py-3 px-1.5" role="group" aria-label="Công cụ chỉnh thiệp">')
once('onClick={() => setLeftTab(item.id)}', 'aria-pressed={leftTab === item.id}\n                    onClick={() => setLeftTab(item.id)}')

# The content width is a dedicated selector; no field/handler edits in agent-owned interiors.
matches = list(re.finditer(r'<div className="([^"\n]*w-\[320px\][^"\n]*)">', s))
if len(matches) != 1:
    raise RuntimeError('Expected unique320px library content')
m = matches[0]
s = s[:m.start()] + m.group(0).replace('className="', 'className="editor-library-content ', 1) + s[m.end():]
left_end = s.index('        </aside>', s.index('<EditorPanel id="editor-library-panel"'))
s = s[:left_end] + '          </div>\n        </EditorPanel>' + s[left_end + len('        </aside>'):]
once('className={`relative flex flex-1 flex-col items-center justify-between overflow-hidden transition-colors duration-300 ${viewportBgClass}`}', 'className={`editor-canvas-workspace relative flex flex-1 flex-col items-center justify-between overflow-hidden transition-colors duration-300 ${viewportBgClass}`}')
once('<div className="z-10 mt-2.5 flex items-center gap-2 rounded-full border border-black/5 bg-white/95 px-4 py-1.5 text-xs text-gray-700 shadow-sm backdrop-blur-md">', '<div className="editor-canvas-hint z-10 mt-2.5 flex items-center gap-2 rounded-full border border-black/5 bg-white/95 px-4 py-1.5 text-xs text-gray-700 shadow-sm backdrop-blur-md">')
once('''              <strong>Mẹo nhanh:</strong> Chạm vào chữ hoặc ảnh bất kỳ trên thiệp để sửa ·{' '}
              <strong>Nhấp đúp</strong> vào chữ để gõ trực tiếp''', '''              {compact ? 'Chọn chữ hoặc ảnh, rồi mở Thuộc tính để sửa.' : 'Chọn chữ hoặc ảnh để sửa. Nhấp đúp vào chữ để gõ trực tiếp.'}''')
once('<div className="flex w-full flex-1 items-start justify-center overflow-y-auto py-3">', '<div ref={viewportRef} className="editor-canvas-scroll flex w-full flex-1 items-start justify-center overflow-y-auto py-3">\n            <div className="editor-canvas-placement" style={{ width: 500 * canvasScale, height: canvasHeight * canvasScale }}>')
once("height: 'calc(100vh - 165px)',\n                transform: `scale(${zoom})`,\n                transformOrigin: 'top center',", "height: `${canvasHeight}px`,\n                transform: `scale(${canvasScale})`,\n                transformOrigin: 'top left',")
once('className="relative overflow-hidden rounded-[26px] border-[5px] border-gray-900 bg-white shadow-[0_24px_65px_rgba(0,0,0,0.22)] transition-transform duration-150"', 'className="editor-canvas-frame relative overflow-hidden rounded-[26px] border-[5px] border-gray-900 bg-white shadow-[0_24px_65px_rgba(0,0,0,0.22)] transition-transform duration-150"')
once('ref={inlineInputRef}', 'ref={inlineInputRef}\n                        aria-label="Nội dung chữ đang chọn"')
dock_marker = '          {/* Thanh điều khiển nổi dưới chân Canvas'
d = s.index(dock_marker)
before_dock = s[:d]
last = before_dock.rfind('          </div>')
if last < 0:
    raise RuntimeError('Canvas wrapper end missing')
s = before_dock[:last] + '            </div>\n' + before_dock[last:] + s[d:]
once('<div className="z-10 mb-3 flex flex-wrap items-center justify-center gap-2 rounded-full border border-black/10 bg-white/95 px-3.5 py-1.5 text-xs text-gray-800 shadow-lg backdrop-blur-md">', '<div className="editor-canvas-dock z-10 mb-3 flex flex-nowrap items-center justify-center gap-2 rounded-full border border-black/10 bg-white/95 px-3.5 py-1.5 text-xs text-gray-800 shadow-lg backdrop-blur-md" role="group" aria-label="Điều khiển khung thiệp">')
once('onClick={() => setZoom((z) => Math.max(0.65, +(z - 0.08).toFixed(2)))}', "onClick={() => { setZoom(z => Math.max(.35, +((autoFit ? canvasScale : z) - .08).toFixed(2))); setAutoFit(false); }}")
once('onClick={() => setZoom(0.92)}', 'onClick={() => { setZoom(.92); setAutoFit(true); }}')
once('className="w-11 text-center font-bold text-gray-800 hover:text-[#e11d48]"', 'className="editor-canvas-fit w-11 text-center font-bold text-gray-800 hover:text-[#e11d48]"')
once('title="Đặt lại tỷ lệ chuẩn"', 'title="Vừa khung làm việc"')
once('{Math.round(zoom * 100)}%', 'Vừa khung · {Math.round(canvasScale * 100)}%')
once('onClick={() => setZoom((z) => Math.min(1.15, +(z + 0.08).toFixed(2)))}', "onClick={() => { setZoom(z => Math.min(1.15, +((autoFit ? canvasScale : z) + .08).toFixed(2))); setAutoFit(false); }}")
once('<aside className="flex h-full w-[345px] shrink-0 flex-col border-l border-gray-200 bg-white">', '<EditorPanel id="editor-inspector-panel" title="Thuộc tính và cài đặt" side="right" compact={compact} open={activePanel === \'inspector\'} onDismiss={() => setActivePanel(null)} className="editor-inspector-panel flex h-full w-[345px] shrink-0 flex-col border-l border-gray-200 bg-white">')
once('        </aside>', '        </EditorPanel>')
once('<div className="grid grid-cols-2 border-b border-gray-200 bg-[#fcfafa] p-1.5 text-xs font-bold">', '<div className="editor-inspector-tabs grid grid-cols-2 border-b border-gray-200 bg-[#fcfafa] p-1.5 text-xs font-bold" role="group" aria-label="Chọn bảng thuộc tính">')
once("onClick={() => setRightTab('node')}", "aria-pressed={rightTab === 'node'}\n              onClick={() => setRightTab('node')}")
once("onClick={() => setRightTab('page')}", "aria-pressed={rightTab === 'page'}\n              onClick={() => setRightTab('page')}")
once('✏️ Mục đang chọn', '<Type size={15} aria-hidden="true" />Mục đang chọn')
once('⚙️ Cài đặt & Link', '<Sliders size={15} aria-hidden="true" />Cài đặt & Link')
once('📋 Kiểm tra trước khi xuất bản', 'Kiểm tra trước khi xuất bản')
once('<span>Tiến độ hoàn thiện thiệp</span>', '<span>Các mục đã có thông tin</span>')

def modal(flag, next_flag, name, css):
    global s
    start = s.index('      {' + flag + ' && (')
    end = s.index('      {' + next_flag + ' && (', start) if next_flag else s.rindex('    </div>')
    block = s[start:end]
    block, n = re.subn(r'<div className="fixed inset-0[^"\n]*">', '<EditorModal name="' + name + '" onDismiss={() => ' + ("setShowPreviewModal(false)" if flag == 'showPreviewModal' else "setPendingSwitchTemplate(null)" if flag == 'pendingSwitchTemplate' else "setShowPublishModal(false)") + '} className="' + css + '">', block, count=1)
    if n != 1:
        raise RuntimeError('Modal outer start missing: ' + flag)
    pos = block.rfind('        </div>\n      )}')
    if pos < 0:
        raise RuntimeError('Modal outer end missing: ' + flag)
    block = block[:pos] + '        </EditorModal>\n      )}' + block[pos + len('        </div>\n      )}'):]
    if flag == 'showPreviewModal':
        block = block.replace('onClick={() => setShowPreviewModal(false)}', 'aria-label="Đóng xem trước" onClick={() => setShowPreviewModal(false)}')
        block = block.replace('className="flex items-center justify-between border-b border-white/15', 'className="editor-preview-toolbar flex items-center justify-between border-b border-white/15', 1)
        # Add geometry selectors to the frame and its immediate scrolling stage.
        frame = block.index("width: previewDevice === 'mobile'")
        previous_class = block.rfind('className="', 0, frame)
        block = block[:previous_class] + block[previous_class:].replace('className="', 'className="editor-preview-frame ', 1)
        block = block.replace('Preview chưa lưu', 'Bản nháp trên thiết bị').replace('Preview đã đồng bộ', 'Bản xem trước đã đồng bộ')
    if flag == 'showPublishModal':
        block = block.replace('value={publicUrl}', 'aria-label="Đường dẫn thiệp đã xuất bản"\n                value={publicUrl}')
        block = block.replace('onClick={() => setShowPublishModal(false)}', 'aria-label="Đóng chia sẻ thiệp" onClick={() => setShowPublishModal(false)}')
    s = s[:start] + block + s[end:]

modal('showPreviewModal', 'pendingSwitchTemplate', 'Xem trước thiệp', 'editor-preview-modal')
modal('pendingSwitchTemplate', 'showPublishModal', 'Xác nhận đổi mẫu thiệp', 'editor-confirm-modal')
modal('showPublishModal', None, 'Chia sẻ thiệp đã xuất bản', 'editor-publish-modal')

# Truthful initial badge: a server id is required, and local storage can be checked separately.
once("return page.localRevision > page.syncedRevision;", "return !page.backendId || page.localRevision > page.syncedRevision;")
once("return page?.lastBackupAt ? 'SAVED_LOCAL_ONLY' : 'UNSAVED_CHANGES';", "return page && getCineLovePageById(page.pageId)?.localRevision === page.localRevision ? 'SAVED_LOCAL_ONLY' : 'UNSAVED_CHANGES';")
once("[isSaving, saveError, hasUnsavedChanges, page?.lastBackupAt]", "[isSaving, saveError, hasUnsavedChanges, page]")

p.write_text(s, encoding='utf-8')
print('Editor shell patched; source field attributes preserved.')
