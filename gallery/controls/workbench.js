/* Live Service Console Workbench module for gallery/controls.html */
(function (global) {
  "use strict";

  global.initDVWorkbench = function () {
    var NODES = [
      { id: "gw-tokyo", name: "tokyo-gw-01", group: "gateway", status: "ok", ms: 34, host: "https://jp-gw.vault.local:8443", desc: "HTTP/3 QUIC · TLS 1.3 · 负载 28%" },
      { id: "gw-sgp", name: "singapore-gw-02", group: "gateway", status: "ok", ms: 48, host: "https://sg-gw.vault.local:8443", desc: "HTTP/3 QUIC · TLS 1.3 · 负载 41%" },
      { id: "gw-fra", name: "frankfurt-gw-03", group: "gateway", status: "warn", ms: 162, host: "https://de-gw.vault.local:8443", desc: "路由抖动 · 已启用多路复用降级" },
      { id: "edge-hkg", name: "hk-infer-a100", group: "edge", status: "ok", ms: 26, host: "https://hk-edge.vault.local:9000", desc: "FP8 推理池 · 显存占用 62%" },
      { id: "edge-sjc", name: "sjc-infer-h200", group: "edge", status: "ok", ms: 118, host: "https://us-edge.vault.local:9000", desc: "批量队列空闲 · 吞吐 420 tok/s" },
      { id: "edge-osa", name: "osaka-cache-04", group: "edge", status: "danger", ms: 0, host: "https://osa-edge.vault.local:9000", desc: "心跳超时 14s · 等待自动摘除" },
      { id: "gw-icn", name: "seoul-gw-05", group: "gateway", status: "ok", ms: 41, host: "https://kr-gw.vault.local:8443", desc: "主备双活 · 负载 19%" },
      { id: "edge-lon", name: "london-embed-02", group: "edge", status: "ok", ms: 145, host: "https://uk-edge.vault.local:9000", desc: "向量检索节点 · P99 18ms" }
    ];

    var state = { group: "all", query: "", onlyOnline: false, pageSize: 3, page: 1 };
    var listEl = document.getElementById("wbList");
    var summaryEl = document.getElementById("wbSummary");
    if (!listEl || !summaryEl) return null;

    var pagerApi = DVMicroControls.initBubblePagination(document.getElementById("wbPager"), {
      total: 3,
      page: 1,
      onChange: function (p) { state.page = p; render(false); }
    });

    var stepApi = DVMicroControls.initStepNav(document.getElementById("wbStepNav"), {
      onStep: function (dir) {
        var pages = Math.max(1, Math.ceil(getFiltered().length / state.pageSize));
        var next = Math.min(pages, Math.max(1, state.page + dir));
        if (next !== state.page) {
          state.page = next;
          pagerApi.setPage(next);
          render(false);
        }
      }
    });

    function getFiltered() {
      var q = state.query.trim().toLowerCase();
      return NODES.filter(function (n) {
        if (state.group !== "all" && n.group !== state.group) return false;
        if (state.onlyOnline && n.status !== "ok") return false;
        if (q && n.name.toLowerCase().indexOf(q) === -1 && n.desc.toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
    }

    function render(resetTotal) {
      var list = getFiltered();
      var onlineCount = list.filter(function (n) { return n.status === "ok"; }).length;
      summaryEl.textContent = "匹配 " + list.length + " 项 · 在线 " + onlineCount;

      var totalPages = Math.max(1, Math.ceil(list.length / state.pageSize));
      if (state.page > totalPages) state.page = totalPages;
      if (resetTotal) pagerApi.setTotal(totalPages, state.page);
      stepApi.setDisabled(state.page <= 1, state.page >= totalPages);

      var start = (state.page - 1) * state.pageSize;
      var slice = list.slice(start, start + state.pageSize);
      listEl.innerHTML = "";

      if (!slice.length) {
        listEl.innerHTML = '<div class="wb-empty">当前筛选条件下无匹配节点</div>';
        return;
      }

      slice.forEach(function (node) {
        var row = document.createElement("div");
        row.className = "wb-row";
        row.innerHTML =
          '<div class="wb-row-head">' +
            '<div class="wb-row-info">' +
              '<span class="dv-status-dot" data-status="' + node.status + '"></span>' +
              '<span class="wb-row-name">' + node.name + "</span>" +
              '<span class="wb-row-meta">' + (node.ms ? node.ms + "ms" : "离线") + "</span>" +
            "</div>" +
            '<div class="wb-row-actions">' +
              '<button type="button" class="dv-copy-btn" data-copied-label="已复制" style="height:26px;padding:0 9px;font-size:11.5px;">' +
                '<span class="dv-copy-glyphs" aria-hidden="true">' +
                  '<svg class="dv-copy-svg-clip" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5.5" width="8" height="8" rx="1.8"/><path d="M10.5 5.5V3.8A1.3 1.3 0 0 0 9.2 2.5H3.8A1.3 1.3 0 0 0 2.5 3.8v5.4a1.3 1.3 0 0 0 1.3 1.3h1.7"/></svg>' +
                  '<svg class="dv-copy-svg-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 8.4 6.5 11.7 12.8 4.8"/></svg>' +
                "</span><span data-copy-label>复制地址</span>" +
              "</button>" +
              '<button type="button" class="dv-pm-btn" data-mode="minus" aria-expanded="false" aria-label="展开节点详情" style="width:26px;height:26px;border-radius:6px;">' +
                '<span class="dv-pm-icon" aria-hidden="true"><span class="dv-pm-bar"></span><span class="dv-pm-bar"></span></span>' +
              "</button>" +
            "</div>" +
          "</div>" +
          '<div class="wb-row-detail">' + node.host + " · " + node.desc + "</div>";

        row.querySelector(".dv-copy-btn").addEventListener("click", function () {
          DVMicroControls.triggerCopyConfirm(this, node.host);
        });
        DVMicroControls.initPlusMinus(row.querySelector(".dv-pm-btn"), function (expanded) {
          row.classList.toggle("is-open", expanded);
        });
        listEl.appendChild(row);
      });
    }

    var navApi = DVMicroControls.initVerticalNav(document.getElementById("wbNav"));
    document.getElementById("wbNav").addEventListener("dv:change", function (ev) {
      state.group = ev.detail.value;
      state.page = 1;
      render(true);
    });

    DVMicroControls.initMorphSearch(document.getElementById("wbSearch"), {
      onSearch: function (q) { state.query = q; state.page = 1; render(true); }
    });

    DVMicroControls.initDrainSwitch(document.getElementById("wbOnlineSwitch"), function (checked) {
      state.onlyOnline = checked;
      state.page = 1;
      render(true);
    });

    DVMicroControls.initWheelCounter(document.getElementById("wbPageSize"), {
      min: 2,
      max: 6,
      value: 3,
      onChange: function (v) { state.pageSize = v; state.page = 1; render(true); }
    });

    document.getElementById("wbRefreshBtn").addEventListener("click", function () {
      DVMicroControls.runRefreshFlywheel(this, function () {
        return new Promise(function (r) {
          setTimeout(function () {
            NODES.forEach(function (n) {
              if (n.ms > 0) n.ms = Math.max(12, n.ms + Math.round((Math.random() - 0.5) * 14));
            });
            render(false);
            r();
          }, 520);
        });
      });
    });

    render(true);
    return { navApi: navApi };
  };
})(window);
