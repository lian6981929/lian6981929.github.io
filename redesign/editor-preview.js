(async () => {
  let data;
  try {
    const response = await fetch('editor-data.json', {cache: 'no-store'});
    if (!response.ok) return;
    data = await response.json();
  } catch { return; }
  if ((location.pathname.endsWith('/') || location.pathname.endsWith('/index.html')) && data.featuredProducts && Array.isArray(data.products)) {
    for (const [page, id] of Object.entries(data.featuredProducts)) {
      const product = data.products.find(p => p.page === page && p.id === id && p.active);
      if (!product || !/^assets\/img\/(medicine|editor)\/[\w.-]+\.(png|jpg|jpeg|webp)$/i.test(product.image || '')) continue;
      const tile = [...document.querySelectorAll('.product-card')].find(a => a.getAttribute('href') === page);
      const image = tile?.querySelector('.product-photo img');
      if (image) { image.src = product.image; image.alt = `${tile.querySelector('h3')?.textContent || '產品'}：${product.name || '代表產品'}`; }
    }
  }
  const validLink = a => /^(?!\/|\\|\.)[\w-]+\.html$/.test(a.url || '');
  const linkFor = a => validLink(a) && !a.image && !a.body ? a.url : 'announcement.html?id=' + encodeURIComponent(a.id);
  showEntryAnnouncements(data);
  const box = document.querySelector('.announcement-inner');
  if (box && Array.isArray(data.announcements)) {
    const items = data.announcements.filter(a => a.active && a.title);
    if (items.length) {
      const first = items[0];
      box.querySelector('.announcement-title').textContent = first.title;
      box.querySelector('.announcement-kicker').textContent = first.category || '公司資訊';
      box.querySelector('.announcement-title').href = linkFor(first);
      box.querySelector('.announcement-detail').href = linkFor(first);
      if (items.length > 1) {
        const label = box.querySelector('.announcement-label');
        const list = document.createElement('div'); list.className = 'announcement-list';
        for (const a of items) {
          const row = document.createElement('div'); row.className = 'announcement-row';
          const copy = document.createElement('div'); copy.className = 'announcement-row-copy';
          const category = document.createElement('span'); category.className = 'announcement-kicker'; category.textContent = a.category || '公司資訊';
          const title = document.createElement('a'); title.className = 'announcement-title'; title.textContent = a.title; title.href = linkFor(a);
          const action = document.createElement('a'); action.className = 'announcement-row-action'; action.textContent = '查看內容'; action.href = linkFor(a);
          copy.append(category, title); row.append(copy, action); list.append(row);
        }
        box.replaceChildren(label, list); box.classList.add('has-multiple');
      }
    } else box.hidden = true;
  }
  if (location.pathname.endsWith('/announcement.html')) {
    const id = new URLSearchParams(location.search).get('id');
    const a = (data.announcements || []).find(x => x.id === id && (x.active || x.popup));
    const title = document.querySelector('#detail-title'), body = document.querySelector('#detail-body');
    const image = document.querySelector('#detail-image');
    const source = document.querySelector('#detail-source');
    if (a) {
      title.textContent = a.title;
      body.textContent = a.body || (validLink(a) ? '' : '此公告尚無內文。');
      if (validLink(a)) { source.href = a.url; source.hidden = false; }
      if (/^assets\/img\/editor\/[\w.-]+\.(png|jpg|jpeg|webp)$/i.test(a.image || '')) {
        image.src = a.image; image.alt = a.title; image.hidden = false;
      }
    }
    else { title.textContent = '找不到此公告'; body.textContent = ''; }
  }
  if (!Array.isArray(data.products)) return;
  const page = location.pathname.split('/').pop();
  const productList = document.querySelector('.vl-content-holder');
  const productNodes = new Map(productList ? [...productList.querySelectorAll('.vl-hero-title-inner > img[src^="assets/img/medicine/"]')]
    .map(img => [img.getAttribute('src'), img.closest('.vl-hero-title-inner')?.parentElement]) : []);
  for (const p of data.products.filter(p => p.page === page)) {
    const validImage = /^assets\/img\/(medicine|editor)\/[\w.-]+\.(png|jpg|jpeg|webp)$/i.test(p.image || '');
    const existing = [...document.querySelectorAll('img[src^="assets/img/medicine/"]')].find(img => img.getAttribute('src') === p.id);
    if (existing) {
      const container = existing.closest('.vl-hero-title-inner') || existing.parentElement;
      const title = container.querySelector('.vl-portfolio-grid-title'), desc = container.querySelector('.vl-portfolio-grid-cat');
      if (!p.active) { container.parentElement.hidden = true; continue; }
      if (title) title.textContent = p.name || '';
      if (desc) { desc.replaceChildren(); String(p.description || '').split('\n').forEach((line, i) => { if (i) desc.append(document.createElement('br')); desc.append(document.createTextNode(line)); }); }
      if (validImage) existing.src = p.image;
    } else if (p.id.startsWith('new-') && p.active && validImage) {
      const list = document.querySelector('.vl-content-holder');
      if (!list) continue;
      const outer = document.createElement('div'); outer.className = 'editor-added-product';
      const inner = document.createElement('div'); inner.className = 'vl-hero-title-inner';
      const img = document.createElement('img'); img.src = p.image; img.alt = p.name || ''; img.loading = 'lazy';
      const content = document.createElement('div'); content.className = 'vl-portfolio-grid-content';
      const name = document.createElement('h5'); name.className = 'vl-portfolio-grid-title'; name.textContent = p.name || '';
      const desc = document.createElement('p'); desc.className = 'vl-portfolio-grid-cat'; desc.textContent = p.description || '';
      content.append(name, desc); inner.append(img, content); outer.append(inner); list.append(outer);
      productNodes.set(p.id, outer);
    }
  }
  const order = data.productOrder?.[page];
  if (productList && Array.isArray(order) && order.length) {
    const ids = [...new Set([...order, ...productNodes.keys()])];
    for (const id of ids) {
      const node = productNodes.get(id);
      if (!node) continue;
      const separator = node.nextElementSibling?.tagName === 'HR' ? node.nextElementSibling : null;
      productList.append(node);
      if (separator) productList.append(separator);
    }
  }
})();

async function showEntryAnnouncements(data) {
  // Home entry only: internal pages remain available without repeated dialogs.
  if (location.hash || (!location.pathname.endsWith('/') && !location.pathname.endsWith('/index.html'))) return;
  const items = (data.announcements || []).filter(a => a.popup && String(a.title || '').trim());
  if (!items.length) return;
  if (document.readyState === 'loading') {
    await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, {once:true}));
  }
  if (['loading','playing'].includes(document.documentElement.dataset.lianIntroState)) {
    await new Promise(resolve => document.addEventListener('lian:intro-complete', resolve, {once:true}));
  }
  if (location.hash) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'entry-announcement';
  dialog.setAttribute('aria-labelledby','entry-announcement-title');
  const header = document.createElement('header'); header.className = 'entry-announcement-header';
  const category = document.createElement('p'); category.className = 'entry-announcement-category';
  const close = document.createElement('button'); close.type = 'button'; close.className = 'entry-announcement-close';
  close.textContent = '關閉 ×'; close.setAttribute('aria-label','關閉公告'); close.autofocus = true;
  header.append(category,close);
  const content = document.createElement('div'); content.className = 'entry-announcement-content';
  const title = document.createElement('h2'); title.id = 'entry-announcement-title';
  const image = document.createElement('img'); image.className = 'entry-announcement-image';
  const body = document.createElement('p'); body.className = 'entry-announcement-body';
  const source = document.createElement('a'); source.className = 'entry-announcement-source'; source.textContent = '查看詳細資訊 →';
  content.append(title,image,body,source);
  const footer = document.createElement('footer'); footer.className = 'entry-announcement-footer';
  const previous = document.createElement('button'); previous.type = 'button'; previous.textContent = '← 上一則';
  const count = document.createElement('span'); count.setAttribute('aria-live','polite');
  const next = document.createElement('button'); next.type = 'button'; next.textContent = '下一則 →';
  footer.append(previous,count,next); footer.hidden = items.length < 2;
  dialog.append(header,content,footer);
  let index = 0;
  function render() {
    const a = items[index];
    category.textContent = a.category || '公司公告'; title.textContent = a.title;
    body.textContent = a.body || ''; body.hidden = !a.body;
    const validImage = /^assets\/img\/editor\/[\w.-]+\.(png|jpg|jpeg|webp)$/i.test(a.image || '');
    image.hidden = !validImage;
    if (validImage) {image.src = a.image; image.alt = a.title;} else image.removeAttribute('src');
    const validSource = /^(?!\/|\\|\.)[\w-]+\.html$/.test(a.url || '');
    source.hidden = !validSource;
    if (validSource) source.href = a.url; else source.removeAttribute('href');
    count.textContent = `${index+1} / ${items.length}`;
    previous.disabled = index === 0; next.disabled = index === items.length-1;
    content.scrollTop = 0;
  }
  previous.onclick = () => {index--; render();};
  next.onclick = () => {index++; render();};
  close.onclick = () => dialog.close();
  dialog.addEventListener('close',()=>{document.body.classList.remove('entry-announcement-open');dialog.remove();});
  dialog.addEventListener('click',event=>{
    if(event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if(event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  render(); document.body.append(dialog); document.body.classList.add('entry-announcement-open'); dialog.showModal();
}
