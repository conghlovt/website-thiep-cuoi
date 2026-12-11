import { requestApi } from '../../services/apiClient';

/** Export the owner's actual rendered document; authorization is checked immediately before rendering. */
export async function exportInvitationImage(invitationId:string,doc:Document) {
  await requestApi(`/api/v1/invitations/${encodeURIComponent(invitationId)}/exports/image`,{method:'POST'});
  const root=doc.querySelector<HTMLElement>('#root-page-container');
  if(!root)throw new Error('Chưa tải được nội dung thiệp. Hãy mở bản xem trước rồi thử lại.');
  const {toPng}=await import('html-to-image');await doc.fonts.ready;
  const width=Math.ceil(root.offsetWidth),height=Math.ceil(root.scrollHeight||root.offsetHeight);
  if(!width||!height||width*height>32_000_000)throw new Error('Nội dung quá dài để xuất trong một ảnh. Hãy rút gọn thiệp rồi thử lại.');
  const data=await toPng(root,{width,height,pixelRatio:1,cacheBust:false,
    style:{transform:'none',opacity:'1',visibility:'visible',height:`${height}px`,overflow:'visible'},
    filter:node=>node.nodeType!==1||!(node as Element).matches('script,iframe,audio,video,button,[contenteditable="true"]:empty,.audio-toggle,[data-cl-gift-card],.qr-box-component,[data-lovea-branding]')});
  const a=document.createElement('a');a.href=data;a.download='lovea-thiep-cuoi.png';a.click();
}
