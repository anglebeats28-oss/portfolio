window.portfolioMedia = (() => {
  "use strict";

  function assetPath(value) {
    const path = typeof value === "string" ? value.trim() : "";
    if (!path || /^(?:[a-z][a-z0-9+.-]*:|[/\\])/i.test(path)) return "";
    try {
      const base = new URL("./", document.baseURI);
      const url = new URL(path, base);
      return url.href.startsWith(base.href) ? path : "";
    } catch {
      return "";
    }
  }

  function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text) item.textContent = text;
    return item;
  }

  function externalLink(url, label) {
    const link = node("a", "", label);
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function localPlayer(video, title, src) {
    const area = node("div", "video-area");
    const frame = node("div", "video-frame");
    const player = node("video");
    player.controls = true;
    player.playsInline = true;
    player.preload = "metadata";
    player.setAttribute("aria-label", title + "操作展示");
    const poster = assetPath(video.poster);
    if (poster) player.poster = poster;
    player.append("目前的瀏覽器無法顯示內嵌 MP4 影片。");
    frame.append(player);

    const actions = node("div", "video-actions");
    const label = node("label", "speed-control", "播放速度");
    const select = node("select");
    select.disabled = true;
    for (const speed of [.5, .75, 1, 1.25, 1.5, 2]) {
      const option = node("option", "", speed + "×");
      option.value = speed;
      select.append(option);
    }
    select.value = "1";
    label.append(select);
    actions.append(label, externalLink(src, "另開影片檔案"));

    const error = node("p", "video-error", "無法載入影片。請確認 MP4 檔案與網站資料夾仍在原位置，或另開影片檔案播放。");
    error.setAttribute("role", "status");
    error.hidden = true;
    player.addEventListener("error", () => {
      error.hidden = false;
      select.disabled = true;
    });
    player.addEventListener("loadedmetadata", () => {
      error.hidden = true;
      select.disabled = false;
    });
    select.addEventListener("change", () => { player.playbackRate = Number(select.value); });
    player.addEventListener("ratechange", () => {
      const rate = String(player.playbackRate);
      if (Array.from(select.options).some(option => option.value === rate)) select.value = rate;
    });

    area.append(frame, actions, error);
    player.src = src;
    return area;
  }

  function youtubePlayer(id, title) {
    const area = node("div", "video-area");
    const watchLink = externalLink("https://www.youtube.com/watch?v=" + id, "在 YouTube 觀看");
    if (location.protocol === "file:") {
      area.append(
        node("p", "video-note", "直接開啟本機檔案時，請透過 YouTube 觀看。使用 HTTP 或 HTTPS 開啟網站即可使用嵌入播放器。"),
        watchLink
      );
      return area;
    }

    const placeholder = node("div", "video-placeholder");
    const button = node("button", "button button-outline", "載入 YouTube 播放器");
    button.type = "button";
    placeholder.append(button);
    area.append(placeholder, node("p", "video-note", "若播放器無法載入或影片限制嵌入，請改用下方連結。"), watchLink);
    button.addEventListener("click", () => {
      const frame = node("div", "video-frame");
      const player = node("iframe");
      player.title = title + "操作展示";
      player.referrerPolicy = "strict-origin-when-cross-origin";
      player.allow = "encrypted-media; picture-in-picture; fullscreen";
      player.allowFullscreen = true;
      player.src = "https://www.youtube.com/embed/" + id + "?autoplay=0&controls=1&playsinline=1&hl=zh-TW";
      frame.append(player);
      placeholder.replaceWith(frame);
      player.focus();
    });
    return area;
  }

  function createPlayer(video, title) {
    if (!video) return null;
    if (video.type === "mp4") {
      const src = assetPath(video.src);
      if (src) return localPlayer(video, title, src);
    }
    if (video.type === "youtube" && /^[\w-]{11}$/.test(video.id)) {
      return youtubePlayer(video.id, title);
    }
    return null;
  }

  return { assetPath, createPlayer };
})();
