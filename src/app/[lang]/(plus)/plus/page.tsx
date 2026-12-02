import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { categoryHref, industryHref, toLocale, widthOf } from '@/components/plus/helpers';
import { Arrow, Box, Calendar, Leaf, Pin, Printer, Search, Seal, Shield, Truck } from '@/components/plus/icons';
import biz from '@/components/plus/business.module.css';
import home from '@/components/plus/home.module.css';
import range from '@/components/plus/range.module.css';
import ui from '@/components/plus/ui.module.css';
import { getPlusCopy, plusConfig } from '@/content/plus';
import { commerce } from '@/lib/commerce';
import { alternates, localePath } from '@/lib/i18n';
import { legalPath } from '@/lib/links';
import { site, whatsappLink } from '@/lib/site';
import { Rich } from '@/components/plus/Rich';

/** Refresh catalogue data from Odoo every 5 minutes (new products appear without a rebuild). */
export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<'/[lang]/plus'>): Promise<Metadata> {
  const lang = toLocale((await params).lang);
  const t = getPlusCopy(lang).meta;
  return {
    title: t.homeTitle,
    description: t.homeDescription,
    alternates: alternates('/plus', lang),
    openGraph: { title: t.homeTitle, description: t.homeDescription, images: ['/images/plus/hero-rolls.jpg'] },
  };
}

// Hero still life, split into an empty backdrop plus each product cut out of the 2400×1357 photo (x/y/w/h are
// their boxes in it), so every roll can float on its own. Back to front: the ribbon covers the paper roll's tail.
// Arabic has its own mirrored shot with the logos re-set, hence a second set of boxes.
const HERO = { w: 2400, h: 1357 };
const heroLayers = {
  ltr: [
    { key: 'paper', x: 1051, y: 229, w: 542, h: 592 },
    { key: 'label', x: 1670, y: 277, w: 389, h: 406 },
    { key: 'ribbon', x: 1205, y: 645, w: 470, h: 368 },
    { key: 'blue', x: 1699, y: 722, w: 282, h: 304 },
  ],
  rtl: [
    { key: 'paper', x: 693, y: 220, w: 549, h: 601 },
    { key: 'label', x: 262, y: 275, w: 393, h: 407 },
    { key: 'ribbon', x: 618, y: 647, w: 488, h: 370 },
    { key: 'blue', x: 309, y: 720, w: 294, h: 309 },
  ],
};
const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;

// The Awraquna Plus shop on a tablet beside rolls and a ribbon, an Awraquna order sent on WhatsApp (chat set onto the client's
// phone shot by scripts/compose-step-whatsapp.py), and the Awraquna Plus van (same photo as About)
const stepImages = ['/images/plus/steps/choose-products.jpg', '/images/plus/steps/send-order-chat.jpg', '/images/plus/about/awraquna-van.jpg'];

export default async function PlusHome({ params }: PageProps<'/[lang]/plus'>) {
  const lang = toLocale((await params).lang);
  const t = getPlusCopy(lang);
  const h = t.home;
  const [categories, industries, products] = await Promise.all([
    commerce.listCategories(), commerce.listIndustries(), commerce.listProducts(),
  ]);
  const name = (c: { name: string; nameAr: string }) => (lang === 'ar' ? c.nameAr : c.name);
  const top = categories.filter((c) => !c.parent);
  const widths = [...new Set(products.map(widthOf).filter((w): w is string => !!w))].sort((a, b) => Number(a) - Number(b));

  // "Explore our product range": the main product families, each with its own product shot.
  // Parking tickets have no catalogue category yet, so that card asks for a quote instead.
  const rangeCards = [
    { key: 'paper', href: categoryHref(lang, 'thermal-paper-rolls-13') },
    { key: 'labels', href: categoryHref(lang, 'thermal-label-rolls-8') },
    { key: 'ribbons', href: categoryHref(lang, 'thermal-ribbon-12') },
    { key: 'labelers', href: categoryHref(lang, 'labelers-23') },
    { key: 'gloves', href: categoryHref(lang, 'one-use-gloves-11') },
    { key: 'badges', href: categoryHref(lang, 'event-badge-14') },
    { key: 'tickets', href: `${localePath(lang, '/contactus')}?type=bulk` },
  ] as const;

  const heroDir = lang === 'ar' ? 'rtl' : 'ltr';
  const arrow = <Arrow />;
  const bulkHref = `${localePath(lang, '/contactus')}?type=bulk`;
  const trustIcons = [Calendar, Truck, Leaf, Shield];
  const whyIcons = [Box, Printer, Leaf, Pin];

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className={home.hero} aria-labelledby="hero-title">
        {/* Background photo drifts slower than the page (parallax), and each product floats on its own inside it.
            Arabic gets its own shot with the products on the left, so the copy has room on the right and the
            printed logos still read the right way round. */}
        <div className={home.heroMedia}>
          <div className={home.heroLayer} data-parallax="0.28">
            <div className={home.heroStage} role="img" aria-label={h.heroAlt}>
              <Image className={home.heroImage} src={`/images/plus/hero/plate-${heroDir}.jpg`} alt="" fill preload sizes="(max-width: 760px) 140vw, 100vw" />
              {heroLayers[heroDir].map(({ key, x, y, w, h: ht }) => (
                <span key={key} className={home.heroFloat} data-float={key} style={{ left: pct(x, HERO.w), top: pct(y, HERO.h), width: pct(w, HERO.w), height: pct(ht, HERO.h) }}>
                  <Image src={`/images/plus/hero/${key}-${heroDir}.webp`} alt="" fill loading="eager"
                    sizes={`(max-width: 760px) ${Math.ceil((w / HERO.w) * 140)}vw, ${Math.ceil((w / HERO.w) * 100)}vw`} />
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className={`${ui.container} ${home.heroInner}`}>
          <div className={home.heroCopy}>
            <h1 id="hero-title">{h.titleA}<em>{h.titleEm}</em>{h.titleB}</h1>
            <p className={home.lead}>{h.lead}</p>
            <div className={home.ctas}>
              <Link className={`${ui.btn} ${ui.primary}`} href={localePath(lang, '/shop')}>{h.shopProducts} {arrow}</Link>
              <Link className={`${ui.btn} ${ui.ghost}`} href={bulkHref}>{h.bulkQuote}</Link>
            </div>
          </div>

          <form className={home.finder} action={localePath(lang, '/shop')} aria-labelledby="finder-title">
            <h2 id="finder-title" className={home.finderTitle}><Search />{h.finder.title}</h2>
            <div className={home.finderField}>
              <label htmlFor="f-category">{h.finder.product}</label>
              <select id="f-category" name="category">
                {top.map((c) => <option key={c.slug} value={c.slug}>{name(c)}</option>)}
              </select>
            </div>
            <div className={home.finderField}>
              <label htmlFor="f-width">{h.finder.width}</label>
              <select id="f-width" name="width" defaultValue="">
                <option value="">{h.finder.anyWidth}</option>
                {widths.map((w) => <option key={w} value={w}>{t.shop.widthValue(w)}</option>)}
              </select>
            </div>
            <div className={home.finderField}>
              <label htmlFor="f-industry">{h.finder.industry}</label>
              <select id="f-industry" name="industry" defaultValue="">
                <option value="">{h.finder.anyIndustry}</option>
                {industries.map((c) => <option key={c.slug} value={c.slug}>{name(c)}</option>)}
              </select>
            </div>
            <button className={`${ui.btn} ${ui.blue}`} type="submit">{h.finder.submit} {arrow}</button>
          </form>
        </div>
      </section>

      {/* ---------- Trust strip ---------- */}
      <section className={home.trustStrip} aria-label={h.trustLabel}>
        <ul className={ui.container}>
          {h.trust.map((item, i) => {
            const Icon = trustIcons[i];
            return <li key={item.title}><Icon /><div><strong>{item.title}</strong><span>{item.text}</span></div></li>;
          })}
        </ul>
      </section>

      {/* ---------- Product range ---------- */}
      <section className={range.range} aria-labelledby="cats-title">
        <div className={ui.container}>
          <div className={range.head} data-reveal>
            <div>
              <p className={range.eyebrow}>{h.categories.eyebrow}</p>
              <h2 id="cats-title">{h.categories.titleA}<em>{h.categories.titleEm}</em></h2>
              <p className={range.lead}>{h.categories.text}</p>
            </div>
            <Link className={range.viewAll} href={localePath(lang, '/shop')}>{h.categories.viewAll} {arrow}</Link>
          </div>
          <ul className={range.grid} data-stagger>
            {rangeCards.map(({ key, href }) => {
              const c = h.categories.cards[key];
              return (
                <li key={key} className={range.card} data-card={key}>
                  <Link href={href} className={range.link}>
                    <div className={range.copy}>
                      <h3>{c.title}</h3>
                      <p className={range.text}>{c.text}</p>
                    </div>
                    <span className={range.go} aria-hidden="true">{arrow}</span>
                    <span className={range.art} aria-hidden="true">
                      <Image src={`/images/plus/categories/${key}.webp`} alt="" fill sizes="(max-width: 600px) 60vw, 280px" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ---------- Shop by business area: one photo card per industry, opening the filtered product list ---------- */}
      <section className={biz.section} aria-labelledby="biz-title">
        <div className={ui.container}>
          {/* Same heading and card shell as "Explore our product range" above; the industry photo takes the
              place of the product shot and fades into the card */}
          <div className={range.head} data-reveal>
            <div>
              <p className={range.eyebrow}>{h.business.eyebrow}</p>
              <h2 id="biz-title">{h.business.titleA}<em>{h.business.titleEm}</em></h2>
              <p className={range.lead}>{h.business.text}</p>
            </div>
          </div>
          <ul className={biz.grid} data-stagger>
            {industries.map((ind) => {
              const c = h.business.cards[ind.slug];
              const img = plusConfig.industryImages[ind.slug];
              return (
                <li key={ind.slug} className={biz.card}>
                  <Link href={industryHref(lang, ind.slug)} className={`${range.link} ${biz.link}`}>
                    <div className={`${range.copy} ${biz.copy}`}>
                      <h3>{c?.title ?? name(ind)}</h3>
                      {c?.text && <p className={range.text}>{c.text}</p>}
                    </div>
                    <span className={range.go} aria-hidden="true">{arrow}</span>
                    <span className={biz.photo} aria-hidden="true">
                      {img && <Image src={img} alt="" fill sizes="(max-width: 600px) 80vw, (max-width: 1100px) 40vw, 240px" />}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ---------- How ordering works ---------- */}
      <section className={`${ui.sectionAlt} ${home.orderSection}`} aria-labelledby="order-title">
        <div className={ui.container}>
          <div className={`${ui.secHead} ${home.centerHead}`} data-reveal>
            <div>
              <h2 id="order-title"><Rich text={h.order.title} /></h2>
              <p>{h.order.text}</p>
            </div>
          </div>
          <ol className={home.steps} role="list">
            {h.order.steps.map((s, i) => (
              <li key={s.title} className={home.step} data-reveal data-reveal-delay={String(Math.min(i + 1, 6))}>
                <div className={home.stepArt}>
                  <Image src={stepImages[i]} alt="" fill sizes="300px" />
                </div>
                <div className={home.stepRail} aria-hidden="true"><span className={home.num}>{i + 1}</span></div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>

          <div className={home.bulk} data-reveal>
            <div className={home.bulkPhoto} data-reveal="zoom">
              <Image src="/images/plus/industry-logistics.jpg" alt="" fill sizes="(max-width: 980px) 100vw, 420px" />
            </div>
            <div className={home.bulkBody}>
              <div className={home.bulkText}>
                <h3>{h.order.bulkTitle}</h3>
                <p>{h.order.bulkText}</p>
              </div>
              <div className={home.bulkBtns}>
                <Link className={`${ui.btn} ${ui.primary} ${ui.sm}`} href={bulkHref}>{h.order.bulkCta} {arrow}</Link>
                <a className={`${ui.btn} ${ui.ghost} ${ui.sm}`} href={whatsappLink(site.plus.whatsapp)} target="_blank" rel="noopener">{h.order.bulkWhatsapp}</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Why Awraquna ---------- */}
      <section className={ui.section} aria-labelledby="why-title">
        <div className={`${ui.container} ${home.whyGrid}`}>
          <div className={home.whyIntro} data-reveal>
            <h2 id="why-title"><Rich text={h.why.title} /></h2>
            <p>{h.why.text}</p>
            <Link className={ui.linkArrow} href={localePath(lang, '/about-us')}>{t.common.learnMore} {arrow}</Link>
          </div>
          <div className={home.why}>
            {h.why.items.map((item, i) => {
              const Icon = whyIcons[i];
              return (
                <div key={item.title} className={home.whyCard} data-reveal data-reveal-delay={String(Math.min(i + 1, 6))}>
                  <div className={home.whyIco}><Icon /></div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- Clients: two rows of logos drifting in opposite directions ---------- */}
      <section className={home.clients} aria-labelledby="clients-title">
        <div className={ui.container}>
          <h2 id="clients-title" data-reveal>{h.clients.title}</h2>
        </div>
        <div className={home.marquee} data-reveal="fade">
          {/* One continuous line of every client. The set is drawn twice and slides by exactly one set's width,
              so the loop has no seam; the copy is hidden from assistive tech. Logos load up front so none pops
              in late as the copy comes round. */}
          <div className={home.marqueeRow}>
            {[0, 1].map((copy) => (
              <ul key={copy} className={home.logoTrack} aria-hidden={copy === 1 || undefined}>
                {plusConfig.clients.flat().map((c) => {
                  const ar = c.w / c.h;
                  // wide logos get less height, tall ones are capped so every logo sits level on the line
                  const height = Math.round(Math.min(46, Math.max(26, 50 / ar ** 0.45)));
                  return (
                    <li key={c.file} className={home.logoTile}>
                      <Image src={`/images/clients/${c.file}.png`} alt={copy === 0 ? c.name : ''} width={Math.round(height * ar)} height={height} loading="eager" sizes={`${Math.round(height * ar * 2)}px`} />
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Sister company: a quiet hint of the legal brand ---------- */}
      <section className={home.sisterWrap} aria-labelledby="sister-title">
        <div className={ui.container}>
          <Link className={home.sister} href={legalPath(lang)} data-reveal>
            <span className={home.seal} aria-hidden="true"><Seal /></span>
            <span className={home.sisterText}>
              <span className={home.sisterTitle} id="sister-title">{h.sister.title}</span>
              <span className={home.sisterLead}>{h.sister.text}</span>
            </span>
            <span className={home.sisterCta}>{h.sister.cta} {arrow}</span>
          </Link>
        </div>
      </section>
    </>
  );
}
