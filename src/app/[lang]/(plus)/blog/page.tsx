import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { toLocale } from '@/components/plus/helpers';
import { Arrow } from '@/components/plus/icons';
import pages from '@/components/plus/pages.module.css';
import ui from '@/components/plus/ui.module.css';
import { getPlusCopy, plusConfig } from '@/content/plus';
import { alternates, localePath } from '@/lib/i18n';
import { Rich } from '@/components/plus/Rich';

export async function generateMetadata({ params }: PageProps<'/[lang]/blog'>): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const t = getPlusCopy(lang).meta;
  return { title: t.blogTitle, description: t.blogDescription, alternates: alternates('/blog', lang) };
}

const postImages = plusConfig.newsImages;
const postHref = (lang: 'en' | 'ar', i: number) => localePath(lang, `/blog/${plusConfig.newsSlugs[i]}`);

export default async function NewsPage({ params }: PageProps<'/[lang]/blog'>) {
  const lang = toLocale((await params).lang);
  const t = getPlusCopy(lang);
  const b = t.blog;
  const [featured, ...rest] = b.posts;
  return (
    <>
      <section className={ui.pageHead}>
        <div className={ui.container}>
          <nav className={ui.breadcrumbs} aria-label={t.common.breadcrumb}>
            <ol>
              <li><Link href={localePath(lang, '/plus')}>{t.common.home}</Link></li>
              <li aria-current="page">{b.eyebrow}</li>
            </ol>
          </nav>
          <h1><Rich text={b.title} /></h1>
          <p>{b.lead}</p>
        </div>
      </section>
      <div className={`${ui.container} ${pages.body}`}>
        <article className={pages.featured} data-reveal>
          {/* The photo repeats the title link, so it stays out of the tab order */}
          <Link className={pages.featuredImg} href={postHref(lang, 0)} tabIndex={-1} aria-hidden="true">
            <Image src={postImages[0]} alt="" fill sizes="(max-width: 980px) 100vw, 640px" preload />
          </Link>
          <div className={pages.featuredBody}>
            <div className={pages.postMeta}><span className={pages.tag}>{featured.tag}</span><span>{featured.date}</span><span>{b.readTime}</span></div>
            <h2><Link href={postHref(lang, 0)}>{featured.title}</Link></h2>
            <p>{featured.text}</p>
            <Link className={ui.linkArrow} href={postHref(lang, 0)} tabIndex={-1} aria-hidden="true">{b.readMore} <Arrow /></Link>
          </div>
        </article>

        <div className={pages.posts}>
          {rest.map((post, i) => (
            <article key={post.title} className={pages.post} data-reveal data-reveal-delay={String(Math.min(i + 1, 6))}>
              <Link className={pages.postImg} href={postHref(lang, i + 1)} tabIndex={-1} aria-hidden="true">
                <Image src={postImages[i + 1]} alt="" fill sizes="(max-width: 980px) 100vw, 400px" />
              </Link>
              <div className={pages.postBody}>
                <div className={pages.postMeta}><span className={pages.tag}>{post.tag}</span><span>{post.date}</span></div>
                <h2><Link href={postHref(lang, i + 1)}>{post.title}</Link></h2>
                <p>{post.text}</p>
                <span className={pages.postFoot}>{b.update} · {b.readTime}</span>
              </div>
            </article>
          ))}
        </div>

        <section className={pages.quick} aria-labelledby="quick-title" data-reveal>
          <div>
            <h2 id="quick-title"><Rich text={b.quickTitle} /></h2>
            <p>{b.quickText}</p>
          </div>
          <ul className={pages.quickList} data-stagger>
            {b.quick.map((q) => <li key={q.title}><strong>{q.title}</strong><span>{q.text}</span></li>)}
          </ul>
        </section>
      </div>
    </>
  );
}
