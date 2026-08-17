window.__ModuleLoader__.load({
	id: "dsh-usage-stats",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react_dom_client = require("react-dom/client");
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/format.ts
		/**
		* Number/date formatting helpers for the dashboard.
		* @module dsh-usage-stats/client/format
		*/
		/** Format a token count: 17.3亿 / 598.1万 / 1234. */
		function fmtTokens(value) {
			const n = Math.max(0, Math.round(value));
			if (n >= 1e8) {
				const v = n / 1e8;
				return `${v >= 100 ? Math.round(v) : trimZero(v.toFixed(1))}亿`;
			}
			if (n >= 1e4) {
				const v = n / 1e4;
				return `${v >= 100 ? Math.round(v) : trimZero(v.toFixed(1))}万`;
			}
			return String(n);
		}
		/** Drop a trailing '.0'. */
		function trimZero(text) {
			return text.endsWith(".0") ? text.slice(0, -2) : text;
		}
		/** Format a percentage share: 100% / 0.3% / <0.1%. */
		function fmtShare(share) {
			const pct = share * 100;
			if (!Number.isFinite(pct)) return "0%";
			if (pct >= 99.95) return "100%";
			if (pct >= 10) return `${Math.round(pct)}%`;
			if (pct >= .05) return trimZero(pct.toFixed(1)) + "%";
			return "<0.1%";
		}
		/** Format a plain count with thousands separators. */
		function fmtCount(value) {
			return Math.round(value).toLocaleString("zh-CN");
		}
		/** 'HH:MM:SS' clock label. */
		function fmtClock(time) {
			const d = new Date(time);
			const pad = (n) => String(n).padStart(2, "0");
			return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
		}
		/** Stable model palette (dark-theme friendly), assigned by token rank. */
		const MODEL_PALETTE = [
			"#4f8cff",
			"#37c871",
			"#b072ff",
			"#ff7a5c",
			"#ffd24d",
			"#4dd7d0",
			"#ff5c8a",
			"#9aa7bd",
			"#f0a35e",
			"#5cd6a8",
			"#c77dff",
			"#6ea8fe"
		];
		/** Color of the model at the given rank (cycles past the palette end). */
		function modelColor(rank) {
			return MODEL_PALETTE[rank % MODEL_PALETTE.length];
		}
		/** Pick a nice axis maximum above v (1/2/2.5/5 × 10^n). */
		function niceMax(value) {
			if (value <= 0) return 1e3;
			const pow = 10 ** Math.floor(Math.log10(value));
			const n = value / pow;
			return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * pow;
		}
		//#endregion
		//#region src/client/style.ts
		/**
		* Dashboard styles, shipped as a self-contained style module: the CSS text is
		* inlined into the client bundle and injected once as a <style> tag (the
		* client-modules loader serves only client.js, so a separate .css artifact
		* would never load). Class names use the `dus` prefix to avoid collisions
		* with the shell; attribute-scoped rules keep the takeover global.
		* @module dsh-usage-stats/client/style
		*/
		/** Stable class map (hand-written, not hashed). */
		const css = {
			view: "dusView",
			entry: "dusEntry",
			entryIcon: "dusEntryIcon",
			entryLabel: "dusEntryLabel",
			page: "dusPage",
			header: "dusHeader",
			titleGroup: "dusTitleGroup",
			title: "dusTitle",
			tab: "dusTab",
			rangeGroup: "dusRangeGroup",
			rangeButton: "dusRangeButton",
			rangeButtonActive: "dusRangeButtonActive",
			errorBox: "dusErrorBox",
			retryButton: "dusRetryButton",
			body: "dusBody",
			loading: "dusLoading",
			cards: "dusCards",
			card: "dusCard",
			cardLabel: "dusCardLabel",
			cardValue: "dusCardValue",
			cardValueSmall: "dusCardValueSmall",
			cardSub: "dusCardSub",
			section: "dusSection",
			sectionHead: "dusSectionHead",
			sectionTitle: "dusSectionTitle",
			sectionHint: "dusSectionHint",
			heatWrap: "dusHeatWrap",
			heatSvg: "dusHeatSvg",
			heatMonth: "dusHeatMonth",
			heatLegend: "dusHeatLegend",
			heatLegendLabel: "dusHeatLegendLabel",
			heatSwatch: "dusHeatSwatch",
			chartWrap: "dusChartWrap",
			gridLine: "dusGridLine",
			axisLabel: "dusAxisLabel",
			barLegend: "dusBarLegend",
			legendChip: "dusLegendChip",
			legendDot: "dusLegendDot",
			legendName: "dusLegendName",
			donutWrap: "dusDonutWrap",
			donutTotal: "dusDonutTotal",
			donutCaption: "dusDonutCaption",
			donutLegend: "dusDonutLegend",
			donutRow: "dusDonutRow",
			donutName: "dusDonutName",
			donutTokens: "dusDonutTokens",
			donutShare: "dusDonutShare",
			footer: "dusFooter",
			footerMeta: "dusFooterMeta",
			refreshButton: "dusRefreshButton",
			emptyChart: "dusEmptyChart",
			archive: "dusArchive",
			archiveOpen: "dusArchiveOpen",
			archiveHead: "dusArchiveHead",
			archiveChevron: "dusArchiveChevron",
			archiveLabel: "dusArchiveLabel",
			archiveCount: "dusArchiveCount",
			archiveBody: "dusArchiveBody",
			archiveEmpty: "dusArchiveEmpty",
			archiveRow: "dusArchiveRow",
			archiveRowMain: "dusArchiveRowMain",
			archiveRowTitle: "dusArchiveRowTitle",
			archiveRowMeta: "dusArchiveRowMeta",
			archiveRestore: "dusArchiveRestore"
		};
		const STYLE_ID = "dsh-usage-stats-style";
		const STYLE_TEXT = `
/* --- center-column takeover (attribute-scoped globals) ---------------------- */
[data-pane='conversation'],
[class*='centerCol'] { position: relative; }
[data-dsh-usage-stats-view] {
  position: absolute; inset: 0; display: none; z-index: 60;
  background: var(--dsw-alias-bg-base, #141416); overflow-y: auto;
}
html[data-dsh-usage-stats-active]:not([data-dsh-ssh-active]):not([data-dsh-taskboard-active]) [data-dsh-usage-stats-view] { display: block; }
html[data-dsh-usage-stats-active]:not([data-dsh-ssh-active]):not([data-dsh-taskboard-active]) [data-pane='conversation'] > :not([data-dsh-usage-stats-view]),
html[data-dsh-usage-stats-active]:not([data-dsh-ssh-active]):not([data-dsh-taskboard-active]) [class*='centerCol'] > :not([data-dsh-usage-stats-view]) { display: none !important; }

/* --- sidebar entry row ------------------------------------------------------ */
.dusEntry {
  display: flex; align-items: center; gap: 8px; width: 100%; height: 32px;
  padding: 0 12px; background: transparent; border: none; border-radius: 8px;
  color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 13px;
  white-space: nowrap; flex: none;
}
.dusEntry:hover { background: var(--dsw-specific-sidebar-nav-item-hover); color: var(--dsw-alias-label-primary); }
.dusEntry[data-active] { background: var(--dsw-specific-sidebar-nav-item-active); color: var(--dsw-alias-label-primary); font-weight: 600; }
.dusEntryIcon { display: inline-flex; align-items: center; justify-content: center; flex: none; }
.dusEntryLabel { overflow: hidden; text-overflow: ellipsis; }
[data-dsh-frame][data-sidebar-collapsed] .dusEntry { justify-content: center; padding: 0; width: 100%; }
[data-dsh-frame][data-sidebar-collapsed] .dusEntryLabel { display: none; }

/* --- page chrome ------------------------------------------------------------- */
.dusPage { max-width: 1120px; margin: 0 auto; padding: 24px 28px 20px; color: #e6e6ea; font-family: inherit; }
.dusHeader { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 18px; }
.dusTitleGroup { display: flex; align-items: center; gap: 10px; min-width: 0; }
.dusTitle { margin: 0; font-size: 22px; font-weight: 600; color: #ffffff; letter-spacing: 0.2px; }
.dusTab { font-size: 12px; color: #9a9aa2; background: #26262b; border: 1px solid #33333a; border-radius: 6px; padding: 2px 10px; white-space: nowrap; }
.dusRangeGroup { display: flex; align-items: center; gap: 6px; background: #1a1b1f; border: 1px solid #2a2b31; border-radius: 8px; padding: 3px; }
.dusRangeButton { font: inherit; font-size: 12px; color: #9a9aa2; background: transparent; border: none; border-radius: 6px; padding: 4px 12px; cursor: pointer; white-space: nowrap; transition: background 120ms ease, color 120ms ease; }
.dusRangeButton:hover { color: #e6e6ea; }
.dusRangeButtonActive, .dusRangeButtonActive:hover { background: #3b6fd4; color: #ffffff; font-weight: 500; }

/* --- stat cards -------------------------------------------------------------- */
.dusCards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-bottom: 14px; }
.dusCard { background: #1d1e22; border: 1px solid #2a2b31; border-radius: 10px; padding: 14px 16px; min-width: 0; }
.dusCardLabel { font-size: 12px; color: #8f8f96; margin-bottom: 6px; }
.dusCardValue { font-size: 24px; font-weight: 600; color: #ffffff; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dusCardValueSmall { font-size: 16px; line-height: 1.45; }
.dusCardSub { font-size: 12px; color: #6f6f76; margin-top: 5px; }

/* --- sections ---------------------------------------------------------------- */
.dusSection { background: #1d1e22; border: 1px solid #2a2b31; border-radius: 10px; padding: 16px 18px; margin-bottom: 14px; }
.dusSectionHead { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.dusSectionTitle { margin: 0; font-size: 14px; font-weight: 500; color: #c9c9cf; }
.dusSectionHint { font-size: 11px; color: #6f6f76; }

/* --- heatmap ----------------------------------------------------------------- */
.dusHeatWrap { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.dusHeatSvg { display: block; }
.dusHeatMonth { font-size: 9px; fill: #6f6f76; }
.dusHeatLegend { display: flex; align-items: center; gap: 3px; padding-bottom: 8px; }
.dusHeatLegendLabel { font-size: 10px; color: #8f8f96; margin: 0 4px; }
.dusHeatSwatch { width: 10px; height: 10px; border-radius: 2px; }

/* --- bar chart ---------------------------------------------------------------- */
.dusChartWrap { width: 100%; }
.dusGridLine { stroke: #2a2b31; stroke-width: 1; }
.dusAxisLabel { font-size: 10px; fill: #8f8f96; }
.dusBarLegend { display: flex; flex-wrap: wrap; gap: 6px 14px; margin-top: 8px; padding-top: 10px; border-top: 1px solid #26272c; }
.dusLegendChip { display: inline-flex; align-items: center; gap: 6px; max-width: 180px; }
.dusLegendDot { width: 8px; height: 8px; border-radius: 50%; flex: none; }
.dusLegendName { font-size: 11px; color: #9a9aa2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* --- donut -------------------------------------------------------------------- */
.dusDonutWrap { display: flex; align-items: center; gap: 28px; flex-wrap: wrap; }
.dusDonutTotal { font-size: 18px; font-weight: 600; fill: #ffffff; }
.dusDonutCaption { font-size: 10px; fill: #8f8f96; }
.dusDonutLegend { list-style: none; margin: 0; padding: 0; flex: 1 1 280px; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.dusDonutRow { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dusDonutName { flex: 1; min-width: 0; font-size: 12px; color: #c9c9cf; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dusDonutTokens { font-size: 12px; color: #8f8f96; white-space: nowrap; }
.dusDonutShare { font-size: 12px; color: #6f6f76; width: 46px; text-align: right; white-space: nowrap; }

/* --- footer / states ----------------------------------------------------------- */
.dusFooter { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 4px; }
.dusFooterMeta { font-size: 11px; color: #6f6f76; }
.dusRefreshButton { display: inline-flex; align-items: center; gap: 6px; font: inherit; font-size: 12px; color: #c9c9cf; background: #26262b; border: 1px solid #33333a; border-radius: 8px; padding: 5px 12px; cursor: pointer; transition: background 120ms ease, color 120ms ease; }
.dusRefreshButton:hover:not(:disabled) { background: #2e2e34; color: #ffffff; }
.dusRefreshButton:disabled { opacity: 0.55; cursor: default; }
.dusErrorBox { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #2a1f24; border: 1px solid #5a3240; border-radius: 10px; padding: 10px 14px; margin-bottom: 14px; font-size: 12px; color: #ff9aa8; }
.dusRetryButton { font: inherit; font-size: 12px; color: #ff9aa8; background: transparent; border: 1px solid #5a3240; border-radius: 6px; padding: 3px 10px; cursor: pointer; }
.dusBody { transition: opacity 160ms ease; }
.dusBody.dusLoading { opacity: 0.55; }
.dusEmptyChart { height: 120px; display: flex; align-items: center; justify-content: center; color: #4a4b52; font-size: 18px; letter-spacing: 2px; }

/* --- archived-session sidebar section ---------------------------------------- */
.dusArchive { flex: none; margin: 2px 0 4px; }
.dusArchiveHead {
  display: flex; align-items: center; gap: 6px; width: 100%; height: 30px;
  padding: 0 10px; background: transparent; border: none; border-radius: 8px;
  color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 12px;
}
.dusArchiveHead:hover { background: var(--dsw-specific-sidebar-nav-item-hover); color: var(--dsw-alias-label-primary); }
.dusArchiveChevron { display: inline-flex; transition: transform 140ms ease; color: var(--dsw-alias-label-tertiary); }
.dusArchiveOpen .dusArchiveChevron { transform: rotate(180deg); }
.dusArchiveLabel { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dusArchiveCount {
  margin-left: auto; font-size: 11px; color: var(--dsw-alias-label-tertiary);
  background: var(--dsw-alias-bg-module-platform); border-radius: 999px; padding: 0 7px; line-height: 16px;
}
.dusArchiveBody { display: none; padding: 2px 4px 6px; flex-direction: column; gap: 2px; }
.dusArchiveOpen .dusArchiveBody { display: flex; }
.dusArchiveEmpty { font-size: 11px; color: var(--dsw-alias-label-tertiary); padding: 6px 10px; }
.dusArchiveRow { display: flex; align-items: center; gap: 4px; border-radius: 8px; }
.dusArchiveRow:hover { background: var(--dsw-specific-sidebar-nav-item-hover); }
.dusArchiveRowMain {
  flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px;
  background: transparent; border: none; padding: 5px 8px; cursor: pointer; text-align: left;
}
.dusArchiveRowTitle { font-size: 12px; color: var(--dsw-alias-label-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dusArchiveRow:hover .dusArchiveRowTitle { color: var(--dsw-alias-label-primary); }
.dusArchiveRowMeta { font-size: 10px; color: var(--dsw-alias-label-tertiary); }
.dusArchiveRestore {
  flex: none; font: inherit; font-size: 11px; color: var(--dsw-alias-label-secondary);
  background: transparent; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px;
  padding: 2px 8px; cursor: pointer; margin-right: 6px; white-space: nowrap;
}
.dusArchiveRestore:hover:not(:disabled) { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l3); }
.dusArchiveRestore:disabled { opacity: 0.55; cursor: default; }
`;
		/** Inject the stylesheet once (idempotent; survives re-apply). */
		function ensureStyle() {
			if (typeof document === "undefined") return;
			if (document.querySelector(`style[data-plugin-css="${STYLE_ID}"]`) !== null) return;
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-usage-stats";
			tag.dataset.pluginCss = STYLE_ID;
			tag.textContent = STYLE_TEXT;
			document.head.appendChild(tag);
		}
		//#endregion
		//#region src/client/charts.tsx
		/**
		* Hand-rolled SVG charts for the usage dashboard: the GitHub-style activity
		* heatmap, the per-model stacked daily bar chart, and the model donut. No
		* chart dependency — plain SVG keeps the client bundle self-contained.
		* @module dsh-usage-stats/client/charts
		*/
		/** Observe an element's width (charts render at real pixels). */
		function useWidth() {
			const ref = (0, react.useRef)(null);
			const [width, setWidth] = (0, react.useState)(0);
			(0, react.useEffect)(() => {
				const el = ref.current;
				if (el === null) return;
				const update = () => setWidth(el.clientWidth);
				update();
				const observer = new ResizeObserver(update);
				observer.observe(el);
				return () => observer.disconnect();
			}, []);
			return [ref, width];
		}
		const HEAT_LEVELS = [
			"#1c2126",
			"#0e4429",
			"#006d32",
			"#26a641",
			"#39d353"
		];
		const CELL = 10;
		/** GitHub-style contribution grid; weeks as columns, Monday first. */
		function HeatmapChart({ cells }) {
			const max = cells.reduce((acc, cell) => Math.max(acc, cell.messages), 0);
			const columns = Math.max(1, Math.ceil(cells.length / 7));
			const width = columns * 13;
			const levelOf = (messages) => {
				if (messages <= 0 || max <= 0) return 0;
				return 1 + Math.min(3, Math.ceil(messages / max * 3));
			};
			const monthOf = (index) => {
				const cell = cells[index];
				if (cell === void 0) return "";
				const [, m] = cell.date.split("-");
				return `${Number(m)}月`;
			};
			const columnMonths = [];
			for (let col = 0; col < columns; col += 1) {
				const label = monthOf(col * 7);
				const prev = columnMonths[columnMonths.length - 1];
				if (label !== "" && (prev === void 0 || prev.label !== label)) columnMonths.push({
					col,
					label
				});
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: css.heatWrap,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					className: css.heatSvg,
					width,
					height: 105,
					role: "img",
					"aria-label": "活跃度热力图",
					children: [columnMonths.map(({ col, label }) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("text", {
						x: col * 13,
						y: 10,
						className: css.heatMonth,
						children: label
					}, col)), cells.map((cell, index) => {
						const col = Math.floor(index / 7);
						const row = index % 7;
						const level = levelOf(cell.messages);
						return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
							x: col * 13,
							y: 14 + row * 13,
							width: CELL,
							height: CELL,
							rx: 2,
							fill: HEAT_LEVELS[level],
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("title", { children: `${cell.date} · ${cell.messages} 条消息 · ${fmtTokens(cell.tokens)} tokens` })
						}, cell.date);
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: css.heatLegend,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: css.heatLegendLabel,
							children: "少"
						}),
						HEAT_LEVELS.map((color) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: css.heatSwatch,
							style: { background: color }
						}, color)),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: css.heatLegendLabel,
							children: "多"
						})
					]
				})]
			});
		}
		/** Per-model stacked daily bar chart. */
		function DailyBarChart({ daily, models }) {
			const [ref, width] = useWidth();
			const n = daily.length;
			const height = 190;
			const padL = 56;
			const padR = 10;
			const padT = 12;
			const plotW = Math.max(80, width - padL - padR);
			const plotH = 152;
			const dayW = plotW / Math.max(1, n);
			const barW = Math.max(2, dayW * .6);
			const maxTotal = niceMax(daily.reduce((acc, day) => Math.max(acc, day.total), 0));
			const step = Math.max(1, Math.ceil(n / 8));
			const yOf = (tokens) => 164 - tokens / maxTotal * plotH;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: css.chartWrap,
				ref,
				children: [width > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					width,
					height,
					role: "img",
					"aria-label": "每日 Token 用量",
					children: [[
						0,
						.5,
						1
					].map((frac) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("line", {
						x1: padL,
						y1: yOf(maxTotal * frac),
						x2: padL + plotW,
						y2: yOf(maxTotal * frac),
						className: css.gridLine
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("text", {
						x: 50,
						y: yOf(maxTotal * frac) + 3,
						textAnchor: "end",
						className: css.axisLabel,
						children: fmtTokens(maxTotal * frac)
					})] }, frac)), daily.map((day, index) => {
						const x = padL + index * dayW + (dayW - barW) / 2;
						let cum = 0;
						const segments = models.map((model, rank) => {
							const tokens = day.models[model.model] ?? 0;
							if (tokens <= 0) return null;
							const y = yOf(cum + tokens);
							const h = tokens / maxTotal * plotH;
							cum += tokens;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
								x,
								y,
								width: barW,
								height: Math.max(1, h),
								fill: modelColor(rank)
							}, model.model);
						});
						return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", { children: [
							segments,
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
								x,
								y: padT,
								width: barW,
								height: plotH,
								fill: "transparent",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("title", { children: `${day.date} · ${fmtTokens(day.total)}\n${models.filter((model) => (day.models[model.model] ?? 0) > 0).map((model) => `${model.model} ${fmtTokens(day.models[model.model] ?? 0)}`).join("\n")}` })
							}),
							(index % step === 0 || index === n - 1) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("text", {
								x: x + barW / 2,
								y: 182,
								textAnchor: "middle",
								className: css.axisLabel,
								children: day.label
							})
						] }, day.date);
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: css.barLegend,
					children: models.map((model, rank) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: css.legendChip,
						title: `${model.model} · ${fmtTokens(model.tokens)}`,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: css.legendDot,
							style: { background: modelColor(rank) }
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: css.legendName,
							children: model.model
						})]
					}, model.model))
				})]
			});
		}
		/** Model-usage donut with the total in the center and a ranked legend. */
		function ModelDonut({ models, totalTokens }) {
			const size = 172;
			const center = size / 2;
			const radius = 58;
			const stroke = 24;
			const circumference = 2 * Math.PI * radius;
			const gap = 2;
			let angle = -90;
			const arcs = models.map((model, rank) => {
				const frac = totalTokens > 0 ? model.tokens / totalTokens : 0;
				const dash = Math.max(0, frac * circumference - gap);
				const rotation = angle;
				angle += frac * 360;
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: center,
					cy: center,
					r: radius,
					fill: "none",
					stroke: modelColor(rank),
					strokeWidth: stroke,
					strokeDasharray: `${dash} ${circumference}`,
					transform: `rotate(${rotation} ${center} ${center})`,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("title", { children: `${model.model} · ${fmtTokens(model.tokens)} tokens · ${fmtShare(model.share)}` })
				}, model.model);
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: css.donutWrap,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
					width: size,
					height: size,
					role: "img",
					"aria-label": "模型用量",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
							cx: center,
							cy: center,
							r: radius,
							fill: "none",
							stroke: "#26262b",
							strokeWidth: stroke
						}),
						arcs,
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("text", {
							x: center,
							y: 84,
							textAnchor: "middle",
							className: css.donutTotal,
							children: fmtTokens(totalTokens)
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("text", {
							x: center,
							y: 102,
							textAnchor: "middle",
							className: css.donutCaption,
							children: "tokens"
						})
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					className: css.donutLegend,
					children: models.map((model, rank) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
						className: css.donutRow,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: css.legendDot,
								style: { background: modelColor(rank) }
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: css.donutName,
								title: model.model,
								children: model.model
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: css.donutTokens,
								children: [fmtTokens(model.tokens), " tokens"]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: css.donutShare,
								children: fmtShare(model.share)
							})
						]
					}, model.model))
				})]
			});
		}
		//#endregion
		//#region src/client/dashboard.tsx
		/**
		* The usage-stats dashboard page: mirrors the reference design — six stat
		* cards, the GitHub-style activity heatmap, the per-model daily token bars,
		* and the model donut — all fed by the host's /usage-stats/stats route.
		* @module dsh-usage-stats/client/dashboard
		*/
		const RANGE_OPTIONS = [{
			days: 7,
			label: "最近 7 天"
		}, {
			days: 30,
			label: "最近 30 天"
		}];
		/** Fetch one stats envelope; throws on network/parse errors. */
		async function fetchStats(days, bust) {
			const response = await fetch(`/usage-stats/stats?days=${days}${bust ? `&t=${Date.now()}` : ""}`, { cache: "no-store" });
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			const envelope = await response.json();
			if (!envelope.ok || envelope.value === void 0) throw new Error(envelope.error?.message ?? "bad envelope");
			return envelope.value;
		}
		/** The dashboard page. */
		function Dashboard() {
			const [range, setRange] = (0, react.useState)(7);
			const [stats, setStats] = (0, react.useState)(null);
			const [error, setError] = (0, react.useState)(null);
			const [loading, setLoading] = (0, react.useState)(true);
			const seqRef = (0, react.useRef)(0);
			const load = (0, react.useCallback)((bust = false) => {
				const seq = ++seqRef.current;
				setLoading(true);
				setError(null);
				fetchStats(range, bust).then((value) => {
					if (seq === seqRef.current) setStats(value);
				}).catch((cause) => {
					if (seq === seqRef.current) setError(String(cause));
				}).finally(() => {
					if (seq === seqRef.current) setLoading(false);
				});
			}, [range]);
			(0, react.useEffect)(() => {
				load();
				return () => {
					seqRef.current += 1;
				};
			}, [load]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: css.page,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: css.header,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: css.titleGroup,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h1", {
								className: css.title,
								children: "使用统计"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: css.tab,
								children: "应用数据"
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: css.rangeGroup,
							role: "group",
							"aria-label": "时间范围",
							children: RANGE_OPTIONS.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: `${css.rangeButton}${range === option.days ? ` ${css.rangeButtonActive}` : ""}`,
								onClick: () => setRange(option.days),
								children: option.label
							}, option.days))
						})]
					}),
					error !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: css.errorBox,
						role: "alert",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["统计数据加载失败：", error] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: css.retryButton,
							onClick: () => load(true),
							children: "重试"
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: `${css.body}${loading ? ` ${css.loading}` : ""}`,
						"aria-busy": loading,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
								className: css.cards,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatCard, {
										label: "tokens 总量",
										value: stats === null ? "—" : fmtTokens(stats.totalTokens)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatCard, {
										label: "会话数量",
										value: stats === null ? "—" : fmtCount(stats.sessionCount)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatCard, {
										label: "消息数量",
										value: stats === null ? "—" : fmtCount(stats.messageCount)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatCard, {
										label: "活跃天数",
										value: stats === null ? "—" : fmtCount(stats.activeDays)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatCard, {
										label: "当前连续天数",
										value: stats === null ? "—" : fmtCount(stats.streak)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatCard, {
										label: "最常用模型",
										value: stats === null || stats.topModel === null ? "—" : stats.topModel.model,
										sub: stats?.topModel !== null && stats?.topModel !== void 0 ? `占比 ${fmtShare(stats.topModel.share)}` : void 0,
										small: true
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
								className: css.section,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: css.sectionHead,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
										className: css.sectionTitle,
										children: "活跃度"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: css.sectionHint,
										children: "按日消息数着色"
									})]
								}), stats === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EmptyChart, {}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(HeatmapChart, { cells: stats.heatmap })]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
								className: css.section,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: css.sectionHead,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
										className: css.sectionTitle,
										children: "每日 Token 用量"
									})
								}), stats === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EmptyChart, {}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DailyBarChart, {
									daily: stats.daily,
									models: stats.models
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
								className: css.section,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: css.sectionHead,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
										className: css.sectionTitle,
										children: "模型用量"
									})
								}), stats === null || stats.models.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EmptyChart, {}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelDonut, {
									models: stats.models,
									totalTokens: stats.totalTokens
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("footer", {
						className: css.footer,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: css.footerMeta,
							children: stats === null ? "正在扫描会话日志…" : `更新于 ${fmtClock(stats.generatedAt)} · 共扫描 ${stats.scannedFiles} 个会话文件`
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
							type: "button",
							className: css.refreshButton,
							onClick: () => load(true),
							disabled: loading,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
								viewBox: "0 0 16 16",
								width: "13",
								height: "13",
								fill: "none",
								stroke: "currentColor",
								strokeWidth: "1.6",
								strokeLinecap: "round",
								strokeLinejoin: "round",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 1.5v3h-3" })
							}), loading ? "刷新中…" : "刷新"]
						})]
					})
				]
			});
		}
		/** One stat card. */
		function StatCard(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: css.card,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: css.cardLabel,
						children: props.label
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: `${css.cardValue}${props.small === true ? ` ${css.cardValueSmall}` : ""}`,
						title: props.value,
						children: props.value
					}),
					props.sub !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: css.cardSub,
						children: props.sub
					})
				]
			});
		}
		/** Skeleton placeholder while loading. */
		function EmptyChart() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: css.emptyChart,
				children: "…"
			});
		}
		//#endregion
		//#region src/client/board-mount.tsx
		/**
		* Dashboard view mounting: a separate React root appended inside the center
		* column, hidden unless the dashboard is active (html data attribute), and
		* coordinated with the sibling panels (task board / ssh) so only one panel
		* owns the column at a time.
		* @module dsh-usage-stats/client/board-mount
		*/
		const CONVERSATION_COLUMN_SELECTOR = "[data-pane=\"conversation\"], [class*=\"centerCol\"]";
		const ACTIVE_ATTR = "data-dsh-usage-stats-active";
		const ACTIVATE_EVENT = "dsh-panel-activate";
		const PANEL_NAME = "usagestats";
		/** Find the center column, or undefined while the frame is not mounted. */
		function conversationColumn() {
			return document.querySelector(CONVERSATION_COLUMN_SELECTOR) ?? void 0;
		}
		/**
		* Mount the dashboard React tree into the center column and bind its
		* visibility to the open state.
		* @param isOpen - current open state.
		* @param subscribe - state change subscription (returns unsubscribe).
		* @param setOpen - open/close the panel (reason for diagnostics).
		* @returns disposer unmounting the tree and restoring the column.
		*/
		function mountDashboard(isOpen, subscribe, setOpen) {
			let root;
			let container;
			const ensure = () => {
				if (container !== void 0) return;
				const column = conversationColumn();
				if (column === void 0) return;
				container = document.createElement("div");
				container.dataset.dshUsageStatsView = "";
				container.className = css.view;
				column.appendChild(container);
				root = (0, react_dom_client.createRoot)(container);
				root.render(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Dashboard, {}));
			};
			const waitObserver = new MutationObserver(() => {
				ensure();
			});
			waitObserver.observe(document.body, {
				childList: true,
				subtree: true
			});
			const applyActive = () => {
				if (isOpen()) {
					document.documentElement.removeAttribute("data-dsh-taskboard-active");
					document.documentElement.removeAttribute("data-dsh-ssh-active");
					document.documentElement.setAttribute(ACTIVE_ATTR, "");
					document.dispatchEvent(new CustomEvent(ACTIVATE_EVENT, { detail: PANEL_NAME }));
				} else document.documentElement.removeAttribute(ACTIVE_ATTR);
			};
			const onOtherActivate = (event) => {
				const detail = event.detail;
				if ((detail === "taskboard" || detail === "ssh") && isOpen()) setOpen(false, `other:${detail}`);
			};
			const SIDEBAR_ROW_SELECTOR = "[class*=\"sessionRow\"], [class*=\"projectRow\"], [class*=\"searchResultRow\"], [class*=\"searchResultWorkspace\"], [class*=\"newSession\"]";
			const onClickSidebarRow = (event) => {
				if (!isOpen()) return;
				const target = event.target;
				if (target !== null) {
					const hit = target.closest(SIDEBAR_ROW_SELECTOR);
					if (hit !== null) setOpen(false, `row:${hit.className}`);
				}
			};
			document.addEventListener("click", onClickSidebarRow, true);
			document.addEventListener(ACTIVATE_EVENT, onOtherActivate);
			const unsubscribe = subscribe(applyActive);
			applyActive();
			ensure();
			return () => {
				document.removeEventListener("click", onClickSidebarRow, true);
				document.removeEventListener(ACTIVATE_EVENT, onOtherActivate);
				waitObserver.disconnect();
				unsubscribe();
				document.documentElement.removeAttribute(ACTIVE_ATTR);
				root?.unmount();
				root = void 0;
				container?.remove();
				container = void 0;
			};
		}
		//#endregion
		//#region src/client/sidebar-entry.ts
		/**
		* Sidebar entry injection — same DOM-level approach as the task-board/ssh
		* family: the shell exposes no slot for external pages, so the entry row is
		* injected into the sidebar and self-heals across React re-renders.
		* @module dsh-usage-stats/client/sidebar-entry
		*/
		/** Stable data attribute identifying the injected entry row. */
		const ENTRY_SELECTOR = "[data-dsh-usage-stats-entry]";
		/** Inline chart icon (matches the shell's 16px nav-icon look). */
		const ICON = `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 13.5h11"/><path d="M4 11V7.5M7 11V4.5M10 11V6M13 11V3"/></svg>`;
		/** Sidebar shell root (the element owning the logo row). */
		function sidebarRoot() {
			const column = document.querySelector("[data-pane=\"sidebar\"], [class*=\"sidebarCol\"]");
			if (column === null) return void 0;
			return column.querySelector("[class*=\"logoRow\"]")?.parentElement ?? column.firstElementChild;
		}
		/**
		* The bottom-pinned footer block (`.footArea`): the action-icon row
		* (download/headphones/…) plus the Settings area. The entry is inserted
		* immediately before it — the circled spot above the bottom icons.
		*/
		function footAreaOf(root) {
			for (const child of root.children) if (child instanceof HTMLElement && child.className?.toString().includes("footArea")) return child;
		}
		/** Build the entry row. */
		function createEntry(onClick) {
			const entry = document.createElement("button");
			entry.type = "button";
			entry.dataset.dshUsageStatsEntry = "";
			entry.className = css.entry;
			entry.setAttribute("aria-label", "使用统计");
			entry.innerHTML = `<span class="${css.entryIcon}">${ICON}</span><span class="${css.entryLabel}">使用统计</span>`;
			entry.addEventListener("click", onClick);
			return entry;
		}
		/**
		* Mount the sidebar entry; the row sits after the whole sibling family block
		* (task board / ssh) so re-renders never reorder the block.
		* @param onToggle - called when the row is clicked.
		* @param isActive - current open state (drives the active highlight).
		* @param subscribe - state change subscription (returns unsubscribe).
		* @returns disposer removing the entry and its observers.
		*/
		function mountSidebarEntry(onToggle, isActive, subscribe) {
			if (typeof document === "undefined") return () => {};
			document.querySelectorAll(ENTRY_SELECTOR).forEach((el) => el.remove());
			const entry = createEntry(onToggle);
			let root;
			let placed = false;
			let rootObserver;
			const placeEntry = (host) => {
				const foot = footAreaOf(host);
				if (foot === void 0) return false;
				host.insertBefore(entry, foot);
				return true;
			};
			const tryPlace = () => {
				if (root !== void 0 && !root.isConnected) {
					rootObserver?.disconnect();
					root = void 0;
					placed = false;
				}
				if (placed) {
					if (document.body.contains(entry)) return;
					rootObserver?.disconnect();
					root = void 0;
					placed = false;
				}
				root ??= sidebarRoot();
				if (root === void 0) return;
				placed = placeEntry(root);
				if (placed) {
					rootObserver = new MutationObserver(() => {
						if (root !== void 0 && root.isConnected && !root.contains(entry)) placed = placeEntry(root);
					});
					rootObserver.observe(root, {
						childList: true,
						subtree: true
					});
				}
			};
			const waitObserver = new MutationObserver(() => {
				tryPlace();
			});
			waitObserver.observe(document.body, {
				childList: true,
				subtree: true
			});
			tryPlace();
			const syncActive = () => {
				if (isActive()) entry.dataset.active = "true";
				else delete entry.dataset.active;
			};
			const unsubscribe = subscribe(syncActive);
			syncActive();
			return () => {
				waitObserver.disconnect();
				rootObserver?.disconnect();
				unsubscribe();
				entry.remove();
			};
		}
		//#endregion
		//#region src/client/archive-section.ts
		/**
		* Archived-session sidebar section: a collapsible block pinned above the
		* footer actions (right under the usage-stats entry) that lists archived
		* sessions — which the shell hides everywhere — with title / date / token
		* usage, a per-row restore (unarchive) button, and click-to-open.
		*
		* Data + mutations go through the host's /usage-stats/archived routes; the
		* host restores through the workspace registry's own serialized mutation
		* path, so the shell's session list picks the session back up automatically.
		* @module dsh-usage-stats/client/archive-section
		*/
		/** Stable data attribute identifying the injected section. */
		const SECTION_SELECTOR = "[data-dsh-usage-stats-archive]";
		async function fetchArchived() {
			const response = await fetch("/usage-stats/archived", { cache: "no-store" });
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			const envelope = await response.json();
			if (!envelope.ok || envelope.value === void 0) throw new Error("bad envelope");
			return envelope.value;
		}
		async function restoreSession(id) {
			const response = await fetch(`/usage-stats/archive/restore?id=${encodeURIComponent(id)}`, {
				method: "POST",
				cache: "no-store"
			});
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			if (!(await response.json()).ok) throw new Error("restore rejected");
		}
		/** Relative time label ("5 分钟前" / "3 天前" / date). */
		function relTime(ms) {
			if (ms <= 0) return "";
			const minutes = Math.floor((Date.now() - ms) / 6e4);
			if (minutes < 1) return "刚刚";
			if (minutes < 60) return `${minutes} 分钟前`;
			if (minutes < 1440) return `${Math.floor(minutes / 60)} 小时前`;
			if (minutes < 43200) return `${Math.floor(minutes / 1440)} 天前`;
			const d = new Date(ms);
			return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
		}
		/** Build the whole section; returns the root element. */
		function buildSection() {
			const root = document.createElement("section");
			root.dataset.dshUsageStatsArchive = "";
			root.className = css.archive;
			const head = document.createElement("button");
			head.type = "button";
			head.className = css.archiveHead;
			head.setAttribute("aria-expanded", "false");
			const chevron = document.createElement("span");
			chevron.className = css.archiveChevron;
			chevron.innerHTML = `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>`;
			const label = document.createElement("span");
			label.className = css.archiveLabel;
			label.textContent = "归档会话";
			const count = document.createElement("span");
			count.className = css.archiveCount;
			count.textContent = "";
			head.append(chevron, label, count);
			root.append(head);
			const body = document.createElement("div");
			body.className = css.archiveBody;
			root.append(body);
			let expanded = false;
			let timer;
			const renderList = (items) => {
				body.replaceChildren();
				if (items.length === 0) {
					const empty = document.createElement("div");
					empty.className = css.archiveEmpty;
					empty.textContent = "没有归档会话";
					body.append(empty);
					return;
				}
				for (const item of items) {
					const row = document.createElement("div");
					row.className = css.archiveRow;
					row.title = `${item.title}\n${item.cwd ?? ""}\n${fmtTokens(item.tokens)} tokens`;
					const main = document.createElement("button");
					main.type = "button";
					main.className = css.archiveRowMain;
					const title = document.createElement("span");
					title.className = css.archiveRowTitle;
					title.textContent = item.title;
					const meta = document.createElement("span");
					meta.className = css.archiveRowMeta;
					meta.textContent = `${relTime(item.createdAt)}${item.tokens > 0 ? ` · ${fmtTokens(item.tokens)}` : ""}`;
					main.append(title, meta);
					main.addEventListener("click", () => {
						window.dispatchEvent(new CustomEvent("dsh-usage-stats-open-session", { detail: { id: item.id } }));
					});
					const restore = document.createElement("button");
					restore.type = "button";
					restore.className = css.archiveRestore;
					restore.textContent = "恢复";
					restore.addEventListener("click", async (event) => {
						event.stopPropagation();
						restore.disabled = true;
						restore.textContent = "…";
						try {
							await restoreSession(item.id);
							renderList(items.filter((entry) => entry.id !== item.id));
							count.textContent = String(items.length - 1);
							window.setTimeout(() => {}, 0);
						} catch (error) {
							console.error("[dsh-usage-stats] restore failed:", error);
							restore.disabled = false;
							restore.textContent = "恢复";
						}
					});
					row.append(main, restore);
					body.append(row);
				}
			};
			const refresh = async () => {
				try {
					const items = await fetchArchived();
					count.textContent = String(items.length);
					renderList(items);
				} catch {
					count.textContent = "";
					body.replaceChildren();
					const err = document.createElement("div");
					err.className = css.archiveEmpty;
					err.textContent = "归档列表加载失败";
					body.append(err);
				}
			};
			head.addEventListener("click", () => {
				expanded = !expanded;
				head.setAttribute("aria-expanded", String(expanded));
				root.classList.toggle(css.archiveOpen, expanded);
				if (expanded) {
					refresh();
					timer = window.setInterval(() => {
						refresh();
					}, 15e3);
				} else if (timer !== void 0) {
					window.clearInterval(timer);
					timer = void 0;
				}
			});
			fetchArchived().then((items) => {
				count.textContent = String(items.length);
			}).catch(() => {});
			return root;
		}
		/**
		* Mount the section into the sidebar: pinned right above the usage-stats
		* entry (which itself sits above the footer actions). Self-heals across
		* shell re-renders like the entry row.
		* @returns disposer removing the section and its observers.
		*/
		function mountArchivedSection() {
			if (typeof document === "undefined") return () => {};
			document.querySelectorAll(SECTION_SELECTOR).forEach((el) => el.remove());
			const section = buildSection();
			let root;
			let placed = false;
			let rootObserver;
			const place = (host) => {
				const entry = host.querySelector("[data-dsh-usage-stats-entry]");
				const foot = Array.from(host.children).find((el) => el instanceof HTMLElement && el.className?.toString().includes("footArea"));
				const anchor = entry ?? foot;
				if (anchor === void 0) return false;
				host.insertBefore(section, anchor);
				return true;
			};
			const tryPlace = () => {
				if (root !== void 0 && !root.isConnected) {
					rootObserver?.disconnect();
					root = void 0;
					placed = false;
				}
				if (placed) {
					if (document.body.contains(section)) return;
					rootObserver?.disconnect();
					root = void 0;
					placed = false;
				}
				root ??= document.querySelector("[class*=\"logoRow\"]")?.parentElement ?? void 0;
				if (root === void 0) return;
				placed = place(root);
				if (placed) {
					rootObserver = new MutationObserver(() => {
						if (root !== void 0 && root.isConnected && !root.contains(section)) placed = place(root);
					});
					rootObserver.observe(root, {
						childList: true,
						subtree: true
					});
				}
			};
			const waitObserver = new MutationObserver(() => {
				tryPlace();
			});
			waitObserver.observe(document.body, {
				childList: true,
				subtree: true
			});
			tryPlace();
			return () => {
				waitObserver.disconnect();
				rootObserver?.disconnect();
				section.remove();
			};
		}
		//#endregion
		//#region src/client/index.ts
		/**
		* Required services: `slots` (injection contract) and `sessions` (open an
		* archived session from the sidebar section).
		*/
		const inject = ["slots", "sessions"];
		/** Open state holder (plain module-level store: single dashboard). */
		const state = { open: false };
		const listeners = /* @__PURE__ */ new Set();
		/** Fire-and-forget host trace (diagnostics only; never blocks the UI). */
		function trace(action) {
			try {
				fetch(`/usage-stats/ping?a=${encodeURIComponent(action)}`, { cache: "no-store" }).catch(() => {});
			} catch {}
		}
		/** Snapshot the dashboard DOM state (for diagnosing visibility issues). */
		function domSnapshot() {
			try {
				const view = document.querySelector("[data-dsh-usage-stats-view]");
				const styleTag = document.querySelector("style[data-plugin-css=\"dsh-usage-stats-style\"]");
				const col = document.querySelector("[data-pane=\"conversation\"], [class*=\"centerCol\"]");
				return JSON.stringify({
					view: view === null ? null : {
						cls: view.className,
						display: getComputedStyle(view).display,
						parent: view.parentElement?.className ?? null,
						connected: view.isConnected
					},
					style: styleTag === null ? 0 : styleTag.textContent?.length ?? 0,
					col: col === null ? null : col.className,
					attr: document.documentElement.getAttribute("data-dsh-usage-stats-active")
				});
			} catch {
				return "snapshot-error";
			}
		}
		const setOpen = (open, reason = "") => {
			if (state.open === open) return;
			state.open = open;
			trace(open ? `open:${reason}:${domSnapshot()}` : `close:${reason}`);
			for (const listener of listeners) listener();
			trace(open ? `opened:${domSnapshot()}` : `closed:${reason}`);
		};
		/** Null-rendering React component for the injection-contract slot. */
		function NullSlotComponent() {
			return null;
		}
		/**
		* Register the usage-stats surface: sidebar entry + center-column page.
		* @param ctx - client root context.
		*/
		function apply(ctx) {
			ensureStyle();
			try {
				document.querySelectorAll("[data-dsh-usage-stats-entry], [data-dsh-usage-stats-view], [data-dsh-usage-stats-archive]").forEach((el) => el.remove());
				document.documentElement.removeAttribute("data-dsh-usage-stats-active");
			} catch {}
			trace("apply");
			ctx.slots.inject("sidebar.footer.action", () => ctx.slots.register({
				name: "sidebar.footer.action",
				id: "dsh-usage-stats",
				order: 500
			}, NullSlotComponent));
			let uiDisposer;
			const mount = () => {
				if (uiDisposer !== void 0) return;
				const disposers = [];
				try {
					disposers.push(mountSidebarEntry(() => setOpen(!state.open, "entry"), () => state.open, (listener) => {
						listeners.add(listener);
						return () => listeners.delete(listener);
					}));
					disposers.push(mountArchivedSection());
					disposers.push(mountDashboard(() => state.open, (listener) => {
						listeners.add(listener);
						return () => listeners.delete(listener);
					}, setOpen));
				} catch (error) {
					console.error("[dsh-usage-stats] mount failed:", error);
				}
				uiDisposer = () => {
					for (const dispose of disposers.splice(0)) dispose();
					uiDisposer = void 0;
				};
			};
			mount();
			const onOpenSession = (event) => {
				const id = event.detail?.id;
				if (typeof id !== "string" || id === "") return;
				try {
					(ctx.sessions?.open)?.(id);
				} catch (error) {
					console.error("[dsh-usage-stats] open session failed:", error);
				}
			};
			document.addEventListener("dsh-usage-stats-open-session", onOpenSession);
			ctx.effect(() => () => document.removeEventListener("dsh-usage-stats-open-session", onOpenSession), "dsh-usage-stats: open listener");
			ctx.effect(() => uiDisposer, "dsh-usage-stats: ui");
			const postTimer = window.setTimeout(() => {
				try {
					const entry = document.querySelector("[data-dsh-usage-stats-entry]");
					const root = document.querySelector("[class*=\"logoRow\"]")?.parentElement;
					const foot = Array.from(root?.children ?? []).find((el) => el instanceof HTMLElement && el.className?.toString().includes("footArea"));
					trace("post:" + JSON.stringify({
						entry: entry !== null && document.body.contains(entry),
						root: root?.className ?? null,
						foot: foot?.className ?? null,
						collapsed: document.documentElement.getAttribute("data-sidebar-collapsed")
					}));
				} catch {
					trace("post:error");
				}
			}, 2500);
			ctx.effect(() => () => window.clearTimeout(postTimer), "dsh-usage-stats: post timer");
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map