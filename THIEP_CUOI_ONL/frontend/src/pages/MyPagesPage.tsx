import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  FolderKanban,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  cloneCineLovePage,
  deleteCineLovePage,
  loadAllCineLovePages,
  publishCineLovePage,
} from '../features/cinelove-editor/cineLoveAutosave';
import type { CineLovePageRecord } from '../features/cinelove-editor/cineLoveTypes';
import { usePageMetadata } from '../hooks/usePageMetadata';

export function MyPagesPage() {
  usePageMetadata({
    title: 'Quản lý thiệp của tôi - Không gian thiết kế CineLove',
    description:
      'Quản lý các bản nháp và thiệp cưới đã xuất bản, nhân bản thiệp, đổi đường dẫn chia sẻ và chỉnh sửa trực tiếp.',
    canonicalPath: '/pages',
  });

  const navigate = useNavigate();
  const [pages, setPages] = useState<CineLovePageRecord[]>(loadAllCineLovePages);
  const [filterStatus, setFilterStatus] = useState<'all' | 'draft' | 'published'>('all');

  const refreshPages = () => {
    setPages(loadAllCineLovePages());
  };

  const handleClone = (pageId: string) => {
    const cloned = cloneCineLovePage(pageId);
    if (cloned) {
      refreshPages();
    }
  };

  const handleDelete = (page: CineLovePageRecord) => {
    if (
      window.confirm(
        `Bạn có chắc chắn muốn xóa trang thiệp "${page.settings.pageName}" không? Hành động này không thể hoàn tác.`
      )
    ) {
      deleteCineLovePage(page.pageId);
      refreshPages();
    }
  };

  const handleQuickPublish = async (page: CineLovePageRecord) => {
    await publishCineLovePage(page);
    refreshPages();
  };

  const filteredPages = pages.filter((p) => {
    if (filterStatus === 'all') return true;
    return p.settings.status === filterStatus;
  });

  return (
    <div className="min-h-screen bg-[#fafafa] pb-24 pt-6 text-gray-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Quản lý Trang */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-[#e11d48]">
              <FolderKanban className="h-3.5 w-3.5" />
              Quản lý trang thiệp (/pages)
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              Danh sách thiệp cưới của tôi
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-gray-500">
              Mỗi trang thiệp (`pageId`) độc lập hoàn toàn với mẫu gốc. Bạn có thể sửa tiếp, nhân bản hoặc xuất bản bất kỳ lúc nào.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/mau-thiep"
              className="inline-flex items-center gap-2 rounded-full bg-[#e11d48] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
            >
              <Plus className="h-4 w-4" />
              <span>Tạo thiệp mới từ kho mẫu</span>
            </Link>
          </div>
        </div>

        {/* Bộ lọc trạng thái */}
        <div className="mt-6 flex items-center justify-between">
          <div className="inline-flex rounded-full border border-gray-200 bg-white p-1 text-xs font-semibold shadow-2xs">
            {(
              [
                { id: 'all', label: `Tất cả (${pages.length})` },
                {
                  id: 'draft',
                  label: `Bản nháp (${pages.filter((p) => p.settings.status === 'draft').length})`,
                },
                {
                  id: 'published',
                  label: `Đã xuất bản (${
                    pages.filter((p) => p.settings.status === 'published').length
                  })`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`rounded-full px-4 py-1.5 transition ${
                  filterStatus === tab.id
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Danh sách các Page */}
        {filteredPages.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-gray-300 bg-white p-14 text-center shadow-2xs">
            <Sparkles className="mx-auto h-10 w-10 text-[#e11d48]" />
            <h2 className="mt-3 text-base font-bold text-gray-900">
              Bạn chưa có trang thiệp nào trong mục này
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Hãy chọn một mẫu thiệp CineLove yêu thích để bắt đầu thiết kế thiệp cưới của riêng bạn.
            </p>
            <Link
              to="/mau-thiep"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#e11d48] px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700"
            >
              <Plus className="h-4 w-4" />
              <span>Khám phá mẫu thiệp ngay</span>
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPages.map((page) => {
              const isPublished = page.settings.status === 'published';
              const hasUnsavedDraftSincePublish =
                isPublished &&
                page.publishedRevision !== null &&
                page.localRevision > page.publishedRevision;

              return (
                <div
                  key={page.pageId}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-xs transition hover:shadow-md"
                >
                  {/* Ảnh bìa & Trạng thái */}
                  <div className="relative h-56 w-full overflow-hidden bg-gray-100">
                    <img
                      src={page.thumbnailUrl}
                      alt={page.settings.pageName}
                      className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                      {isPublished ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-3 py-1 text-[11px] font-bold text-white shadow-xs">
                          <CheckCircle2 className="h-3 w-3" />
                          Đã xuất bản (Rev #{page.publishedRevision})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/95 px-3 py-1 text-[11px] font-bold text-white shadow-xs">
                          <Clock className="h-3 w-3" />
                          Bản nháp (Rev #{page.localRevision})
                        </span>
                      )}

                      <span className="rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        #{page.templateCode}
                      </span>
                    </div>
                  </div>

                  {/* Nội dung thẻ Page */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <h3 className="truncate text-base font-bold text-gray-900">
                        {page.settings.pageName}
                      </h3>
                      <p className="mt-0.5 text-xs text-gray-500">
                        Mẫu gốc: {page.templateName} · Đã sửa{' '}
                        {Object.keys(page.designState || {}).length} lớp
                      </p>
                      <p className="mt-1 truncate text-xs font-medium text-[#e11d48]">
                        /thiep/{page.settings.customSlug}
                      </p>

                      {hasUnsavedDraftSincePublish && (
                        <p className="mt-2 rounded-xl bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-800">
                          Có bản sửa mới (Rev #{page.localRevision}) chưa xuất bản lên link công khai.
                        </p>
                      )}
                    </div>

                    {/* Các nút thao tác: Mở lại (/editor/:pageId), Xem công khai, Nhân bản, Xóa */}
                    <div className="mt-4 space-y-2 border-t border-gray-100 pt-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/editor/${page.pageId}`)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#e11d48] py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Chỉnh sửa tiếp</span>
                        </button>

                        <Link
                          to={`/thiep/${page.settings.customSlug}`}
                          target="_blank"
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-100"
                          title="Mở trang công khai (/thiep/:slug)"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Xem</span>
                        </Link>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleClone(page.pageId)}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-gray-200 py-1.5 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
                        >
                          <Copy className="h-3 w-3" />
                          <span>Nhân bản</span>
                        </button>

                        {!isPublished && (
                          <button
                            type="button"
                            onClick={() => handleQuickPublish(page)}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 py-1.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Xuất bản ngay</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDelete(page)}
                          className="inline-flex items-center justify-center rounded-xl border border-red-100 bg-red-50/60 p-1.5 text-red-600 hover:bg-red-100"
                          title="Xóa trang thiệp"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
