(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var initialListSize = 5;

  document.querySelectorAll("[data-entry-list]").forEach(function (heading) {
    var list = document.getElementById(heading.getAttribute("data-entry-list"));
    if (!list) return;
    var entries = list.querySelectorAll(":scope > li");
    var count = entries.length;
    var label = count + (count === 1 ? " entry" : " entries");
    var counter = document.createElement("sup");
    counter.className = "publication-section-count";
    counter.setAttribute("aria-label", label);
    counter.title = label;
    counter.textContent = String(count);
    heading.append(" ", counter);

    if (list.matches("ol[reversed]")) {
      entries.forEach(function (entry, index) {
        entry.value = count - index;
      });
    }

    if (!list.id.startsWith("publication-list-")) return;

    var content = list.parentElement;
    var more = content.querySelector(".more-publications");
    var hide = content.querySelector(".hide-publications");
    if (count > initialListSize && !more && !hide) {
      var controls = document.createElement("div");
      controls.className = "publication-section-controls";
      more = document.createElement("button");
      more.className = "more-publications";
      more.textContent = "More...";
      hide = document.createElement("button");
      hide.className = "hide-publications";
      hide.textContent = "Hide";
      [more, hide].forEach(function (button) {
        button.type = "button";
        button.setAttribute("aria-controls", list.id);
        controls.append(button);
      });
      list.after(controls);
    }

    function showPublications(expanded) {
      entries.forEach(function (entry, index) {
        entry.classList.toggle("publication-collapsed", !expanded && index >= initialListSize);
      });
      if (more) more.hidden = expanded || count <= initialListSize;
      if (hide) hide.hidden = !expanded;
    }

    showPublications(false);
    if (more) more.addEventListener("click", function () { showPublications(true); });
    if (hide) hide.addEventListener("click", function () {
      showPublications(false);
      heading.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  var menuButton = document.querySelector("#Menu .menu-toggle");
  var menuList = document.querySelector("#Menu > ul");
  if (menuButton && menuList) {
    menuButton.addEventListener("click", function () {
      var open = menuList.classList.toggle("menu-open");
      menuButton.setAttribute("aria-expanded", String(open));
    });
  }

  var secondaryColumn = document.querySelector(".secondary-layout-nav");
  var secondaryToggle = secondaryColumn && secondaryColumn.querySelector(".secondary-nav-toggle");
  if (secondaryColumn && secondaryToggle) {
    secondaryToggle.addEventListener("click", function () {
      var expanded = secondaryColumn.classList.toggle("secondary-nav-open");
      secondaryToggle.setAttribute("aria-expanded", String(expanded));
    });
    secondaryColumn.querySelectorAll("#Secondarycontent a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 900px)").matches) {
          secondaryColumn.classList.remove("secondary-nav-open");
          secondaryToggle.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  function setPanelState(panel, expanded) {
    panel.style.display = expanded ? "block" : "none";
    document.querySelectorAll('a[role="button"][href="#' + panel.id + '"]').forEach(function (toggle) {
      toggle.setAttribute("aria-expanded", String(expanded));
    });
  }

  document.querySelectorAll('a[role="button"][href^="#"]').forEach(function (toggle) {
    var panel = document.getElementById(toggle.getAttribute("href").slice(1));
    if (!panel) return;
    toggle.addEventListener("click", function (event) {
      event.preventDefault();
      var hidden = panel.style.display === "none" || getComputedStyle(panel).display === "none";
      setPanelState(panel, hidden);
      if (hidden) panel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  document.querySelectorAll("[data-collapse-action][data-collapse-targets]").forEach(function (control) {
    control.addEventListener("click", function (event) {
      event.preventDefault();
      var expanded = control.getAttribute("data-collapse-action") === "show";
      control.getAttribute("data-collapse-targets").split(",").forEach(function (id) {
        var panel = document.getElementById(id.trim());
        if (panel) setPanelState(panel, expanded);
      });
    });
  });

  var newsPanel = document.querySelector(".news-panel");
  if (newsPanel) {
    var newsRows = Array.prototype.slice.call(newsPanel.querySelectorAll("#news-list tr"));
    var olderNews = newsPanel.querySelector(".older-news");
    var hideNews = newsPanel.querySelector(".hide-news");
    var visibleNews = initialListSize;
    function showNews() {
      newsRows.forEach(function (row, index) {
        row.classList.toggle("news-hidden", index >= visibleNews);
      });
      if (olderNews) olderNews.hidden = visibleNews >= newsRows.length;
      if (hideNews) hideNews.hidden = visibleNews <= initialListSize;
    }
    showNews();
    if (olderNews && hideNews) {
      olderNews.addEventListener("click", function () {
        visibleNews = Math.min(visibleNews + 15, newsRows.length);
        showNews();
      });
      hideNews.addEventListener("click", function () {
        visibleNews = initialListSize;
        showNews();
        var heading = newsPanel.closest(".post").querySelector("h3");
        if (heading) heading.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  var publicationTools = document.querySelector(".publication-tools");
  if (publicationTools) {
    var search = publicationTools.querySelector("input[type=search]");
    var status = publicationTools.querySelector("small");
    var publicationEntries = Array.prototype.slice.call(document.querySelectorAll(".secondary-layout-main .content > ol > li, .secondary-layout-main .content > ul > li"));
    function filterPublications() {
      var query = search.value.trim().toLocaleLowerCase();
      document.documentElement.classList.toggle("publication-searching", Boolean(query));
      var visible = 0;
      publicationEntries.forEach(function (entry) {
        var matches = !query || entry.textContent.toLocaleLowerCase().includes(query);
        entry.classList.toggle("publication-hidden", !matches);
        if (matches) visible += 1;
      });
      status.textContent = query ? visible + " matching entries" : publicationEntries.length + " entries on this page";
    }
    if (search && status) {
      search.addEventListener("input", filterPublications);
      filterPublications();
    }
  }

  var talkList = document.getElementById("talks-list");
  if (talkList) {
    var talkEntries = Array.prototype.slice.call(talkList.querySelectorAll(":scope > li.talk-entry"));
    var talksContent = talkList.closest(".content");
    var moreTalks = talksContent && talksContent.querySelector(".more-talks");
    var hideTalks = talksContent && talksContent.querySelector(".hide-talks");
    var visibleTalks = initialListSize;
    var talkBatchSize = 10;

    function showTalks() {
      talkEntries.forEach(function (entry, index) {
        entry.classList.toggle("talk-hidden", index >= visibleTalks);
      });
      if (moreTalks) moreTalks.hidden = visibleTalks >= talkEntries.length;
      if (hideTalks) hideTalks.hidden = visibleTalks <= initialListSize;
    }

    showTalks();
    if (moreTalks && hideTalks) {
      moreTalks.addEventListener("click", function () {
        visibleTalks = Math.min(visibleTalks + talkBatchSize, talkEntries.length);
        showTalks();
      });
      hideTalks.addEventListener("click", function () {
        visibleTalks = initialListSize;
        showTalks();
        var heading = document.getElementById("Talks");
        if (heading) heading.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }
}());
