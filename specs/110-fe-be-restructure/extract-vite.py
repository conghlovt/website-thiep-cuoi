from pathlib import Path
import shutil
root=Path.cwd();web=root/'THIEP_CUOI_ONL/fe/web';vite=web/'vite.config.ts'
backup=root/'specs/110-fe-be-restructure/.tmp-before-tooling/THIEP_CUOI_ONL/fe/web/vite.config.ts'
backup.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(vite,backup)
text=vite.read_text(encoding='utf-8');start=text.index('function legacyTemplatesMiddlewarePlugin()');end=text.index('\nexport default defineConfig(',start)
plugin=text[start:end].replace('function legacyTemplatesMiddlewarePlugin(): Plugin {','export function legacyTemplatesMiddlewarePlugin(projectRoot: string): Plugin {')
plugin=plugin.replace("path.resolve(import.meta.dirname || process.cwd(), 'public')", "path.resolve(projectRoot, 'public')")
plugin=plugin.replace("path.resolve(import.meta.dirname || process.cwd(), options.dir || 'dist')", "path.resolve(projectRoot, options.dir || 'dist')")
imports="import fs from 'node:fs'\nimport path from 'node:path'\nimport type { Connect, Plugin } from 'vite'\nimport { prepareCineLovePreviewHtml } from '../src/features/invitation/legacyTemplatePreparation.js'\nimport type { SourceTemplate } from '../src/features/invitation/sourceTemplateTypes.js'\n\n"
(web/'tooling').mkdir(exist_ok=True);(web/'tooling/legacyTemplatesPlugin.ts').write_text(imports+plugin+'\n',encoding='utf-8')
config="import { fileURLToPath } from 'node:url'\nimport react from '@vitejs/plugin-react'\nimport tailwindcss from '@tailwindcss/vite'\nimport { defineConfig } from 'vite'\nimport { legacyTemplatesMiddlewarePlugin } from './tooling/legacyTemplatesPlugin.js'\n\nconst projectRoot = fileURLToPath(new URL('.', import.meta.url))\n"
config+=text[end:].replace('legacyTemplatesMiddlewarePlugin()', 'legacyTemplatesMiddlewarePlugin(projectRoot)')
vite.write_text(config,encoding='utf-8')
print('Extracted Vite adapter; configuration now',len(config.splitlines()),'lines')
