export async function collectMediaSignedUrls(admin: any, order: any) {
  const items = Array.isArray(order?.ordered_products) ? order.ordered_products : [];
  const gPaths = new Set<string>();
  const cPaths = new Set<string>();

  if (order?.greeting_letter_path) gPaths.add(String(order.greeting_letter_path));
  if (order?.box_cover_path) cPaths.add(String(order.box_cover_path));
  for (const it of items) {
    if (it?.greeting_letter_path) gPaths.add(String(it.greeting_letter_path));
    if (it?.box_cover_path) cPaths.add(String(it.box_cover_path));
  }

  const links: string[] = [];
  const photos: Array<{ label: string; url: string }> = [];
  let firstGUrl: string | null = null;
  let firstCUrl: string | null = null;
  const isImage = (p: string) => /\.(jpe?g|png|webp)(\?|$)/i.test(p);

  for (const path of gPaths) {
    const { data } = await admin.storage.from('greeting-letters').createSignedUrl(path, 604800);
    if (data?.signedUrl) {
      if (!firstGUrl) firstGUrl = data.signedUrl;
      links.push('📎 <a href="' + data.signedUrl + '">Download Greeting Letter</a>');
      if (isImage(path)) photos.push({ label: 'Greeting Letter', url: data.signedUrl });
    }
  }

  for (const path of cPaths) {
    const { data } = await admin.storage.from('box-covers').createSignedUrl(path, 604800);
    if (data?.signedUrl) {
      if (!firstCUrl) firstCUrl = data.signedUrl;
      links.push('🎁 <a href="' + data.signedUrl + '">Download Box Cover</a>');
      if (isImage(path)) photos.push({ label: 'Custom Box Cover', url: data.signedUrl });
    }
  }

  if (firstGUrl || firstCUrl) {
    const patch: Record<string, string> = {};
    if (firstGUrl) patch.greeting_letter_url = firstGUrl;
    if (firstCUrl) patch.box_cover_url = firstCUrl;
    await admin.from('customer_orders').update(patch).eq('id', order.id);
  }

  return { linksHtml: links.join('\n'), photos };
}
