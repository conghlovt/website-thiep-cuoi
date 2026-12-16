import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, Copy, Eye, ExternalLink, FileHeart, Pencil, Settings2, Trash2 } from 'lucide-react'
import { useAccountPackage } from '../../services/accountPackageService'
import { getStoredToken } from '../../services/apiClient'
import { usePublicSiteUrl } from '../../services/usePublicSiteUrl'
import type { DashboardInvitation as Item } from './dashboardData'

const labels = {all:'Tất cả',published:'Công khai',draft:'Bản nháp',expired:'Hết hạn'}
type Filter = keyof typeof labels
type Props = {
  invitations: Item[]
  onEdit: (item:Item)=>void
  onDelete: (item:Item, deferRefresh?:boolean)=>Promise<void>
  refresh: ()=>void
  loading:boolean
  editKey:string
  query:string
  error:string
}
export function InvitationLibrary({invitations,onEdit,onDelete,refresh,loading,editKey,query,error}:Props) {
  const publicSiteUrl = usePublicSiteUrl();
  const account=useAccountPackage()
  const [filter,setFilter]=useState<Filter>('all')
  const [order,setOrder]=useState('updatedAt')
  const [size,setSize]=useState(9)
  const [index,setIndex]=useState(0)
  const [selection,setSelection]=useState<string[]>([])
  const [deleting,setDeleting]=useState(false)
  const [message,setMessage]=useState('')
  const term=query.trim().toLocaleLowerCase('vi')
  const [lastTerm,setLastTerm]=useState(term)
  if(term!==lastTerm){
    setLastTerm(term)
    setSelection([])
    setIndex(0)
    setMessage('')
  }
  const matched=invitations.filter(i=>[i.title,i.couple,i.server?.slug].join(' ').toLocaleLowerCase('vi').includes(term))
  const timestamp=(i:Item)=>Date.parse((order==='date'?i.date:order==='createdAt'?i.server?.createdAt||i.localPage?.createdAt:i.localPage?.updatedAt||i.server?.updatedAt)||'')||0
  const items=matched.filter(i=>filter==='all'||i.status===filter).sort((a,b)=>order==='title'?a.title.localeCompare(b.title,'vi'):timestamp(b)-timestamp(a))
  const last=Math.max(0,Math.ceil(items.length/size)-1)
  const page=Math.min(last,index)
  const visible=items.slice(page*size,(page+1)*size)
  const chosen=visible.filter(i=>selection.includes(i.key))
  const views=invitations.reduce((n,i)=>n+(i.server?.viewCount||0),0)
  const usage=account.package?.usage
  const busy=!!editKey||deleting
  function changePage(value:number, scroll=false) {
    if(scroll)document.querySelector('.inv-toolbar')?.scrollIntoView({block:'start'})
    setIndex(value)
    setSelection([])
    setMessage('')
  }
  async function remove(batch:Item[]) {
    if(busy||!batch.length||!window.confirm('Xóa '+(batch.length===1?'“'+batch[0].title+'”':batch.length+' thiệp đã chọn')+'? Thao tác này không thể hoàn tác.'))return
    const token=getStoredToken()
    setDeleting(true)
    let removed=0
    try {
      for(const item of batch) {
        if(!token||getStoredToken()!==token)break
        await onDelete(item,true)
        removed++
      }
    } catch {
      // Stop at the first failure so the user can review the remaining cards.
    } finally {
      setMessage(removed===batch.length?'Đã xóa '+removed+' thiệp.':'Đã xóa '+removed+'/'+batch.length+' thiệp. Kiểm tra kết nối và thử lại.')
      setSelection([])
      setDeleting(false)
      refresh()
      account.reload()
    }
  }
  async function copy(item:Item){
    if(!item.publicUrl)return
    try {await navigator.clipboard.writeText(publicSiteUrl(item.publicUrl));setMessage('Đã sao chép liên kết '+item.title)}
    catch {setMessage('Chưa sao chép được. Hãy mở thiệp và sao chép đường dẫn.')}
  }
  return <section aria-label="Danh sách thiệp" className="inv-library">
    <div className="inv-usage"><Eye size={20}/><span>Tổng lượt xem <b>{loading||error?'—':views.toLocaleString('vi-VN')}</b></span>
      {usage&&<span>Đã xuất bản <b>{usage.invitations} / {usage.maxInvitations}</b></span>}
      <Link to="/dashboard/plans">{usage?.remainingInvitations===0?'Đã hết lượt xuất bản · Xem gói':'Hạn mức & gói'} <ArrowRight size={16}/></Link>
    </div>
    <div className="inv-toolbar">
      <div className="inv-filters" role="group" aria-label="Lọc trạng thái thiệp">{(Object.keys(labels) as Filter[]).map(f=>
        <button type="button" key={f} aria-pressed={filter===f} onClick={()=>{setFilter(f);changePage(0)}}>{labels[f]} <small>{f==='all'?matched.length:matched.filter(i=>i.status===f).length}</small></button>)}</div>
      <select aria-label="Sắp xếp thiệp" value={order} onChange={e=>{setOrder(e.target.value);changePage(0)}}>
        <option value="updatedAt">Vừa chỉnh sửa</option><option value="createdAt">Mới tạo</option><option value="title">Tên A-Z</option><option value="date">Ngày cưới</option>
      </select>
    </div>
    <div className="inv-selection">
      <label><input type="checkbox" disabled={busy||!visible.length} checked={!!visible.length&&visible.length===chosen.length} onChange={e=>setSelection(e.target.checked?visible.map(i=>i.key):[])}/>Chọn trang này</label>
      <span>{items.length} thiệp</span>
      {chosen.length>0&&<button disabled={busy} onClick={()=>void remove(chosen)}><Trash2 size={16}/>Xóa {chosen.length} thiệp</button>}
    </div>
    <div role="status">{deleting?'Đang xóa…':message}</div>
    {loading&&!visible.length?<div className="dash-skeleton" role="status" aria-label="Đang tải thiệp"><span/><span/><span/></div>:
    !visible.length?!error&&<div className="dash-empty"><FileHeart size={36}/><h3>{term||filter!=='all'?'Chưa tìm thấy thiệp phù hợp':'Bạn chưa có thiệp nào'}</h3><p>{term||filter!=='all'?'Thử tên khác hoặc xem lại tất cả trạng thái.':'Chọn mẫu để tạo lời mời đầu tiên.'}</p><Link to="/mau-thiep" className="dash-button">Tạo thiệp mới</Link></div>:
    <div className="inv-grid">{visible.map(item=>{
      const path='/dashboard/invitations/'+encodeURIComponent(item.key)
      const selected=selection.includes(item.key)
      return <article key={item.key} data-selected={selected}>
        <Link className="inv-picture" to={path} aria-label={'Xem chi tiết '+item.title}>{item.thumbnailUrl?<img loading="lazy" src={item.thumbnailUrl} alt=""/>:<FileHeart size={42}/>}</Link>
        <input className="inv-check" type="checkbox" aria-label={'Chọn '+item.title} disabled={busy} checked={selected} onChange={()=>setSelection(selected?selection.filter(k=>k!==item.key):[...selection,item.key])}/>
        <span className={'inv-label '+item.status}>{labels[item.status]}</span>
        <div className="inv-caption"><h2><Link to={path}>{item.title}</Link></h2>
          <div className="inv-meta">{item.server?<><Eye size={15}/>{(item.server.viewCount??0).toLocaleString('vi-VN')} lượt xem</>:'Nháp trên thiết bị'}
            {item.publicUrl&&<><a target="_blank" rel="noopener noreferrer" href={publicSiteUrl(item.publicUrl)} aria-label={'Mở '+item.title}><ExternalLink size={16}/></a><button onClick={()=>void copy(item)} aria-label={'Sao chép link '+item.title}><Copy size={16}/></button></>}
            <button disabled={busy} onClick={()=>void remove([item])} aria-label={'Xóa '+item.title}><Trash2 size={16}/></button>
          </div>
          <div className="inv-actions"><button disabled={busy} onClick={()=>onEdit(item)}><Pencil size={15}/>{editKey===item.key?'Đang mở…':'Chỉnh sửa'}</button><Link to={path}><Settings2 size={16}/>Quản lý</Link></div>
        </div>
      </article>
    })}</div>}
    {!!items.length&&<div className="inv-pagination"><select aria-label="Số thiệp mỗi trang" value={size} onChange={e=>{setSize(Number(e.target.value));changePage(0)}}>{[6,9,12,24].map(n=><option key={n} value={n}>{n} thiệp / trang</option>)}</select>
      <button aria-label="Trang trước" disabled={!page} onClick={()=>changePage(page-1,true)}><ChevronLeft size={18}/></button>
      <span>{page+1} / {last+1}</span>
      <button aria-label="Trang sau" disabled={page===last} onClick={()=>changePage(page+1,true)}><ChevronRight size={18}/></button></div>}
  </section>
}
