import { revalidatePath } from 'next/cache';

/**
 * Revalidates all public SSR pages, crawler feeds, and admin views immediately
 * whenever inventory changes so crawlers and shoppers see live updates.
 */
export function revalidateInventoryPaths(slugs: string[] = []): void {
  revalidatePath('/');
  revalidatePath('/inventory');
  revalidatePath('/sitemap.xml');
  revalidatePath('/llms.txt');
  revalidatePath('/api/inventory.json');
  revalidatePath('/admin');

  for (const slug of slugs) {
    if (slug) {
      revalidatePath(`/inventory/${slug}`);
    }
  }
}
