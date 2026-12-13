import { repositories, releaseLimit, requestTimeoutMs } from './config.js';

function formatDate(value) {
  if (!value) return 'Data não informada';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Data não informada';
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
}

function summarize(markdown = '') {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}(#{1,6}|[-*+] |\d+\. )/gm, '')
    .replace(/[>*_~]/g, '')
    .replace(/\r/g, '')
    .replace(/\n{2,}/g, '\n')
    .trim()
    .slice(0, 260);
}

function renderState(container, message, isError = false) {
  const state = document.createElement('p');
  state.className = `release-state${isError ? ' error' : ''}`;
  state.textContent = message;
  container.replaceChildren(state);
}

function renderReleases(container, releases, repo) {
  const published = releases
    .filter((release) => release && release.draft === false && release.published_at)
    .slice(0, releaseLimit);

  if (published.length === 0) {
    renderState(container, 'Nenhuma release publicada encontrada.');
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const release of published) {
    const article = document.createElement('article');
    article.className = 'release-item';

    const top = document.createElement('div');
    top.className = 'release-item-top';
    const version = document.createElement('span');
    version.className = 'release-version';
    version.textContent = release.name || release.tag_name || 'Release';
    if (release.prerelease) {
      const marker = document.createElement('span');
      marker.className = 'tag';
      marker.textContent = 'Pré-release';
      top.append(version, marker);
    } else {
      top.append(version);
    }
    const date = document.createElement('time');
    date.className = 'release-date';
    date.dateTime = release.published_at;
    date.textContent = formatDate(release.published_at);
    top.append(date);

    article.append(top);
    const description = summarize(release.body || '');
    if (description) {
      const paragraph = document.createElement('p');
      paragraph.className = 'release-description';
      paragraph.textContent = description;
      article.append(paragraph);
    }

    const link = document.createElement('a');
    link.className = 'release-more';
    link.href = release.html_url || repo.releasesPage;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Ver release completa ↗';
    article.append(link);
    fragment.append(article);
  }
  container.replaceChildren(fragment);
}

async function loadRepositoryReleases(key, repo) {
  const container = document.querySelector(`[data-releases="${key}"]`);
  if (!container) return;

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), requestTimeoutMs);
  try {
    const response = await fetch(repo.releasesUrl, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    });

    if (response.status === 403 || response.status === 429) {
      throw new Error('Limite de consultas da API atingido. Consulte as releases no GitHub.');
    }
    if (!response.ok) throw new Error(`Não foi possível consultar as releases (HTTP ${response.status}).`);

    const releases = await response.json();
    if (!Array.isArray(releases)) throw new Error('Resposta inesperada da API do GitHub.');
    renderReleases(container, releases, repo);
  } catch (error) {
    const message = error.name === 'AbortError'
      ? 'A consulta demorou demais. Consulte as releases no GitHub.'
      : (error.message || 'Falha ao carregar releases.');
    renderState(container, message, true);
  } finally {
    window.clearTimeout(timeout);
  }
}

export function loadReleases() {
  return Promise.allSettled(
    Object.entries(repositories).map(([key, repo]) => loadRepositoryReleases(key, repo)),
  );
}
