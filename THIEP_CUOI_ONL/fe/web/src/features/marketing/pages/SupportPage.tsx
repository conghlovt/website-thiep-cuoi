import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Pencil,
  UsersRound,
  Heart,
  Search,
  ShieldCheck,
  Layers,
} from "lucide-react";
import {
  getFaqItems,
  getGuideArticles,
} from "../../../services/catalogService";
import { LoveaImage } from "../LoveaImage";
import { LoveaProcess } from "../LoveaProcess";
import { PublicClosing, PublicFaq, PublicHero } from "./PublicPageParts";
import { usePublicMetadata } from "../usePublicMetadata";
import { publicCatalogCopy } from "../publicCatalogCopy";

const topics = [
  { name: "Bắt đầu nhanh", title: "Bắt đầu sử dụng", icon: BookOpen },
  {
    name: "Chỉnh sửa & Đa phương tiện",
    title: "Chỉnh sửa thiệp",
    icon: Pencil,
  },
  { name: "Quản lý khách & RSVP", title: "Quản lý RSVP", icon: UsersRound },
  { name: "Cẩm nang cưới", title: "Cảm hứng ngày cưới", icon: Heart },
];
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLocaleLowerCase("vi");

export function SupportPage() {
  usePublicMetadata(
    "Trung tâm hỗ trợ Lovea",
    "/ho-tro",
    "Tìm hướng dẫn tạo thiệp, chỉnh sửa nội dung và quản lý khách mời trên Lovea.",
  );
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const articles = getGuideArticles().filter(
    (article) =>
      (!category || article.category === category) &&
      normalize(
        [article.title, article.summary, ...article.steps].join(" "),
      ).includes(normalize(query.trim())),
  );
  const filterTopic = (value: string) => {
    setCategory(value);
    document
      .getElementById("lovea-support-articles")
      ?.scrollIntoView({ behavior: "instant", block: "start" });
  };
  return (
    <div className="lovea-marketing lovea-public-page">
      <PublicHero
        title="Trung tâm hỗ trợ Lovea"
        description="Tìm hướng dẫn và giải đáp để tạo lời mời thật dễ dàng. Từ những bước đầu tiên đến khi tấm thiệp sẵn sàng gửi đi."
      >
        <form
          className="lovea-page-search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            setQuery(String(new FormData(event.currentTarget).get("q") || ""));
          }}
        >
          <Search size={19} aria-hidden="true" />
          <label className="lovea-visually-hidden" htmlFor="lovea-help-query">
            Tìm bài hỗ trợ
          </label>
          <input
            id="lovea-help-query"
            name="q"
            maxLength={120}
            value={query}
            onChange={event => setQuery(event.target.value)}
            style={{ fontSize: '1rem' }}
            placeholder="Chỉnh sửa thiệp, RSVP, bản đồ…"
          />
          <button className="lovea-button">Tìm kiếm</button>
        </form>
        <div className="lovea-quick-search">
          <span>Tìm nhanh:</span>
          {["RSVP", "ảnh", "khách mời"].map((word) => (
            <button
              key={word}
              onClick={() => {
                setQuery(word);
                setCategory("");
              }}
            >
              {word}
            </button>
          ))}
        </div>
      </PublicHero>
      <section className="lovea-container lovea-page-section">
        <h2>Khám phá trợ giúp theo chủ đề</h2>
        <p>Chọn điều bạn đang cần để tìm hướng dẫn phù hợp.</p>
        <div className="lovea-support-topics">
          {topics.map(({ name, title, icon: Icon }) => (
            <button
              key={name}
              aria-pressed={category === name}
              onClick={() => filterTopic(name)}
            >
              <Icon size={31} />
              <strong>{title}</strong>
              <span>
                Khám phá hướng dẫn <ArrowRight size={16} />
              </span>
            </button>
          ))}
          <Link to="/bang-gia">
            <Layers size={31} />
            <strong>Gói dịch vụ</strong>
            <span>
              Xem giá và tính năng <ArrowRight size={16} />
            </span>
          </Link>
        </div>
      </section>
      <div className="lovea-page-soft">
        <LoveaProcess />
      </div>
      <section
        id="lovea-support-articles"
        className="lovea-container lovea-page-section"
      >
        <div className="lovea-section-heading">
          <div>
            <h2>Bài viết hỗ trợ</h2>
            <p aria-live="polite">
              {articles.length} hướng dẫn{query && ` cho “${query}”`}
              {category && ` · ${category}`}
            </p>
          </div>
          {(query || category) && (
            <button
              className="lovea-text-link"
              onClick={() => {
                setQuery("");
                setCategory("");
              }}
            >
              Xem tất cả hướng dẫn <ArrowRight size={16} />
            </button>
          )}
        </div>
        <div className="lovea-support-articles">
          {articles.map((article, index) => (
            <Link
              className="lovea-support-article"
              to="/huong-dan"
              state={{ articleId: article.id }}
              key={article.id}
            >
              <LoveaImage
                src={
                  index % 2 === 0
                    ? "/media/lovea/editor-cl122.jpg"
                    : "/images/covers/v5/CL122/photo.webp"
                }
                alt=""
                width="640"
                height="400"
                loading="lazy"
              />
              <div>
                <span>
                  {article.category} · {article.readTimeMinutes} phút đọc
                </span>
                <h3>{publicCatalogCopy(article.title)}</h3>
                <p>{publicCatalogCopy(article.summary)}</p>
                <span className="lovea-text-link">
                  Đọc hướng dẫn <ArrowRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
        {!articles.length && (
          <div className="lovea-empty" role="status">
            <Search size={30} />
            <h3>Chưa tìm thấy hướng dẫn</h3>
            <p>Thử từ khóa ngắn hơn hoặc chọn chủ đề khác.</p>
            <button
              className="lovea-button"
              onClick={() => {
                setQuery("");
                setCategory("");
              }}
            >
              Xóa bộ lọc
            </button>
          </div>
        )}
      </section>
      <section className="lovea-container lovea-page-section lovea-faq-layout">
        <div>
          <h2>Câu hỏi thường gặp</h2>
          <p>Những giải đáp trước khi bắt đầu.</p>
        </div>
        <PublicFaq
          items={getFaqItems().filter((item) => item.category !== "PRICING")}
        />
      </section>
      <section className="lovea-container lovea-page-section lovea-help-more">
        <ShieldCheck size={32} />
        <div>
          <h2>Cần tìm hiểu về tài khoản?</h2>
          <p>
            Đọc chính sách trước khi đăng ký, hoặc trở lại cẩm nang để xem hướng
            dẫn chi tiết.
          </p>
        </div>
        <Link className="lovea-button lovea-button--outline" to="/phap-ly">
          Điều khoản &amp; bảo mật <ArrowRight size={16} />
        </Link>
      </section>
      <PublicClosing title="Cùng hoàn thiện lời mời của bạn." />
    </div>
  );
}
