/** Renderer-level branding: one small footer at the end of the invitation, never an overlay. */
export function installPublicLoveaBrand(doc:Document,text:string|null|undefined):()=>void {
  doc.querySelector('[data-lovea-branding]')?.remove();if(!text)return()=>{};
  const root=doc.querySelector<HTMLElement>('#root-page-container');if(!root)return()=>{};
  const footer=doc.createElement('footer');footer.dataset.loveaBranding='true';
  footer.style.cssText=`position:relative;width:100%;max-width:${root.offsetWidth}px;min-height:44px;margin:0 auto;padding:12px;box-sizing:border-box;text-align:center;background:#fff8ef;color:#790c24;font:12px/20px Arial,sans-serif;`;
  const link=doc.createElement('a');link.href=location.origin+'/';link.target='_top';link.rel='noopener';link.textContent=text;link.style.cssText='color:inherit;text-decoration:none;display:inline-flex;align-items:center;gap:6px;';
  const image=doc.createElement('img');image.src='/media/lovea/lovea-mark.svg';image.alt='';image.width=18;image.height=18;link.prepend(image);footer.append(link);root.after(footer);return()=>footer.remove();
}
