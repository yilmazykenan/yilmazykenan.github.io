(() => {
  const papers = [...document.querySelectorAll('.papers article')];
  const query = document.getElementById('query');
  const topic = document.getElementById('topic');
  const empty = document.getElementById('empty');
  const normalize = value => value.toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i')
    .replace(/β/g, 'beta').replace(/α/g, 'alpha').replace(/sation/g, 'zation');

  const keywords = papers.map(paper => normalize(paper.textContent + ' ' + paper.dataset.topic));
  function filterPapers() {
    const terms = normalize(query.value.trim()).split(/\s+/);
    let count = 0;
    papers.forEach((paper, i) => {
      const match = terms.every(term => keywords[i].includes(term));
      paper.hidden = !match || !paper.dataset.topic.includes(topic.value);
      if (!paper.hidden) count++;
    });
    topic.classList.toggle('has-filter', Boolean(topic.value));
    empty.hidden = count !== 0;
    document.getElementById('results').textContent = count + (count === 1 ? ' publication' : ' publications');
  }
  function selectTopic(value) {
    topic.value = value;
    query.value = '';
    filterPapers();
  }
  document.getElementById('filters').hidden = false;
  query.addEventListener('input', filterPapers);
  topic.addEventListener('change', filterPapers);
  empty.querySelector('button').addEventListener('click', () => {
    selectTopic('');
    query.focus();
  });
  document.querySelectorAll('[data-filter]').forEach(link => {
    link.addEventListener('click', () => selectTopic(link.dataset.filter));
  });
  document.querySelectorAll('nav a[href="#publications"], .actions a[href="#publications"]').forEach(link => {
    link.addEventListener('click', () => selectTopic(''));
  });
  window.addEventListener('pageshow', filterPapers);

  const dialog = document.querySelector('dialog');
  const code = dialog.querySelector('pre');
  const copyButton = document.getElementById('copy-bib');
  const status = copyButton.querySelector('span');
  if (typeof dialog.showModal !== 'function') return;
  for (const paper of papers) {
    const title = paper.querySelector('h3').textContent;
    paper.querySelector('.links a').setAttribute('aria-label', 'PDF of ' + title);
    const cite = document.createElement('button');
    cite.type = 'button';
    cite.innerHTML = '<svg aria-hidden="true"><use href="#quote"/></svg>Cite';
    cite.setAttribute('aria-label', 'Cite ' + title);
    cite.addEventListener('click', () => {
      code.textContent = paper.querySelector('template').content.textContent;
      status.textContent = 'Copy BibTeX';
      dialog.showModal();
    });
    paper.querySelector('.links').append(cite);
  }
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = 'Copied';
    } catch {
      code.focus();
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Text selected. Copy manually.';
    }
  });
})();
