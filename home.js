const byId = id => document.getElementById(id);
const query = byId('q');
const topic = byId('topic');
const papers = Array.from(document.querySelectorAll('article'));
const fold = text => text.toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/sation/g, 'zation')
  .replace(/β/g, 'beta').replace(/α/g, 'alpha').replace(/₀/g, '0');
const keywords = papers.map(p => fold(p.textContent + ' ' + p.dataset.topic));
function filterPapers() {
  const terms = fold(query.value.trim()).split(/\s+/);
  let count = 0;
  papers.forEach((p, index) => {
    p.hidden = !p.dataset.topic.includes(topic.value) || !terms.every(t => keywords[index].includes(t));
    if (!p.hidden) count++;
  });
  byId('count').textContent = '(' + count + ')';
  byId('none').hidden = count !== 0;
}
function resetFilters() {
  query.value = topic.value = '';
  filterPapers();
}
document.querySelector('.search').hidden = false;
query.addEventListener('input', filterPapers);
topic.addEventListener('change', filterPapers);
window.addEventListener('pageshow', filterPapers);
byId('reset').onclick = () => { resetFilters(); query.focus(); };
document.querySelector('nav a[href="#publications"]').onclick = resetFilters;
filterPapers();

const dialog = document.querySelector('dialog');
const pre = dialog.querySelector('pre');
const copy = byId('copy');
if (dialog.showModal) {
  for (const paper of papers) {
    const cite = document.createElement('button');
    cite.textContent = 'Cite';
    cite.setAttribute('aria-label', 'Cite ' + paper.querySelector('h3').textContent);
    cite.onclick = () => {
      pre.textContent = paper.querySelector('template').content.textContent;
      copy.textContent = 'Copy BibTeX';
      dialog.showModal();
    };
    paper.querySelector('.links').append(cite);
  }
}
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(pre.textContent);
    copy.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(pre);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copy.textContent = 'Selected for manual copying';
  }
};
