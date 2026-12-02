import type { Metadata } from 'next';
import Link from 'next/link';
import NewsPicture from '@/components/plus/NewsPicture';
import { notFound } from 'next/navigation';
import { toLocale } from '@/components/plus/helpers';
import { Arrow, Check } from '@/components/plus/icons';
import article from '@/components/plus/article.module.css';
import pages from '@/components/plus/pages.module.css';
import ui from '@/components/plus/ui.module.css';
import { getPlusCopy, plusConfig } from '@/content/plus';
import { alternates, localePath } from '@/lib/i18n';
import { site } from '@/lib/site';
import { Rich } from '@/components/plus/Rich';

/**
 * One news article, opened from its card on the news page (/blog). Cover photo with the title on it
 * and a meta line, then the article in the site's own style: a summary callout, the body, three
 * highlight tiles, common questions, next steps and a closing call to action; share links alongside,
 * then the other updates.
 */
export function generateStaticParams() {
  return plusConfig.newsSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/[lang]/blog/[slug]'>): Promise<Metadata> {
  const { lang: raw, slug } = await params;
  const lang = toLocale(raw);
  const i = plusConfig.newsSlugs.indexOf(slug);
  if (i < 0) return {};
  const post = getPlusCopy(lang).blog.posts[i];
  return {
    title: post.title,
    description: post.text,
    alternates: alternates(`/blog/${slug}`, lang),
    openGraph: { title: post.title, description: post.text, type: 'article', images: [plusConfig.newsImages[i]] },
  };
}

export default async function NewsArticlePage({ params }: PageProps<'/[lang]/blog/[slug]'>) {
  const { lang: raw, slug } = await params;
  const lang = toLocale(raw);
  const i = plusConfig.newsSlugs.indexOf(slug);
  if (i < 0) notFound();

  const t = getPlusCopy(lang);
  const b = t.blog;
  const post = b.posts[i];
  const href = (j: number) => localePath(lang, `/blog/${plusConfig.newsSlugs[j]}`);
  const others = b.posts.map((p, j) => ({ p, j })).filter(({ j }) => j !== i);
  const url = encodeURIComponent(`${site.url}${href(i)}`);
  const title = encodeURIComponent(post.title);

  return (
    <article>
      {/* ---------- Cover: photo with the title on it ---------- */}
      <header className={article.cover}>
        <NewsPicture className={article.coverImg} src={plusConfig.newsImages[i]} swapSrc={plusConfig.newsImagesWide[i]} media="(min-width: 701px)" preload sizes="100vw" />
        <div className={`${ui.container} ${article.coverInner}`}>
          <nav className={article.crumbs} aria-label={t.common.breadcrumb}>
            <ol>
              <li><Link href={localePath(lang, '/plus')}>{t.common.home}</Link></li>
              <li><Link href={localePath(lang, '/blog')}>{b.eyebrow}</Link></li>
            </ol>
          </nav>
          <span className={article.tag}>{b.update} · {post.tag}</span>
          <h1>{post.title}</h1>
          <p className={article.subtitle}>{post.text}</p>
          <p className={article.meta}>
            <span>{b.by}</span><span aria-hidden="true">·</span><span>{post.date}</span><span aria-hidden="true">·</span><span>{post.read}</span>
            <span aria-hidden="true">·</span><span>{post.focus}</span>
          </p>
        </div>
      </header>

      {/* ---------- Body ---------- */}
      <div className={`${ui.container} ${article.layout}`}>
        <div className={article.body}>
          <aside className={article.summary}>
            <span className={article.summaryIco} aria-hidden="true"><Check /></span>
            <div>
              <strong>{post.summary.title}</strong>
              <p>{post.summary.text}</p>
            </div>
          </aside>

          {post.body.map((section, k) => (
            <section key={k}>
              {section.h && <h2>{section.h}</h2>}
              {section.p?.map((para) => <p key={para}>{para}</p>)}
              {section.list && <ul>{section.list.map((li) => <li key={li}>{li}</li>)}</ul>}
              {section.points && <ul>{section.points.map((pt) => <li key={pt.b}><b>{pt.b}:</b> {pt.t}</li>)}</ul>}
            </section>
          ))}

          <ul className={article.facts} role="list">
            {post.facts.map((f) => (
              <li key={f.v}>
                <span className={article.factKey}>{f.k}</span>
                <strong>{f.v}</strong>
                <span>{f.d}</span>
              </li>
            ))}
          </ul>

          {post.faq.length > 0 && (
            <section>
              <h2>{b.faqTitle}</h2>
              <div className={article.faq}>
                {post.faq.map((f) => (
                  <details key={f.q}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2>{b.nextTitle}</h2>
            <p>{post.next}</p>
          </section>

          <aside className={article.cta}>
            <div>
              <h2>{post.cta}</h2>
              <p>{b.ctaText}</p>
            </div>
            <div className={article.ctaBtns}>
              <Link className={`${ui.btn} ${ui.primary}`} href={localePath(lang, '/contactus')}>{b.ctaButton} <Arrow /></Link>
              <Link className={`${ui.btn} ${ui.ghost}`} href={localePath(lang, '/shop')}>{b.ctaShop}</Link>
            </div>
          </aside>
        </div>

        <aside className={article.side} aria-label={b.share}>
          <p className={article.sideTitle}>{b.share}</p>
          <ul className={article.share}>
            <li><a href={`https://wa.me/?text=${title}%20${url}`} target="_blank" rel="noopener" aria-label="WhatsApp">WhatsApp</a></li>
            <li><a href={`https://www.linkedin.com/sharing/share-offsite/?url=${url}`} target="_blank" rel="noopener" aria-label="LinkedIn">LinkedIn</a></li>
            <li><a href={`https://x.com/intent/post?url=${url}&text=${title}`} target="_blank" rel="noopener" aria-label="X">X</a></li>
            <li><a href={`mailto:?subject=${title}&body=${url}`}>Email</a></li>
          </ul>
          <Link className={ui.linkArrow} href={localePath(lang, '/blog')}>{b.allNews} <Arrow /></Link>
        </aside>
      </div>

      {/* ---------- Read next ---------- */}
      <section className={article.next} aria-labelledby="next-title">
        <div className={ui.container}>
          <div className={ui.secHead}>
            <div><h2 id="next-title"><Rich text={b.readNext} /></h2></div>
            <Link className={ui.linkArrow} href={localePath(lang, '/blog')}>{b.allNews} <Arrow /></Link>
          </div>
          <div className={pages.posts}>
            {others.map(({ p, j }, k) => (
              <article key={p.title} className={pages.post} data-reveal data-reveal-delay={String(k + 1)}>
                <div className={pages.postImg} data-wide={plusConfig.newsImagesWide[j] ? '' : undefined}>
                  <NewsPicture src={plusConfig.newsImages[j]} swapSrc={plusConfig.newsImagesWide[j]} media="(max-width: 600px)" sizes="(max-width: 980px) 100vw, 400px" />
                </div>
                <div className={pages.postBody}>
                  <div className={pages.postMeta}><span className={pages.tag}>{p.tag}</span><span>{p.date}</span></div>
                  <h2><Link className={pages.cardLink} href={href(j)}>{p.title}</Link></h2>
                  <p>{p.text}</p>
                  <span className={pages.postFoot}>{b.update} · {p.read}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}
