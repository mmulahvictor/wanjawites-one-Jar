import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Article } from '../types';
import { ARTICLES as DEFAULT_ARTICLES } from '../data/mockData';
import { getArticles } from '../lib/cmsStore';
import { ArrowLeft, Share2, Check, ExternalLink } from 'lucide-react';

interface WritingSectionProps {
  articles?: Article[];
  onOpenPoemBySlug?: (slug: string) => void;
  onOpenBooking: () => void;
}

export const WritingSection: React.FC<WritingSectionProps> = ({
  articles,
  onOpenPoemBySlug
}) => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const [activeFilter, setActiveFilter] = useState<'All' | 'Personal' | 'Culture'>('All');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [copied, setCopied] = useState(false);

  const articleList = (articles || getArticles() || DEFAULT_ARTICLES).filter(
    (a) => (a.status || 'published') === 'published'
  );

  // Deep linking resolution from /writing/:slug
  useEffect(() => {
    if (slug) {
      const found = articleList.find((a) => a.slug === slug);
      if (found) {
        setSelectedArticle(found);
      } else {
        setSelectedArticle(null);
      }
    } else {
      setSelectedArticle(null);
    }
  }, [slug, articleList]);

  const handleOpen = (art: Article) => {
    setSelectedArticle(art);
    navigate(`/writing/${art.slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setSelectedArticle(null);
    navigate('/writing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShare = () => {
    if (!selectedArticle) return;
    const url = `${window.location.origin}/#/writing/${selectedArticle.slug}`;
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredArticles = articleList.filter((art) => {
    if (activeFilter === 'All') return true;
    const isCulture = art.tags.includes('Culture') || art.type === 'review';
    if (activeFilter === 'Culture') return isCulture;
    return !isCulture;
  });

  return (
    <div className="w-full">
      
      {/* 1. Header Banner matching sample .pgh with blush background & plum text */}
      <section className="bg-[#FFD9E6] text-[#3A1208] px-6 sm:px-12 md:px-20 py-16 sm:py-20">
        <div className="max-w-4xl space-y-4">
          <h1 className="font-serif text-5xl sm:text-7xl md:text-8xl font-normal leading-[1.02] tracking-tight">
            The Journal
          </h1>
          <p className="text-base sm:text-lg text-[#3A1208]/90 max-w-2xl font-sans">
            Two kinds of writing: what I am living, and what we are making as a culture.
          </p>
        </div>
      </section>

      {/* Main Container */}
      <section className="px-6 sm:px-12 md:px-20 py-16 bg-[#FFF6EC] text-[#3A1208]">
        <div className="max-w-7xl mx-auto">
          
          {/* ARTICLE READER VIEW */}
          {selectedArticle ? (
            <div className="max-w-3xl mx-auto space-y-8 animate-fadeIn">
              
              <div className="flex items-center justify-between gap-4 border-b border-[#FFD9E6] pb-4">
                <button
                  onClick={handleBack}
                  className="btn-wanja-alt text-xs py-1.5 px-4 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Journal</span>
                </button>

                <button
                  onClick={handleShare}
                  className="p-2 rounded-full hover:bg-[#FFD9E6] transition-colors cursor-pointer text-[#3A1208]"
                  title="Share Article Link"
                  aria-label="Share article"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
                </button>
              </div>

              {/* Editorial Category Kicker & Header */}
              <div>
                <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${
                  selectedArticle.tags.includes('Culture') || selectedArticle.type === 'review'
                    ? 'text-[#3A1208]'
                    : 'text-[#D81B7A]'
                }`}>
                  {selectedArticle.tags.includes('Culture') || selectedArticle.type === 'review' ? 'Culture' : 'Personal'}
                  {selectedArticle.date ? ` · ${selectedArticle.date}` : ''}
                  {selectedArticle.readTime ? ` · ${selectedArticle.readTime}` : ''}
                </p>
                
                <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-[#3A1208] font-normal mt-3 leading-tight">
                  {selectedArticle.title}
                </h1>
              </div>

              {/* Render content blocks with support for ## subheads, > blockquotes, images, and inline links */}
              <div className="space-y-6 text-[#3A1208]/90 font-sans text-base sm:text-lg leading-[1.85]">
                {selectedArticle.content.map((block, idx) => {
                  if (block.startsWith('## ')) {
                    return (
                      <h2 key={idx} className="font-serif text-2xl sm:text-3xl text-[#3A1208] font-normal pt-6 pb-2">
                        {block.slice(3)}
                      </h2>
                    );
                  }
                  if (block.startsWith('> ')) {
                    return (
                      <blockquote key={idx} className="border-y border-[#D81B7A]/25 py-4 my-6 italic font-poem text-xl sm:text-2xl text-[#3A1208] whitespace-pre-line leading-relaxed">
                        {block.slice(2)}
                      </blockquote>
                    );
                  }
                  if (block.startsWith('![')) {
                    const imageMatches = block
                      .split('|')
                      .map((segment) => segment.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/))
                      .filter((m): m is RegExpMatchArray => Boolean(m));

                    if (imageMatches.length > 1) {
                      return (
                        <div key={idx} className="my-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {imageMatches.map((m, imgIdx) => (
                            <figure key={imgIdx} className="space-y-2">
                              <img
                                src={m[2]}
                                alt={m[1]}
                                loading="lazy"
                                className="w-full h-auto rounded-2xl border border-[#FFD9E6] object-cover"
                              />
                              {m[1] && (
                                <figcaption className="text-xs text-[#3A1208]/65 italic leading-snug">
                                  {m[1]}
                                </figcaption>
                              )}
                            </figure>
                          ))}
                        </div>
                      );
                    }

                    if (imageMatches.length === 1) {
                      const [, alt, src] = imageMatches[0];
                      return (
                        <figure key={idx} className="my-8 space-y-2.5">
                          <img
                            src={src}
                            alt={alt}
                            loading="lazy"
                            className="w-auto max-w-full max-h-[620px] mx-auto rounded-2xl border border-[#FFD9E6] object-contain"
                          />
                          {alt && (
                            <figcaption className="text-xs text-[#3A1208]/65 italic leading-snug text-center max-w-xl mx-auto">
                              {alt}
                            </figcaption>
                          )}
                        </figure>
                      );
                    }
                  }
                  const parts = block.split(/(\[[^\]]+\]\([^)]+\))/g);
                  return (
                    <p key={idx} className="leading-relaxed">
                      {parts.map((part, partIdx) => {
                        const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
                        if (match) {
                          const [, label, href] = match;
                          if (href.startsWith('/')) {
                            return (
                              <button
                                key={partIdx}
                                type="button"
                                onClick={() => {
                                  navigate(href);
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="text-[#D81B7A] font-semibold underline underline-offset-2 hover:text-[#3A1208] cursor-pointer transition-colors"
                              >
                                {label}
                              </button>
                            );
                          }
                        }
                        return <React.Fragment key={partIdx}>{part}</React.Fragment>;
                      })}
                    </p>
                  );
                })}
              </div>

              {/* Related Poem callout if referenced */}
              {selectedArticle.relatedPoemSlug && onOpenPoemBySlug && (
                <div className="p-6 rounded-2xl bg-white border border-[#FFD9E6] shadow-xs flex items-center justify-between gap-4 mt-8">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#D81B7A]">
                      Related Spoken Word Piece
                    </span>
                    <p className="font-serif text-xl text-[#3A1208]">
                      Listen to or read the accompanying poem
                    </p>
                  </div>
                  <button
                    onClick={() => onOpenPoemBySlug(selectedArticle.relatedPoemSlug!)}
                    className="btn-wanja text-xs py-2 px-4 cursor-pointer inline-flex items-center gap-1 shrink-0"
                  >
                    <span>Open Poem</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="pt-8 border-t border-[#FFD9E6] flex justify-center">
                <button
                  onClick={handleBack}
                  className="btn-wanja-alt cursor-pointer"
                >
                  Return to Journal Directory
                </button>
              </div>

            </div>
          ) : (
            /* ARTICLES DIRECTORY VIEW */
            <div className="space-y-8">
              
              {/* Filter Tabs (shown only when multiple categories exist) */}
              {articleList.some((a) => a.tags.includes('Culture') || a.type === 'review') &&
                articleList.some((a) => !a.tags.includes('Culture') && a.type !== 'review') && (
                <div className="flex gap-3 flex-wrap">
                  {(['All', 'Personal', 'Culture'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveFilter(tab)}
                      className={`px-5 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
                        activeFilter === tab
                          ? 'bg-[#D81B7A] text-white'
                          : 'bg-transparent text-[#3A1208] border-2 border-[#D81B7A] hover:bg-[#D81B7A]/10'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              )}

              {/* Clean Editorial Cards Grid */}
              <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 ${filteredArticles.length === 3 || filteredArticles.length >= 5 ? 'lg:grid-cols-3' : ''}`}>
                {filteredArticles.map((article) => {
                  const isCulture = article.tags.includes('Culture') || article.type === 'review';

                  return (
                    <article 
                      key={article.id}
                      className="bg-white rounded-2xl p-6 sm:p-7 border border-[#FFD9E6] flex flex-col justify-between hover:border-[#D81B7A] transition-colors group"
                    >
                      <div>
                        <div
                          className={`h-0.5 w-10 mb-4 ${isCulture ? 'bg-[#3A1208]' : 'bg-[#D81B7A]'}`}
                          aria-hidden="true"
                        />

                        <p className={`text-[11px] font-semibold uppercase tracking-[0.12em] mb-2 tabular-nums ${
                          isCulture ? 'text-[#3A1208]/75' : 'text-[#D81B7A]'
                        }`}>
                          {isCulture ? 'Culture' : 'Personal'}
                          {article.date ? ` · ${article.date}` : ''}
                          {article.readTime ? ` · ${article.readTime}` : ''}
                        </p>

                        <h3 className="font-serif text-2xl sm:text-[26px] text-[#3A1208] font-normal group-hover:text-[#D81B7A] transition-colors leading-snug mb-3">
                          {article.title}
                        </h3>

                        <p className="text-xs sm:text-sm text-[#3A1208]/80 line-clamp-3 leading-relaxed mb-5">
                          {article.excerpt}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#FFD9E6]">
                        <button
                          onClick={() => handleOpen(article)}
                          className="btn-wanja-alt text-xs py-1.5 px-4 cursor-pointer"
                        >
                          Read essay
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

            </div>
          )}

        </div>
      </section>

    </div>
  );
};
