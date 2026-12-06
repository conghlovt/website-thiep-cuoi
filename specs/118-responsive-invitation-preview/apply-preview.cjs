// One-time bounded source transformation: preserve all existing editor business logic.
const fs=require('node:fs'),path=require('node:path');const root=path.resolve(__dirname,'../..');
const file=path.join(root,'THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/LoveaEditorPage.tsx');let s=fs.readFileSync(file,'utf8');
const start=s.indexOf('          <div className="editor-preview-toolbar flex');const stage=s.indexOf('              <iframe',start);if(start<0||stage<0)throw Error('Preview block markers missing');
const backup=path.join(__dirname,'source-before');fs.mkdirSync(backup,{recursive:true});fs.writeFileSync(path.join(backup,'preview-toolbar.txt'),s.slice(start,stage));
const header=`          <div className="editor-preview-chrome">
            <EditorPreviewToolbar
              title={previewPage.settings.pageName}
              status={previewPage.backendId && !hasUnsavedChanges ? \`Đã đồng bộ · #\${previewPage.syncedRevision}\` : \`Bản nháp trên thiết bị · #\${previewPage.localRevision}\`}
              device={previewDevice} onDevice={setPreviewDevice} ready={!isPreviewLoading} playing={isPreviewMotionDemoPlaying}
              guestName={previewGuestName} guestPlaceholder={previewPage.settings.guestGreetingPlaceholder || 'Quý khách'}
              originalUrl={\`/template/\${templateId || previewPage.templateCode || 'thiep-cuoi-39'}/preview?layout=feed\`}
              onGuestName={name => { setPreviewGuestName(name); const doc = previewIframeRef.current?.contentDocument; if (doc) applyEditorGuestGreeting(doc, name || previewPage.settings.guestGreetingPlaceholder || 'Quý khách'); }}
              onReplay={() => { setIsPreviewLoading(true); setPreviewSessionId(value => value + 1); }}
              onDemo={() => { if (isPreviewMotionDemoPlaying) handleTogglePreviewMotionDemo(); else handleReplayPreviewMotionDemo(); }}
              onClose={() => { const doc = previewIframeRef.current?.contentDocument; if (doc) stopMotionDemo(doc); setIsPreviewMotionDemoPlaying(false); setShowPreviewModal(false); }}
            />
            {isPreviewMotionDemoPlaying && <EditorPreviewTransport progress={previewMotionProgress} speed={previewMotionSpeed} muted={isPreviewMuted} onPause={handleTogglePreviewMotionDemo} onReplay={handleReplayPreviewMotionDemo} onSpeed={handleChangePreviewSpeed} onMute={handleTogglePreviewMute} onStop={() => { const doc = previewIframeRef.current?.contentDocument; if (doc) stopMotionDemo(doc); setIsPreviewMotionDemoPlaying(false); }} />}
          </div>
          <div className="editor-preview-stage" style={{ '--preview-surround': previewSurround.background } as React.CSSProperties}>
            <EditorPreviewViewport width={previewDevice === 'mobile' ? 390 : previewDevice === 'tablet' ? 768 : 1200} overlay={isPreviewLoading && (
              <div className="editor-load-state editor-preview-load-state">
                {previewLoadError ? <AlertTriangle size={28} aria-hidden="true" /> : <RefreshCw size={28} aria-hidden="true" className="animate-spin" />}
                <p role={previewLoadError ? 'alert' : 'status'} aria-live={previewLoadError ? 'assertive' : 'polite'}>{previewLoadError || (previewLoadSlow ? 'Bản xem trước đang tải lâu hơn bình thường.' : 'Đang chuẩn bị bản xem trước…')}</p>
                {!previewLoadError && <p>Bố cục và nội dung chỉnh sửa sẽ được áp dụng khi tải xong.</p>}
                {(previewLoadError || previewLoadSlow) && <button type="button" onClick={retryPreviewLoad}>Thử tải lại bản xem trước</button>}
              </div>
            )}>
`;
s=s.slice(0,start)+header+s.slice(stage);
const hudStart=s.indexOf('          {/* THANH ĐIỀU KHIỂN VIDEO DEMO CHUYỂN ĐỘNG');const hudEnd=s.indexOf('        </EditorModal>',hudStart);if(hudStart<0||hudEnd<0)throw Error('HUD block markers missing');fs.writeFileSync(path.join(backup,'preview-hud.txt'),s.slice(hudStart,hudEnd));s=s.slice(0,hudStart)+s.slice(hudEnd);
function change(old,next){if(!s.includes(old))throw Error('Source marker not found: '+old.slice(0,70));s=s.replace(old,next)}
change("import { EditorPreviewViewport } from './EditorPreviewViewport';", "import { EditorPreviewViewport } from './EditorPreviewViewport';\nimport { EditorPreviewToolbar, EditorPreviewTransport } from './EditorPreviewToolbar';\nimport { resolveInvitationSurround, installInvitationSurround, type InvitationSurround } from '../invitation/invitationSurround';\nimport './editor-preview.css';");
// Import preview CSS after the incumbent editor stylesheet, including its shared modal defaults.
change("import './editor-preview.css';", '');change("import './editor-workspace.css';", "import './editor-workspace.css';\nimport './editor-preview.css';");
change('  const previewPage = previewSnapshot || page;', '  const previewPage = previewSnapshot || page;\n  const [previewSurround, setPreviewSurround] = useState<InvitationSurround>(() => resolveInvitationSurround());');
change('    setPreviewSnapshot(snapshot);', `    setPreviewSnapshot(snapshot);
    const source = snapshot || page;
    const original = WEDDING_TEMPLATES.find(item => item.id === source?.sourceTemplateId);
    setPreviewSurround(resolveInvitationSurround({ templateSlug: original?.originalSlug || source?.templateCode, templateColor: original?.colorCode, templateAccent: original?.accentColor }));`);
change('className="editor-preview-modal">','className="editor-preview-modal editor-preview-v2">');
change('                    const sandbox = installDemoFormGuard(doc);','                    const sandbox = installDemoFormGuard(doc);\n                    let releaseSurround: (() => void) | undefined;');
change('previewSandboxCleanup.current = () => { controller.abort(); sandbox();', 'previewSandboxCleanup.current = () => { controller.abort(); releaseSurround?.(); sandbox();');
change('                      setPreviewLoadError(null);\r\n                      setPreviewLoadSlow(false);', `                      const original = WEDDING_TEMPLATES.find(item => item.id === previewPage.sourceTemplateId);
                      const surround = resolveInvitationSurround({ doc, templateSlug: original?.originalSlug || previewPage.templateCode, templateColor: original?.colorCode, templateAccent: original?.accentColor });
                      releaseSurround?.(); releaseSurround = installInvitationSurround(doc, surround); setPreviewSurround(surround);
                      setPreviewLoadError(null);
                      setPreviewLoadSlow(false);`);
fs.writeFileSync(file,s);
// Remove superseded preview-only styles; leave unrelated editor/modal CSS intact.
const cssFile=path.join(root,'THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/editor-workspace.css');let css=fs.readFileSync(cssFile,'utf8');fs.writeFileSync(path.join(backup,'workspace.css'),css);
const from=css.indexOf('.editor-preview-modal[open]');const to=css.indexOf('\n',from);if(from<0||to<0)throw Error('Legacy preview rule missing');css=css.slice(0,from)+css.slice(to);
css=css.replace(/\.editor-preview-toolbar\{padding:8px!important;gap:8px\}\.editor-preview-toolbar>div\{gap:7px\}\.editor-preview-toolbar>div>span\{font-size:11px\}\.editor-preview-modal\[open\]\{[^}]+\}/,'');
css=css.replaceAll('.editor-preview-modal button:focus-visible{outline-color:#fff8ef}','');
const device=css.indexOf('.editor-preview-device{');const utility=css.indexOf('.editor-utility-links{',device);if(device<0||utility<0)throw Error('Legacy preview device rule missing');css=css.slice(0,device)+css.slice(utility);
fs.writeFileSync(cssFile,css);
console.log('Preview-only markup and styles replaced; business handlers and iframe identity preserved');
