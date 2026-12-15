(() => {
  "use strict";

  const byId = id => document.getElementById(id);
  const profile = window.portfolioProfile || {};
  const { assetPath, createPlayer } = window.portfolioMedia;
  const text = value => typeof value === "string" ? value.trim() : "";
  const records = value => Array.isArray(value) ? value : [];
  const strings = value => records(value).map(text).filter(Boolean);
  const displayOrder = project => Number.isFinite(project.order) ? project.order : Infinity;
  const projects = records(window.portfolioProjects)
    .filter(project => project?.published === true && text(project.id) && text(project.title))
    .sort((first, second) => displayOrder(first) - displayOrder(second));
  const views = new Map(projects.map(project => [project.id, project]));
  const search = byId("project-search");
  let category = "";

  function node(tag, className, content) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content) element.textContent = content;
    return element;
  }

  function append(parent, ...children) {
    parent.append(...children.filter(Boolean));
    return parent;
  }

  function anchor(label, href, className) {
    const link = node("a", className, label);
    link.href = href;
    return link;
  }

  function paragraph(value, className) {
    return text(value) ? node("p", className, value) : null;
  }

  function list(values, className) {
    const items = strings(values);
    return items.length ? append(node("ul", className), ...items.map(item => node("li", "", item))) : null;
  }

  function tags(values, isTech = false) {
    const items = strings(values);
    const className = isTech ? "tag tag-tech" : "tag";
    return items.length ? append(node("div", "tag-list"), ...items.map(item => node("span", className, item))) : null;
  }

  function image(item) {
    const src = assetPath(item?.src);
    if (!src) return null;
    const img = node("img");
    img.alt = text(item.alt);
    img.loading = "lazy";
    img.decoding = "async";
    img.src = src;
    return img;
  }

  function definition(label, value) {
    return append(node("div"), node("dt", "", label), node("dd", "", value));
  }

  function links(items) {
    const found = [];
    for (const item of records(items)) {
      const label = text(item?.label);
      const url = text(item?.url);
      if (label && (/^(https?:\/\/|mailto:|tel:)/i.test(url) || assetPath(url))) {
        found.push(anchor(label, url, "button button-outline"));
      }
    }
    return found.length ? append(node("div", "link-list"), ...found) : null;
  }

  function renderProfile() {
    for (const label of document.querySelectorAll("[data-site-name]")) {
      if (text(profile.siteName)) label.textContent = profile.siteName;
    }
    const title = byId("hero-title");
    if (Array.isArray(profile.headline)) {
      append(title, ...strings(profile.headline).map(line => node("span", "", line)));
    } else {
      title.textContent = text(profile.headline);
    }
    byId("hero-subtitle").textContent = text(profile.subtitle);
    byId("positioning").textContent = text(profile.positioning);
    byId("positioning").hidden = !text(profile.positioning);
    append(byId("introduction"), ...strings(profile.introduction).map(line => paragraph(line)));

    const principles = records(profile.principles)
      .filter(item => text(item?.title) && text(item?.description))
      .map(item => definition(item.title, item.description));
    append(byId("principles"), ...principles);
    byId("principles").hidden = !principles.length;

    const profileLinks = links([...records(profile.contact), ...records(profile.links)]);
    const linkSection = byId("profile-links");
    if (profileLinks) {
      linkSection.append(...profileLinks.children);
      linkSection.hidden = false;
    }
  }

  function categories() {
    return [...new Set(projects.flatMap(project => strings(project.categories)))];
  }

  function updateCategoryButtons() {
    for (const button of byId("categories").children) {
      button.setAttribute("aria-pressed", String(button.value === category));
    }
  }

  // The filter bar has a shorter list than the individual project cards.
  const hiddenFilterCategories = new Set([
    "會計自動化", "財稅自動化", "Excel 資料處理", "PDF 資料解析", "傳票自動化", "Excel"
  ]);
  const filterCategoryLabels = new Map([["費用攤提", "費用攤提及轉出傳票"]]);

  function renderCategories() {
    for (const name of ["", ...categories().filter(name => !hiddenFilterCategories.has(name))]) {
      const button = node("button", "", filterCategoryLabels.get(name) || name || "全部");
      button.type = "button";
      button.value = name;
      button.addEventListener("click", () => {
        category = name;
        updateCategoryButtons();
        renderCards();
      });
      byId("categories").append(button);
    }
    updateCategoryButtons();
  }

  function projectMeta(project, className) {
    const classifications = tags(project.categories);
    const status = text(project.status) ? node("span", "status", project.status) : null;
    return classifications || status ? append(node("div", className), classifications, status) : null;
  }

  function projectCard(project) {
    const url = "#project/" + encodeURIComponent(project.id);
    const card = node("article", "project-card");
    const thumbnail = image(project.thumbnail);
    if (thumbnail) {
      card.classList.add("has-thumbnail");
      const cover = anchor("", url, "card-media");
      cover.setAttribute("aria-label", "查看「" + project.title + "」專案");
      append(card, append(cover, thumbnail));
    }
    const callToAction = anchor("查看完整專案", url, "button button-outline");
    callToAction.setAttribute("aria-label", "查看完整專案：" + project.title);
    const footer = append(node("div", "card-footer"), tags(project.technologies, true), callToAction);
    return append(card, append(
      node("div", "card-content"),
      projectMeta(project, "card-meta"),
      node("h3", "", project.title),
      paragraph(project.summary, "card-summary"),
      list(project.features, "card-features"),
      footer
    ));
  }

  const normalize = value => value.normalize("NFKC").toLocaleLowerCase("zh-Hant");
  const searchIndex = new Map(projects.map(project => [
    project,
    normalize([
      project.title, project.summary, project.background, project.solution,
      ...strings(project.categories), ...strings(project.technologies), ...strings(project.painPoints)
    ].map(text).join(" "))
  ]));

  function renderCards() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    const matches = projects.filter(project =>
      (!category || strings(project.categories).includes(category)) &&
      terms.every(term => searchIndex.get(project).includes(term))
    );
    byId("project-list").replaceChildren(...matches.map(projectCard));
    byId("result-count").textContent = "找到 " + matches.length + " 個專案";
    byId("empty-state").hidden = matches.length > 0;
    byId("empty-message").textContent = projects.length ? "找不到符合條件的專案。" : "目前沒有公開專案。";
    byId("clear-filters").hidden = !category && !search.value;
  }

  function section(title, ...items) {
    return items.some(Boolean) ? append(node("section", "detail-section"), node("h2", "", title), ...items) : null;
  }

  function subsection(title, values) {
    const content = list(values);
    return content ? append(node("div"), node("h3", "", title), content) : null;
  }

  function group(...items) {
    return items.some(Boolean) ? append(node("div", "detail-subsections"), ...items) : null;
  }

  function workflow(steps) {
    const items = records(steps).filter(step => text(step?.title)).map(step => append(
      node("li"), node("strong", "", step.title), paragraph(step.description)
    ));
    if (!items.length) return null;
    const flow = append(node("ol", "workflow"), ...items);
    flow.setAttribute("role", "list");
    return flow;
  }

  function metrics(values) {
    const items = records(values).filter(item => text(item?.label) && text(item?.value)).map(item => {
      const row = definition(item.label, item.value);
      if (text(item.note)) row.lastChild.append(node("small", "", item.note));
      return row;
    });
    return items.length ? append(node("dl", "metrics"), ...items) : null;
  }

  function gallery(values) {
    const images = records(values).flatMap(item => {
      const img = image(item);
      return img ? [append(node("figure"), img, text(item.caption) ? node("figcaption", "", item.caption) : null)] : [];
    });
    return images.length ? append(node("div", "gallery"), ...images) : null;
  }

  function dates(project) {
    const fields = [["版本", project.version], ["開發日期", project.createdAt], ["更新日期", project.updatedAt]];
    const entries = fields.filter(([, value]) => text(value)).map(([label, value]) => definition(label, value));
    return entries.length ? append(node("dl", "detail-meta"), ...entries) : null;
  }

  function projectDetail(project) {
    const top = append(
      node("header", "project-heading"),
      projectMeta(project, "project-meta"),
      node("h1", "", project.title),
      paragraph(project.summary, "project-summary")
    );
    const details = append(
      node("div", "detail-body"),
      section("操作展示", createPlayer(project.video, project.title)),
      section("原始作業與痛點", paragraph(project.background), list(project.painPoints)),
      section("自動化解決方案", paragraph(project.solution)),
      section("核心功能", list(project.features)),
      section("實際成果與效益", list(project.benefits), metrics(project.metrics)),
      section("成果圖片", gallery(project.images)),
      section("自動化流程", workflow(project.workflow)),
      section("技術與資料", paragraph(project.architecture), tags(project.technologies, true), group(
        subsection("輸入資料", project.inputs), subsection("輸出成果", project.outputs)
      )),
      section("資料驗證與已知限制", group(
        subsection("資料驗證與人工覆核", project.validation), subsection("已知限制", project.limitations)
      )),
      section("版本與相關連結", dates(project), links(project.links))
    );
    return append(node("article"), top, details);
  }

  const homeHashes = new Set(["", "#home", "#projects", "#about", "#main-content"]);

  function projectFromHash(hash) {
    if (!hash.startsWith("#project/")) return null;
    try {
      return views.get(decodeURIComponent(hash.slice("#project/".length)));
    } catch {
      return null;
    }
  }

  function renderRoute(moveFocus) {
    const hash = location.hash;
    const isHome = homeHashes.has(hash);
    const home = byId("home-view");
    const detail = byId("project-view");
    const main = byId("main-content");
    const siteName = text(profile.siteName) || "技術作品集";
    home.hidden = !isHome;
    detail.hidden = isHome;

    for (const link of document.querySelectorAll(".navigation a")) {
      const isCurrent = hash === link.hash || (link.hash === "#projects" && !isHome);
      if (isCurrent) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }

    if (isHome) {
      detail.replaceChildren();
      document.title = siteName;
      const destination = hash && byId(hash.slice(1));
      if (destination) destination.scrollIntoView();
      if (moveFocus) (destination || main).focus({ preventScroll: true });
      return;
    }

    const project = projectFromHash(hash);
    const view = node("div", "container project-shell");
    view.append(anchor("返回專案列表", "#projects", "back-link"));
    if (project) {
      view.append(projectDetail(project));
      document.title = project.title + "｜" + siteName;
    } else {
      view.append(append(node("div", "not-found"),
        node("h1", "", "找不到專案"),
        paragraph("此專案可能尚未公開，或連結已失效。")
      ));
      document.title = "找不到專案｜" + siteName;
    }
    detail.replaceChildren(view);
    window.scrollTo(0, 0);
    if (moveFocus) {
      const heading = detail.querySelector("h1");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  search.addEventListener("input", renderCards);
  byId("clear-filters").addEventListener("click", () => {
    category = "";
    search.value = "";
    updateCategoryButtons();
    renderCards();
    search.focus();
  });
  document.querySelector(".skip-link").addEventListener("click", event => {
    event.preventDefault();
    const main = byId("main-content");
    main.focus();
    main.scrollIntoView();
  });
  window.addEventListener("hashchange", () => renderRoute(true));

  renderProfile();
  renderCategories();
  renderCards();
  renderRoute(false);
})();
