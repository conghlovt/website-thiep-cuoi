export const COLLECTION_ENTRY_COVER_SLUGS = [1, 2, 9, 16, 20, 23, 28, 30, 34, 39, 52, 55].map(number => `thiep-cuoi-${number}`);
export const hasCollectionEntryCover = (slug: string): boolean => COLLECTION_ENTRY_COVER_SLUGS.includes(slug);

/** V6 artwork belongs to each template. Keep installer self-contained: archived previews serialize it. */
export function installCollectionEntryCover(doc: Document, slug: string, bindings: { nameNodes?: readonly string[]; dateNode?: string; dateNodes?: readonly string[]; brideFirst?: boolean; sourceCalendarNode?: string } = {}): void {
  const configs: Record<string, { code: string; effect: string; fields: { key: string; default: string; x: number; y: number; size: number; align: string; color: string; font: string; max_width: number }[]; button: { x: number; y: number; w: number; h: number; label: string; color: string } }> = {"thiep-cuoi-20":{"fields":[{"key":"eyebrow","default":"THIỆP MỜI CƯỚI","x":0.49166666666666664,"y":0.090625,"size":0.0325,"align":"center","color":"#802b32","font":"sans","max_width":0.575},{"key":"title","default":"LOVE YOU","x":0.49166666666666664,"y":0.134375,"size":0.09333333333333334,"align":"center","color":"#a82d43","font":"italic","max_width":0.575},{"key":"bride","default":"Tên cô dâu","x":0.49166666666666664,"y":0.246875,"size":0.07083333333333333,"align":"center","color":"#802b32","font":"serif","max_width":0.575},{"key":"ampersand","default":"&","x":0.49166666666666664,"y":0.301875,"size":0.03666666666666667,"align":"center","color":"#a82d43","font":"italic","max_width":0.575},{"key":"groom","default":"Tên chú rể","x":0.49166666666666664,"y":0.3375,"size":0.07083333333333333,"align":"center","color":"#802b32","font":"serif","max_width":0.575},{"key":"date","default":"DD / MM / YYYY","x":0.49166666666666664,"y":0.415625,"size":0.0475,"align":"center","color":"#802b32","font":"sans","max_width":0.575},{"key":"invite","default":"Trân trọng kính mời","x":0.49166666666666664,"y":0.49375,"size":0.035,"align":"center","color":"#802b32","font":"italic","max_width":0.575},{"key":"guest","default":"Tên khách mời","x":0.49166666666666664,"y":0.533125,"size":0.051666666666666666,"align":"center","color":"#802b32","font":"serif","max_width":0.575}],"button":{"x":0.2833333333333333,"y":0.60625,"w":0.4166666666666667,"h":0.08875,"label":"Kéo thư tình","color":"#802b32"},"effect":"pull-letter","code":"CL20"},"thiep-cuoi-28":{"fields":[{"key":"title","default":"Sweet Day","x":0.5,"y":0.259375,"size":0.08833333333333333,"align":"center","color":"#a22e40","font":"italic","max_width":0.5416666666666666},{"key":"bride","default":"Tên cô dâu","x":0.5,"y":0.359375,"size":0.07083333333333333,"align":"center","color":"#69432f","font":"serif","max_width":0.5416666666666666},{"key":"ampersand","default":"&","x":0.5,"y":0.414375,"size":0.03666666666666667,"align":"center","color":"#a22e40","font":"italic","max_width":0.5416666666666666},{"key":"groom","default":"Tên chú rể","x":0.5,"y":0.45,"size":0.07083333333333333,"align":"center","color":"#69432f","font":"serif","max_width":0.5416666666666666},{"key":"date","default":"DD / MM / YYYY","x":0.5,"y":0.528125,"size":0.0475,"align":"center","color":"#69432f","font":"sans","max_width":0.5416666666666666},{"key":"invite","default":"Trân trọng kính mời","x":0.5,"y":0.596875,"size":0.035,"align":"center","color":"#69432f","font":"italic","max_width":0.5416666666666666},{"key":"guest","default":"Tên khách mời","x":0.5,"y":0.63625,"size":0.051666666666666666,"align":"center","color":"#69432f","font":"serif","max_width":0.5416666666666666}],"button":{"x":0.2916666666666667,"y":0.6875,"w":0.4166666666666667,"h":0.08875,"label":"Mở thiệp","color":"#69432f"},"effect":"gatefold","code":"CL28"},"thiep-cuoi-16":{"fields":[{"key":"title","default":"Love Story","x":0.5,"y":0.178125,"size":0.085,"align":"center","color":"#863647","font":"italic","max_width":0.6666666666666666},{"key":"bride","default":"Tên cô dâu","x":0.5,"y":0.25625,"size":0.07083333333333333,"align":"center","color":"#733d35","font":"serif","max_width":0.6666666666666666},{"key":"ampersand","default":"&","x":0.5,"y":0.31125,"size":0.03666666666666667,"align":"center","color":"#863647","font":"italic","max_width":0.6666666666666666},{"key":"groom","default":"Tên chú rể","x":0.5,"y":0.346875,"size":0.07083333333333333,"align":"center","color":"#733d35","font":"serif","max_width":0.6666666666666666},{"key":"date","default":"DD / MM / YYYY","x":0.5,"y":0.50625,"size":0.0475,"align":"center","color":"#733d35","font":"sans","max_width":0.6666666666666666},{"key":"invite","default":"Trân trọng kính mời","x":0.5,"y":0.59375,"size":0.035,"align":"center","color":"#733d35","font":"italic","max_width":0.6666666666666666},{"key":"guest","default":"Tên khách mời","x":0.5,"y":0.633125,"size":0.051666666666666666,"align":"center","color":"#733d35","font":"serif","max_width":0.6666666666666666}],"button":{"x":0.2916666666666667,"y":0.7,"w":0.4166666666666667,"h":0.08875,"label":"Mở cửa","color":"#733d35"},"effect":"doors","code":"CL16"},"thiep-cuoi-23":{"fields":[{"key":"title","default":"Under the Moon","x":0.5,"y":0.21875,"size":0.08333333333333333,"align":"center","color":"#3d5c41","font":"italic","max_width":0.6416666666666667},{"key":"bride","default":"Tên cô dâu","x":0.5,"y":0.33125,"size":0.07083333333333333,"align":"center","color":"#304b39","font":"serif","max_width":0.6416666666666667},{"key":"ampersand","default":"&","x":0.5,"y":0.38625,"size":0.03666666666666667,"align":"center","color":"#3d5c41","font":"italic","max_width":0.6416666666666667},{"key":"groom","default":"Tên chú rể","x":0.5,"y":0.421875,"size":0.07083333333333333,"align":"center","color":"#304b39","font":"serif","max_width":0.6416666666666667},{"key":"date","default":"DD / MM / YYYY","x":0.5,"y":0.50625,"size":0.0475,"align":"center","color":"#304b39","font":"sans","max_width":0.6416666666666667},{"key":"invite","default":"Trân trọng kính mời","x":0.5,"y":0.58125,"size":0.035,"align":"center","color":"#304b39","font":"italic","max_width":0.6416666666666667},{"key":"guest","default":"Tên khách mời","x":0.5,"y":0.620625,"size":0.051666666666666666,"align":"center","color":"#304b39","font":"serif","max_width":0.6416666666666667}],"button":{"x":0.2916666666666667,"y":0.6875,"w":0.4166666666666667,"h":0.08875,"label":"Bước vào khu rừng","color":"#304b39"},"effect":"forest","code":"CL23"},"thiep-cuoi-30":{"fields":[{"key":"title","default":"Wedding","x":0.5,"y":0.175,"size":0.11,"align":"center","color":"#8d713d","font":"italic","max_width":0.65},{"key":"bride","default":"Tên cô dâu","x":0.5,"y":0.29375,"size":0.07083333333333333,"align":"center","color":"#51472f","font":"serif","max_width":0.65},{"key":"ampersand","default":"&","x":0.5,"y":0.34875,"size":0.03666666666666667,"align":"center","color":"#8d713d","font":"italic","max_width":0.65},{"key":"groom","default":"Tên chú rể","x":0.5,"y":0.384375,"size":0.07083333333333333,"align":"center","color":"#51472f","font":"serif","max_width":0.65},{"key":"date","default":"DD / MM / YYYY","x":0.5,"y":0.4625,"size":0.0475,"align":"center","color":"#51472f","font":"sans","max_width":0.65},{"key":"invite","default":"Trân trọng kính mời","x":0.5,"y":0.54375,"size":0.035,"align":"center","color":"#51472f","font":"italic","max_width":0.65},{"key":"guest","default":"Tên khách mời","x":0.5,"y":0.583125,"size":0.051666666666666666,"align":"center","color":"#51472f","font":"serif","max_width":0.65}],"button":{"x":0.2916666666666667,"y":0.640625,"w":0.4166666666666667,"h":0.08875,"label":"Bắt đầu hành trình","color":"#51472f"},"effect":"horizon","code":"CL30"},"thiep-cuoi-9":{"fields":[{"key":"title","default":"Across the Stars","x":0.5,"y":0.146875,"size":0.0825,"align":"center","color":"#8a733d","font":"italic","max_width":0.6916666666666667},{"key":"bride","default":"Tên cô dâu","x":0.5,"y":0.2625,"size":0.07083333333333333,"align":"center","color":"#425338","font":"serif","max_width":0.6916666666666667},{"key":"ampersand","default":"&","x":0.5,"y":0.3175,"size":0.03666666666666667,"align":"center","color":"#8a733d","font":"italic","max_width":0.6916666666666667},{"key":"groom","default":"Tên chú rể","x":0.5,"y":0.353125,"size":0.07083333333333333,"align":"center","color":"#425338","font":"serif","max_width":0.6916666666666667},{"key":"date","default":"DD / MM / YYYY","x":0.5,"y":0.43125,"size":0.0475,"align":"center","color":"#425338","font":"sans","max_width":0.6916666666666667},{"key":"invite","default":"Trân trọng kính mời","x":0.5,"y":0.5,"size":0.035,"align":"center","color":"#425338","font":"italic","max_width":0.6916666666666667},{"key":"guest","default":"Tên khách mời","x":0.5,"y":0.539375,"size":0.051666666666666666,"align":"center","color":"#425338","font":"serif","max_width":0.6916666666666667}],"button":{"x":0.24583333333333332,"y":0.61875,"w":0.5083333333333333,"h":0.08875,"label":"Theo dấu yêu thương","color":"#425338"},"effect":"stars","code":"CL09"},"thiep-cuoi-2":{"fields":[{"key":"subtitle","default":"Love and Freedom","x":0.5,"y":0.203125,"size":0.043333333333333335,"align":"center","color":"#922d36","font":"italic","max_width":0.6583333333333333},{"key":"title","default":"Fall in Love","x":0.5,"y":0.11875,"size":0.09333333333333334,"align":"center","color":"#922d36","font":"italic","max_width":0.6583333333333333},{"key":"bride","default":"Tên cô dâu","x":0.5,"y":0.321875,"size":0.07083333333333333,"align":"center","color":"#38482d","font":"serif","max_width":0.6583333333333333},{"key":"ampersand","default":"&","x":0.5,"y":0.376875,"size":0.03666666666666667,"align":"center","color":"#922d36","font":"italic","max_width":0.6583333333333333},{"key":"groom","default":"Tên chú rể","x":0.5,"y":0.4125,"size":0.07083333333333333,"align":"center","color":"#38482d","font":"serif","max_width":0.6583333333333333},{"key":"date","default":"DD / MM / YYYY","x":0.5,"y":0.5,"size":0.0475,"align":"center","color":"#38482d","font":"sans","max_width":0.6583333333333333},{"key":"invite","default":"Trân trọng kính mời","x":0.5,"y":0.575,"size":0.035,"align":"center","color":"#38482d","font":"italic","max_width":0.6583333333333333},{"key":"guest","default":"Tên khách mời","x":0.5,"y":0.614375,"size":0.051666666666666666,"align":"center","color":"#38482d","font":"serif","max_width":0.6583333333333333}],"button":{"x":0.2916666666666667,"y":0.675,"w":0.4166666666666667,"h":0.08875,"label":"Bắt đầu hành trình","color":"#38482d"},"effect":"journey","code":"CL02"},"thiep-cuoi-34":{"fields":[{"key":"symbol","default":"囍","x":0.5,"y":0.08125,"size":0.056666666666666664,"align":"center","color":"#912d3a","font":"serif","max_width":0.6666666666666666},{"key":"title","default":"Together","x":0.5,"y":0.146875,"size":0.09166666666666666,"align":"center","color":"#912d3a","font":"italic","max_width":0.6666666666666666},{"key":"bride","default":"Tên cô dâu","x":0.5,"y":0.259375,"size":0.07083333333333333,"align":"center","color":"#79353b","font":"serif","max_width":0.6666666666666666},{"key":"ampersand","default":"&","x":0.5,"y":0.314375,"size":0.03666666666666667,"align":"center","color":"#912d3a","font":"italic","max_width":0.6666666666666666},{"key":"groom","default":"Tên chú rể","x":0.5,"y":0.35,"size":0.07083333333333333,"align":"center","color":"#79353b","font":"serif","max_width":0.6666666666666666},{"key":"date","default":"DD / MM / YYYY","x":0.5,"y":0.425,"size":0.0475,"align":"center","color":"#79353b","font":"sans","max_width":0.6666666666666666},{"key":"invite","default":"Trân trọng kính mời","x":0.5,"y":0.50625,"size":0.035,"align":"center","color":"#79353b","font":"italic","max_width":0.6666666666666666},{"key":"guest","default":"Tên khách mời","x":0.5,"y":0.545625,"size":0.051666666666666666,"align":"center","color":"#79353b","font":"serif","max_width":0.6666666666666666}],"button":{"x":0.2916666666666667,"y":0.621875,"w":0.4166666666666667,"h":0.08875,"label":"Mở album","color":"#79353b"},"effect":"album","code":"CL34"},"thiep-cuoi-39":{"fields":[{"key":"eyebrow","default":"THIỆP MỜI CƯỚI","x":0.5416666666666666,"y":0.196875,"size":0.0325,"align":"center","color":"#752331","font":"sans","max_width":0.6833333333333333},{"key":"title","default":"Our Love Story","x":0.5416666666666666,"y":0.240625,"size":0.08166666666666667,"align":"center","color":"#8f2436","font":"italic","max_width":0.6833333333333333},{"key":"bride","default":"Tên cô dâu","x":0.5416666666666666,"y":0.34375,"size":0.07083333333333333,"align":"center","color":"#752331","font":"serif","max_width":0.6833333333333333},{"key":"ampersand","default":"&","x":0.5416666666666666,"y":0.39875,"size":0.03666666666666667,"align":"center","color":"#8f2436","font":"italic","max_width":0.6833333333333333},{"key":"groom","default":"Tên chú rể","x":0.5416666666666666,"y":0.434375,"size":0.07083333333333333,"align":"center","color":"#752331","font":"serif","max_width":0.6833333333333333},{"key":"date","default":"DD / MM / YYYY","x":0.5416666666666666,"y":0.496875,"size":0.0475,"align":"center","color":"#752331","font":"sans","max_width":0.6833333333333333},{"key":"invite","default":"Trân trọng kính mời","x":0.5416666666666666,"y":0.5625,"size":0.035,"align":"center","color":"#752331","font":"italic","max_width":0.6833333333333333},{"key":"guest","default":"Tên khách mời","x":0.5416666666666666,"y":0.601875,"size":0.051666666666666666,"align":"center","color":"#752331","font":"serif","max_width":0.6833333333333333}],"button":{"x":0.3333333333333333,"y":0.6625,"w":0.4166666666666667,"h":0.08875,"label":"Mở thư tình","color":"#752331"},"effect":"love-letter","code":"CL39"},"thiep-cuoi-1":{"fields":[{"key":"title","default":"We Got Married","x":0.5,"y":0.1875,"size":0.085,"align":"center","color":"#2b6381","font":"italic","max_width":0.725},{"key":"bride","default":"Tên cô dâu","x":0.5,"y":0.309375,"size":0.07083333333333333,"align":"center","color":"#244c69","font":"serif","max_width":0.725},{"key":"ampersand","default":"&","x":0.5,"y":0.364375,"size":0.03666666666666667,"align":"center","color":"#2b6381","font":"italic","max_width":0.725},{"key":"groom","default":"Tên chú rể","x":0.5,"y":0.4,"size":0.07083333333333333,"align":"center","color":"#244c69","font":"serif","max_width":0.725},{"key":"date","default":"DD / MM / YYYY","x":0.5,"y":0.48125,"size":0.0475,"align":"center","color":"#244c69","font":"sans","max_width":0.725},{"key":"invite","default":"Trân trọng kính mời","x":0.5,"y":0.5625,"size":0.035,"align":"center","color":"#244c69","font":"italic","max_width":0.725},{"key":"guest","default":"Tên khách mời","x":0.5,"y":0.601875,"size":0.051666666666666666,"align":"center","color":"#244c69","font":"serif","max_width":0.725}],"button":{"x":0.2916666666666667,"y":0.6625,"w":0.4166666666666667,"h":0.08875,"label":"Xem thước phim","color":"#244c69"},"effect":"cinema","code":"CL01"},"thiep-cuoi-55":{"fields":[{"key":"title","default":"With Love","x":0.5,"y":0.16875,"size":0.09833333333333333,"align":"center","color":"#405946","font":"italic","max_width":0.5833333333333334},{"key":"bride","default":"Tên cô dâu","x":0.5,"y":0.26875,"size":0.07083333333333333,"align":"center","color":"#324b3b","font":"serif","max_width":0.5833333333333334},{"key":"ampersand","default":"&","x":0.5,"y":0.32375,"size":0.03666666666666667,"align":"center","color":"#405946","font":"italic","max_width":0.5833333333333334},{"key":"groom","default":"Tên chú rể","x":0.5,"y":0.359375,"size":0.07083333333333333,"align":"center","color":"#324b3b","font":"serif","max_width":0.5833333333333334},{"key":"date","default":"DD / MM / YYYY","x":0.5,"y":0.43125,"size":0.0475,"align":"center","color":"#324b3b","font":"sans","max_width":0.5833333333333334},{"key":"invite","default":"Trân trọng kính mời","x":0.5,"y":0.5,"size":0.035,"align":"center","color":"#324b3b","font":"italic","max_width":0.5833333333333334},{"key":"guest","default":"Tên khách mời","x":0.5,"y":0.539375,"size":0.051666666666666666,"align":"center","color":"#324b3b","font":"serif","max_width":0.5833333333333334}],"button":{"x":0.2916666666666667,"y":0.60625,"w":0.4166666666666667,"h":0.08875,"label":"Mở phong thư","color":"#324b3b"},"effect":"envelope","code":"CL55"},"thiep-cuoi-52":{"fields":[{"key":"eyebrow","default":"THIỆP MỜI CƯỚI","x":0.19583333333333333,"y":0.125,"size":0.0325,"align":"left","color":"#772b35","font":"sans","max_width":0.5916666666666667},{"key":"title","default":"Rose Signature","x":0.19583333333333333,"y":0.16875,"size":0.085,"align":"left","color":"#942e42","font":"italic","max_width":0.5916666666666667},{"key":"bride","default":"Tên cô dâu","x":0.19583333333333333,"y":0.2875,"size":0.07083333333333333,"align":"left","color":"#772b35","font":"serif","max_width":0.5916666666666667},{"key":"ampersand","default":"&","x":0.19583333333333333,"y":0.3425,"size":0.03666666666666667,"align":"left","color":"#942e42","font":"italic","max_width":0.5916666666666667},{"key":"groom","default":"Tên chú rể","x":0.19583333333333333,"y":0.378125,"size":0.07083333333333333,"align":"left","color":"#772b35","font":"serif","max_width":0.5916666666666667},{"key":"date","default":"DD.MM.YYYY","x":0.19583333333333333,"y":0.459375,"size":0.08583333333333333,"align":"left","color":"#942e42","font":"serif","max_width":0.5916666666666667},{"key":"date_label","default":"NGÀY THÀNH HÔN","x":0.19583333333333333,"y":0.534375,"size":0.034166666666666665,"align":"left","color":"#772b35","font":"sans","max_width":0.5916666666666667},{"key":"invite","default":"Trân trọng kính mời","x":0.19583333333333333,"y":0.625,"size":0.035,"align":"left","color":"#772b35","font":"italic","max_width":0.5916666666666667},{"key":"guest","default":"Tên khách mời","x":0.19583333333333333,"y":0.664375,"size":0.051666666666666666,"align":"left","color":"#772b35","font":"serif","max_width":0.5916666666666667}],"button":{"x":0.19583333333333333,"y":0.74375,"w":0.4166666666666667,"h":0.08875,"label":"Mở thiệp","color":"#772b35"},"effect":"signature","code":"CL52"}};
  const config = configs[slug];
  const win = doc.defaultView;
  if (!config || !win || !doc.body || doc.getElementById('cl-collection-entry-cover')) return;

  const root = doc.createElement('div');
  root.id = 'cl-collection-entry-cover';
  root.dataset.clEntryCover = config.effect;
  root.dataset.clCollectionCover = 'true';
  root.dataset.clCoverSlug = slug;
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'Bìa thiệp cưới');
  const style = doc.createElement('style');
  style.textContent = `
    @font-face { font-family:'Lovea Entry Serif'; font-style:normal; font-weight:400; font-display:swap; src:url('/fonts/covers/quartet-serif-v2-normal.ttf') format('truetype'); }
    @font-face { font-family:'Lovea Entry Serif'; font-style:italic; font-weight:400; font-display:swap; src:url('/fonts/covers/quartet-serif-v2-italic.ttf') format('truetype'); }
    #cl-collection-entry-cover {
      --raw-color-entry-paper:#f8f1e7; --raw-size-entry-max:540px;
      --entry-surface:var(--raw-color-entry-paper); --entry-width:var(--raw-size-entry-max);
      --cover-background:var(--entry-surface); --cover-max-width:var(--entry-width);
      position:fixed;inset:0;z-index:99991;display:grid;place-items:center;
      background:var(--cover-background);overflow:hidden;isolation:isolate;
    }
    #cl-collection-entry-cover *,#cl-collection-entry-cover *::before {box-sizing:border-box}
    #cl-collection-entry-cover .cl-collection-stage {
      position:relative;width:min(100vw,75svh,var(--cover-max-width));aspect-ratio:3/4;
      container-type:inline-size;perspective:1200px;
    }
    #cl-collection-entry-cover .cl-collection-panel {
      position:absolute;inset:0;background-size:100% 100%;background-repeat:no-repeat;
      backface-visibility:hidden;transform-style:preserve-3d;pointer-events:none;
    }
    #cl-collection-entry-cover .cl-collection-field {
      position:absolute;line-height:1.16;white-space:normal;overflow-wrap:normal;word-break:normal;
      transform:translateX(-50%);text-align:center;pointer-events:none;
    }
    #cl-collection-entry-cover button {
      position:absolute;min-height:44px;min-width:44px;border:0;border-radius:999px;
      cursor:pointer;color:#fff8f1;font:500 clamp(12px,3.65cqw,20px) Arial,sans-serif;
      padding:6px 12px;line-height:1.2;touch-action:manipulation;
    }
    #cl-collection-entry-cover button:focus-visible {outline:3px solid currentColor;outline-offset:5px}
    #cl-collection-entry-cover .cl-collection-stage:focus {outline:none}
  `;
  root.appendChild(style);
  const stage = doc.createElement('div');
  stage.className = 'cl-collection-stage';
  stage.tabIndex = -1;
  root.appendChild(stage);
  const halves = ['doors', 'gatefold', 'forest', 'cinema'].includes(config.effect);
  const horizontal = ['horizon', 'envelope'].includes(config.effect);
  const quadrants = config.effect === 'stars';
  const clips = quadrants
    ? ['inset(0 50% 50% 0)', 'inset(0 0 50% 50%)', 'inset(50% 50% 0 0)', 'inset(50% 0 0 50%)']
    : halves ? ['inset(0 50% 0 0)', 'inset(0 0 0 50%)']
      : horizontal ? ['inset(0 0 50% 0)', 'inset(50% 0 0 0)'] : ['inset(0)'];
  const panels = clips.map((clip, index) => {
    const panel = doc.createElement('div');
    panel.className = 'cl-collection-panel';
    panel.style.backgroundImage = `url("/images/entry-covers/${config.code.replace(/^CL(?=\d)/, 'L')}/background.webp")`;
    panel.style.clipPath = clip;
    panel.style.transformOrigin = config.effect === 'album' ? '0% 50%' : index === 0 ? '0% 50%' : '100% 50%';
    stage.appendChild(panel);
    return panel;
  });
  const clean = (value: string) => value.normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 120);
  const fields = new Map<string, HTMLElement>();
  for (const field of config.fields) {
    const element = doc.createElement('div');
    element.className = 'cl-collection-field';
    element.dataset.clCoverRole = field.key;
    element.style.cssText = `left:${field.x * 100}%;top:${field.y * 100}%;width:${field.max_width * 100}%;font-size:${field.size * 100}cqw;color:${field.color};font-family:${field.font === 'sans' ? 'Arial,sans-serif' : '"Lovea Entry Serif",Georgia,serif'};font-style:${field.font === 'italic' ? 'italic' : 'normal'}`;
    element.style.transform = field.align === 'left' ? 'none' : field.align === 'right' ? 'translateX(-100%)' : 'translateX(-50%)';
    element.style.textAlign = field.align;
    // Names and dates are read from the invitation, never the artwork's demo placeholders.
    element.textContent = !['bride', 'groom', 'date', 'guest'].includes(field.key) ? field.default : '';
    stage.appendChild(element);
    fields.set(field.key, element);
  }
  const button = doc.createElement('button');
  button.type = 'button';
  button.textContent = config.button.label;
  button.style.cssText = `left:${config.button.x * 100}%;top:${config.button.y * 100}%;width:${config.button.w * 100}%;height:${config.button.h * 100}%;background:${config.button.color}`;
  stage.appendChild(button);
  const urlGuest = () => {
    for (const view of [win, win.parent]) {
      try {
        const params = new URLSearchParams(view.location.search);
        const value = params.get('khach') || params.get('guest') || params.get('to');
        if (value) return clean(value);
      } catch { /* Cross-origin parents are optional. */ }
    }
    return 'Quý Khách & Gia Đình';
  };
  const fit = () => {
    for (const field of config.fields) {
      const element = fields.get(field.key)!;
      let size = stage.clientWidth * field.size;
      element.style.whiteSpace = 'nowrap';
      element.style.fontSize = `${size}px`;
      while (element.scrollWidth > element.clientWidth + 1 && size > 9) {
        size -= .5;
        element.style.fontSize = `${size}px`;
      }
      if (element.scrollWidth > element.clientWidth + 1) element.style.whiteSpace = 'normal';
    }
  };
  const readNode = (id?: string) => {
    const node = id ? doc.querySelector(`[data-node-id="${id}"]`) : null;
    return clean(node?.querySelector('[contenteditable]')?.textContent || node?.textContent || '');
  };
  const sync = () => {
    const names = (bindings.nameNodes || []).flatMap(id => readNode(id).split(/\s*(?:&|\+)\s*/)).map(value => value.replace(/^(?:bride|groom|cô\s*dâu|chú\s*rể)\s*[/:：|-]\s*/iu, '')).filter(Boolean);
    const bride = bindings.brideFirst ? names[0] : names[1];
    const groom = bindings.brideFirst ? names[1] : names[0];
    if (bride && fields.has('bride')) fields.get('bride')!.textContent = bride;
    if (groom && fields.has('groom')) fields.get('groom')!.textContent = groom;
    let date = bindings.dateNodes ? bindings.dateNodes.map(id => readNode(id).match(/\d+/)?.[0] || '').join('/') : readNode(bindings.dateNode);
    if (bindings.sourceCalendarNode) {
      try { date = JSON.parse((doc.getElementById('lovea-source-template') || doc.getElementById('cinelove-source-template'))?.textContent || '{}').nodes?.[bindings.sourceCalendarNode]?.props?.selectedDate || date; } catch { /* Keep the invitation text. */ }
    }
    const iso = date.match(/\b(\d{4})-(\d{2})-(\d{2})/);
    const local = date.match(/\b\d{1,2}[./-]\d{1,2}[./-]\d{4}/);
    if (date && fields.has('date')) fields.get('date')!.textContent = iso ? `${iso[3]}/${iso[2]}/${iso[1]}` : local?.[0] || date;

    for (const key of ['bride', 'groom', 'date', 'guest']) {
      const element = fields.get(key);
      if (!element) continue;
      const bound = doc.querySelector<HTMLElement>(`#root-page-container [data-field="${key}"], #root-page-container [data-cl-cover-bind="${key}"]`);
      if (bound) element.textContent = clean(bound.textContent || '');
    }
    const guest = fields.get('guest');
    if (guest) guest.textContent = urlGuest();
    const ampersand = fields.get('ampersand');
    if (ampersand) ampersand.hidden = !fields.get('bride')?.textContent || !fields.get('groom')?.textContent;
    fit();
  };
  sync();
  // Editor adapters may send the canonical invitation values without copying demo text.
  doc.addEventListener('cl:entry-cover-data', ((event: CustomEvent<Record<string, string>>) => {
    for (const [key, value] of Object.entries(event.detail || {})) {
      if (typeof value === 'string' && fields.has(key)) fields.get(key)!.textContent = clean(value);
    }
    const ampersand = fields.get('ampersand');
    if (ampersand) ampersand.hidden = !fields.get('bride')?.textContent || !fields.get('groom')?.textContent;
    fit();
  }) as EventListener);

  const legacySelector = '.slr-root,.ip-opening-container,.photobooth-opening,.opening-envelope-splash,.canvas-sliding-door,.card-opening-overlay,.card-opening-container,.animated-image-overlay,.animated-background,.animated-image-container,.animated-envelope-component';
  // Replace the previous opening surface; never stack a second gate behind this cover.
  const hideLegacy = () => doc.querySelectorAll<HTMLElement>(legacySelector).forEach(el => {
    if (el.closest('#cl-collection-entry-cover')) return;
    el.style.setProperty('display', 'none', 'important');
    el.style.setProperty('pointer-events', 'none', 'important');
    if (el.classList.contains('animated-envelope-component')) {
      let parent = el.parentElement;
      while (parent && parent !== doc.body && parent.id !== 'root-page-container') {
        if (win.getComputedStyle(parent).position === 'fixed') {
          parent.style.setProperty('display', 'none', 'important');
          parent.style.setProperty('pointer-events', 'none', 'important');
          break;
        }
        parent = parent.parentElement;
      }
    }
  });
  hideLegacy();
  doc.body.appendChild(root);
  fit();
  if (doc.fonts) {
    void Promise.allSettled([
      doc.fonts.load('16px "Lovea Entry Serif"', 'Hằng'),
      doc.fonts.load('italic 16px "Lovea Entry Serif"', 'Hằng'),
    ]).then(() => { if (root.isConnected) fit(); });
  }
  const resize = new win.ResizeObserver(fit);
  resize.observe(stage);
  let opened = false;
  let frame = 0;
  let observer: MutationObserver | undefined;
  const finish = () => {
    win.cancelAnimationFrame(frame);
    root.style.display = 'none';
    root.dataset.clCollectionOpened = 'true';
    if (root.contains(doc.activeElement)) {
      const content = doc.getElementById('root-page-container');
      if (content) { content.tabIndex = -1; content.focus({ preventScroll: true }); }
    }
    doc.dispatchEvent(new win.CustomEvent('cl:cover-open'));
    observer?.disconnect();
    resize.disconnect();
    panels.forEach(panel => { panel.style.willChange = ''; });
  };
  const start = () => {
    if (opened) return;
    opened = true;
    root.dataset.clCollectionOpened = 'false';
    doc.documentElement.dataset.clCoverOpen = 'true';
    root.classList.remove('lovea-opening-dismissed', 'cinelove-opening-dismissed');
    root.style.setProperty('opacity', '1', 'important');
    root.style.setProperty('transition', 'none', 'important');
    root.style.setProperty('background', 'transparent');
    root.style.pointerEvents = 'none';
    root.setAttribute('aria-hidden', 'true');
    button.tabIndex = -1;
    hideLegacy();
    doc.querySelectorAll<HTMLElement>('[data-autoscroll-root],[class*="customScroll"],.pc-content,#app-view-index').forEach(el => {
      el.style.setProperty('overflow-y', 'auto', 'important');
      el.style.setProperty('touch-action', 'pan-y', 'important');
    });
    doc.querySelectorAll<HTMLElement>('#root-page-container,[data-video-preload="true"]').forEach(el => { el.style.display = 'block'; });
    if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }
    panels.forEach(panel => { panel.style.willChange = 'transform, opacity'; });
    // One damped spring drives every cover. Only composited transforms/opacity change per frame.
    let position = 0, velocity = 0, previous = 0, elapsed = 0;
    const render = (time: number) => {
      const dt = previous ? Math.min((time - previous) / 1000, 0.032) : 1 / 60;
      previous = time;
      elapsed += dt;
      velocity += ((1 - position) * 140 - velocity * 24) * dt;
      position += velocity * dt;
      const p = Math.max(0, Math.min(1, position));
      for (const element of [...fields.values(), button]) element.style.opacity = String(Math.max(0, 1 - p * 3));
      panels.forEach((panel, index) => {
        const sign = index % 2 ? 1 : -1;
        let transform = '';
        switch (config.effect) {
          case 'doors': transform = `rotateY(${sign * p * 100}deg)`; break;
          case 'gatefold': transform = `translateX(${sign * p * 56}%) rotateY(${sign * p * 70}deg)`; break;
          case 'forest': transform = `translateX(${sign * p * 65}%) scale(${1 + p * .15})`; break;
          case 'cinema': transform = `translateX(${sign * p * 103}%)`; break;
          case 'horizon': transform = `translateY(${sign * p * 103}%)`; break;
          case 'envelope': transform = index ? `translateY(${p * 105}%)` : `translateY(${-p * 55}%) rotateX(${p * 115}deg)`; break;
          case 'album': transform = `rotateY(${-p * 120}deg)`; break;
          case 'pull-letter': transform = `translateY(${-p * 115}%) rotate(${-p * 6}deg)`; break;
          case 'love-letter': transform = `translateY(${p * 105}%) rotate(${p * 9}deg)`; break;
          case 'signature': transform = `scale(${1 - p * .3}) rotate(${-p * 12}deg)`; break;
          case 'stars': transform = `translate(${sign * p * 80}%,${(index < 2 ? -1 : 1) * p * 80}%) rotate(${sign * p * 8}deg)`; break;
          default: transform = `translateY(${-p * 20}%) scale(${1 + p * .35})`;
        }
        panel.style.transform = transform;
        panel.style.opacity = String(Math.max(0, 1 - Math.max(0, p - .45) / .55));
      });
      if ((Math.abs(1 - position) < .003 && Math.abs(velocity) < .03) || elapsed > 1.6) finish();
      else frame = win.requestAnimationFrame(render);
    };
    frame = win.requestAnimationFrame(render);
  };
  const open = () => {
    if (opened) return;
    doc.dispatchEvent(new win.CustomEvent('cl:entry-cover-activate'));
    start();
  };
  root.addEventListener('click', event => { event.stopImmediatePropagation(); open(); }, true);
  doc.addEventListener('cl:cover-open', start);
  doc.addEventListener('cl:cover-close', () => {
    win.cancelAnimationFrame(frame);
    opened = false;
    root.dataset.clCollectionOpened = 'false';
    doc.documentElement.dataset.clCoverOpen = 'false';
    root.classList.remove('lovea-opening-dismissed', 'cinelove-opening-dismissed');
    resize.observe(stage);
    if (canvas && observer) observer.observe(canvas, { subtree: true, characterData: true, childList: true });
    root.style.removeProperty('opacity');
    root.style.removeProperty('transition');
    root.style.removeProperty('background');
    root.style.display = 'grid';
    root.style.pointerEvents = 'auto';
    root.removeAttribute('aria-hidden');
    button.tabIndex = 0;
    panels.forEach(panel => { panel.style.transform = ''; panel.style.opacity = ''; panel.style.willChange = ''; });
    [...fields.values(), button].forEach(element => { element.style.opacity = ''; });
    sync();
  });
  const canvas = doc.getElementById('root-page-container');
  if (canvas) {
    observer = new win.MutationObserver(sync);
    observer.observe(canvas, { subtree: true, characterData: true, childList: true });
  }
  try { if (new URLSearchParams(win.location.search).get('open') === 'true') open(); } catch { /* srcdoc */ }
}
