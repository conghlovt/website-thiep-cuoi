export function loadPreviewModules(detail: boolean) {
  return Promise.all([
    import('../../features/invitation/templateDomSync'),
    import('../../features/invitation/sourceOpening'),
    import('../../features/invitation/demoFormGuard'),
    detail ? import('../../features/lovea-editor/loveaCanvasBridge') : undefined,
    detail ? import('./templatePreviewMetadata') : undefined,
  ]);
}
