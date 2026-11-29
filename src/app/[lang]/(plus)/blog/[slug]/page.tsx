import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { toLocale } from '@/components/plus/helpers';
import { Arrow } from '@/components/plus/icons';
import pages from '@/components/plus/pages.module.css';
import ui from '@/components/plus/ui.module.css';
import { getPlusCopy, plusConfig } from '@/content/plus';
import { alternates, localePath } from '@/lib/i18n';

/** One news update, opened from its picture or title on the news page (/blog). */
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

export default async function NewsPostPage({ params }: PageProps<'/[lang]/blog/[slug]'>) {
  const { lang: raw, slug } = await params;
  const lang = toLocale(raw);
  const i = plusConfig.newsSlugs.indexOf(slug);
  if (i < 0) notFound();

  const t = getPlusCopy(lang);
  const b = t.blog;
  const post = b.posts[i];
  const others = b.posts.map((p, j) => ({ p, j })).filter(({ j }) => j !== i);
  const href = (j: number) => localePath(lang, `/blog/${plusConfig.newsSlugs[j]}`);

  return (
    <>
      <section className={`${ui.pageHead} ${pages.articleTop}`}>
        <div className={ui.container}>
          <nav className={ui.breadcrumbs} aria-label={t.common.breadcrumb}>
            <ol>
              <li><Link href={localePath(lang, '/plus')}>{t.common.home}</Link></li>
              <li><Link href={localePath(lang, '/blog')}>{b.eyebrow}</Link></li>
              <li aria-current="page">{post.title}</li>
            </ol>
          </nav>
        </div>
      </section>

      <article className={`${ui.container} ${pages.article}`}>
        <header className={pages.articleHead}>
          <div className={pages.postMeta}><span className={pages.tag}>{post.tag}</span><span>{post.date}</span><span>{b.readTime}</span></div>
          <h1>{post.title}</h1>
          <p>{post.text}</p>
        </header>
        <div className={pages.articleImg}>
          <Image src={plusConfig.newsImages[i]} alt="" fill preload sizes="(max-width: 1180px) 100vw, 1100px" />
        </div>
        <aside className={pages.articleCta}>
          <div>
            <h2>{b.ctaTitle}</h2>
            <p>{b.ctaText}</p>
          </div>
          <div className={pages.ctas}>
            <Link className={`${ui.btn} ${ui.primary}`} href={localePath(lang, '/contactus')}>{b.ctaButton} <Arrow /></Link>
            <Link className={`${ui.btn} ${ui.ghost}`} href={localePath(lang, '/blog')}>{b.allNews}</Link>
          </div>
        </aside>
      </article>

      <section className={pages.articleMore} aria-labelledby="more-title">
        <div className={ui.container}>
          <div className={ui.secHead}>
            <div><h2 id="more-title">{b.more}</h2></div>
            <Link className={ui.linkArrow} href={localePath(lang, '/blog')}>{b.allNews} <Arrow /></Link>
          </div>
          <div className={pages.posts}>
            {others.map(({ p, j }, k) => (
              <article key={p.title} className={pages.post} data-reveal data-reveal-delay={String(k + 1)}>
                <Link className={pages.postImg} href={href(j)} tabIndex={-1} aria-hidden="true">
                  <Image src={plusConfig.newsImages[j]} alt="" fill sizes="(max-width: 980px) 100vw, 400px" />
                </Link>
                <div className={pages.postBody}>
                  <div className={pages.postMeta}><span className={pages.tag}>{p.tag}</span><span>{p.date}</span></div>
                  <h2><Link href={href(j)}>{p.title}</Link></h2>
                  <p>{p.text}</p>
                  <span className={pages.postFoot}>{b.update} · {b.readTime}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
