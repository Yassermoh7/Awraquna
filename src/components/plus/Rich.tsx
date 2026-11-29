import styles from './rich.module.css';

/**
 * Two-tone headings: in copy, wrap the second half of a title in asterisks
 * ("Explore our *product range*") and it renders in the brand blue italic.
 */
export function Rich({ text }: { text: string }) {
  return <>{text.split('*').map((part, i) => (i % 2 ? <em key={i} className={styles.em}>{part}</em> : part))}</>;
}

/** The same text without the markers, for labels, breadcrumbs and metadata. */
export const plainText = (text: string) => text.replace(/\*/g, '');
