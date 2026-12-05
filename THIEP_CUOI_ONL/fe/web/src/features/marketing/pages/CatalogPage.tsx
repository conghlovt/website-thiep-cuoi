import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { getAllTemplates } from "../../../services/catalogService";
import type { WeddingTemplate } from "../../../types/domain";
import { ShowcaseVisual } from "../../../components/common/ShowcaseVisual";
import "../../../styles/lovea-template-rails.css";
import { PublicClosing } from "./PublicPageParts";
import { usePublicMetadata } from "../usePublicMetadata";
import { CatalogCinematicHero } from "../catalog/CatalogCinematicHero";
import { CatalogDiscoveryControls, CatalogResultsToolbar } from "../catalog/CatalogDiscoveryControls";
import "../../../styles/lovea-catalog-compact.css";

const templates = getAllTemplates().filter(
  (template) => template.eventType === "WEDDING",
);
const unique = (
  key: "styleCategory" | "colorTag" | "openingEffectType",
  label: "styleLabel" | "colorLabel" | "openingEffectLabel",
) => [
  ...new Map(
    templates.map((template) => [
      template[key],
      template[label] || template[key],
    ]),
  ).entries(),
];
const styles = unique("styleCategory", "styleLabel"),
  colors = unique("colorTag", "colorLabel"),
  effects = unique("openingEffectType", "openingEffectLabel");
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLocaleLowerCase("vi");
const PAGE_SIZE = 18;
const normalizeCode = (text: string) => normalize(text).replace(/[\s_-]/g, "").replace(/^cl0*(\d+)$/, "cl$1");

export function CatalogPage({
  onSelectTemplate,
  onPreviewTemplate,
}: {
  onSelectTemplate: (template: WeddingTemplate) => void;
  onPreviewTemplate: (template: WeddingTemplate) => void;
}) {
  usePublicMetadata(
    "Khám phá mẫu thiệp cưới online",
    "/mau-thiep",
    "Chọn mẫu thiệp cưới Lovea theo phong cách, màu sắc và hiệu ứng. Xem trước mẫu thật và bắt đầu thiết kế.",
  );
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const known = (key: string, choices: [string, string][]) =>
    choices.some(([value]) => value === params.get(key))
      ? params.get(key)!
      : "";
  const style = known("style", styles),
    color = known("color", colors),
    effect = known("effect", effects);
  const sort = ["popular", "new", "name"].includes(params.get("sort") || "")
    ? params.get("sort")!
    : "popular";
  const update = (key: string, value: string) => {
    // Router transitions can commit after the next native input event. Read the
    // latest URL so rapidly combining controls never drops an earlier filter.
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: key !== "page" });
  };
  const keyword = normalize(q.trim());
  const codeKeyword = normalizeCode(q.trim());
  const filtered = templates.filter(
    (template) =>
      (!style || template.styleCategory === style) &&
      (!color || template.colorTag === color) &&
      (!effect || template.openingEffectType === effect) &&
      (normalize(
        [
          template.name,
          template.referenceCode,
          template.code,
          template.description,
          template.styleLabel,
          template.subStyleLabel,
          template.genreLabel,
          template.colorLabel,
          ...template.tags,
        ].join(" "),
      ).includes(keyword) || (/^cl\d+$/.test(codeKeyword) && [template.code, template.referenceCode || "", template.rawCode || ""].some(code => normalizeCode(code) === codeKeyword))),
  );
  const sorted = [...filtered].sort((a, b) =>
    sort === "name"
      ? a.name.localeCompare(b.name, "vi")
      : sort === "new"
        ? Number(b.isNew) - Number(a.isNew) ||
          a.name.localeCompare(b.name, "vi")
        : b.usageCount - a.usageCount,
  );
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const requested = Number(params.get("page") || 1);
  const page = Number.isFinite(requested)
    ? Math.max(1, Math.min(pageCount, Math.floor(requested)))
    : 1;
  const visible = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const go = (value: number) => {
    update("page", String(value));
    document
      .getElementById("lovea-catalog-results")
      ?.scrollIntoView({ behavior: "instant", block: "start" });
  };
  return (
    <div className="lovea-marketing lovea-public-page lovea-catalog-page">
      <CatalogCinematicHero query={q} style={style} onQuery={value => update("q", value)} onStyle={value => update("style", value)} />
      <section className="lovea-container lovea-page-section lovea-catalog" aria-label={q ? `Kết quả mẫu thiệp cho ${q}` : "Danh sách mẫu thiệp"}>
        <div id="lovea-catalog-results" className="catalog-discovery-layout">
          <CatalogDiscoveryControls styles={styles} colors={colors} effects={effects} style={style} color={color} effect={effect} query={q} update={update} reset={() => setParams({})} />
          <div className="catalog-results-panel">
            <CatalogResultsToolbar sort={sort} count={filtered.length} update={update} />
        <div className="lovea-catalog-grid">
          {visible.map((template) => (
            <article className="lovea-catalog-card lovea-catalog-portrait" key={template.id}>
              <ShowcaseVisual template={template} onPreview={() => onPreviewTemplate(template)} onSelect={() => onSelectTemplate(template)} />
              <div>
                <span className="lovea-catalog-code">
                  {template.referenceCode || template.code}
                </span>
                <h2>{template.name}</h2>
                <p>
                  {template.styleLabel} · {template.colorLabel}
                </p>
                <div className="lovea-catalog-actions">
                  <button
                    onClick={() =>
                      navigate(`/template/${template.originalSlug}/preview`)
                    }
                  >
                    <Eye size={15} />
                    Xem trước
                  </button>
                  <button onClick={() => onSelectTemplate(template)}>
                    Dùng mẫu <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
        {!visible.length && (
          <div className="lovea-empty" role="status">
            <Search size={32} />
            <h2>Chưa tìm thấy mẫu phù hợp</h2>
            <p>Thử một từ khóa khác hoặc bỏ bớt điều kiện lọc.</p>
            <button className="lovea-button" onClick={() => setParams({})}>
              Xóa bộ lọc
            </button>
          </div>
        )}
        {visible.length > 0 && (
          <nav className="lovea-pagination" aria-label="Phân trang mẫu thiệp">
            <button
              aria-label="Trang trước"
              disabled={page === 1}
              onClick={() => go(page - 1)}
            >
              <ChevronLeft size={18} />
            </button>
            {Array.from({ length: pageCount }, (_, index) => index + 1)
              .filter(
                (value) =>
                  value === 1 ||
                  value === pageCount ||
                  Math.abs(value - page) <= 1,
              )
              .map((value, index, values) => (
                <span key={value}>
                  {index > 0 && value - values[index - 1] > 1 && (
                    <span className="lovea-page-ellipsis">…</span>
                  )}
                  <button
                    aria-current={page === value ? "page" : undefined}
                    onClick={() => go(value)}
                  >
                    {value}
                  </button>
                </span>
              ))}
            <button
              aria-label="Trang sau"
              disabled={page === pageCount}
              onClick={() => go(page + 1)}
            >
              <ChevronRight size={18} />
            </button>
          </nav>
        )}
          </div>
        </div>
      </section>
      <PublicClosing title="Chưa biết chọn phong cách nào?" />
    </div>
  );
}
