// ==UserScript==
// @name         KF 绯月论坛经典旧版界面（融合 KFOnline 助手）
// @namespace    https://bbs.kfpromax.com/
// @version      2.1.2
// @description  还原绯月论坛经典旧版界面与白底环绕自选等级色楼层，支持自定义背景与首页小游戏原版化自动折叠；融合 KFOnline 助手常用功能，可在油猴菜单一键开关以避让原版插件。
// @author       Saito-Sakuya
// @license      MIT
// @homepageURL  https://github.com/Saito-Sakuya/kf-classic-ui
// @supportURL   https://github.com/Saito-Sakuya/kf-classic-ui/issues
// @match        *://bbs.kfpromax.com/*
// @match        *://bbs.99gal.com/*
// @match        *://bbs.kfmax.com/*
// @match        *://bbs.kfgal.com/*
// @match        *://bbs.9shenmi.com/*
// @match        *://bbs.9dkf.com/*
// @match        *://bbs.ikfol.com/*
// @match        *://bbs.kforz.com/*
// @match        *://bbs.2dkf.com/*
// @match        *://bbs.9moe.com/*
// @match        *://kf.miaola.work/*
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

(function () {
	'use strict';

	/* =========================================================================
	 * 配置读取（默认：启用经典旧版 + 小游戏自动折叠 + 内建 KFOnline 助手开关）
	 * ========================================================================= */
	var hasGM = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';
	function getCfg(key, def) {
		try {
			return hasGM ? GM_getValue(key, def) : def;
		} catch (e) {
			return def;
		}
	}
	function setCfg(key, val) {
		try {
			if (hasGM) GM_setValue(key, val);
		} catch (e) {}
	}

	var ENABLED = getCfg('kf_classic_enabled', true);
	var AUTO_COLLAPSE_GAME = getCfg('kf_classic_collapse_game', true);
	var KFOL_ENABLED = getCfg('kf_classic_kfol_enabled', true);

	/* 自定义背景配置（GM 存储优先，localStorage 兜底，保证同域刷新秒生效） */
	var THEME_STORAGE_KEY = 'kf_classic_bg_v1';
	var DEFAULT_THEME = {
		customUrl: '',             // 自定义背景图 URL 或 DataURL
		customColor: '#FFFBF4',    // 自定义纯色背景（默认原版 #FFFBF4）
		bgMode: 'cover',           // cover | contain | repeat | top
		bgDim: 10,                 // 背景图柔化遮罩透明度 (0-80)
		panelOpacity: 96           // 有背景图时 #alldiv 主体区域不透明度 (80-100，默认 96% 近乎不透明)
	};

	function loadTheme() {
		var saved = null;
		try {
			var raw = hasGM ? GM_getValue(THEME_STORAGE_KEY, null) : null;
			if (!raw && typeof localStorage !== 'undefined') {
				raw = localStorage.getItem(THEME_STORAGE_KEY);
			}
			if (typeof raw === 'string' && raw) saved = JSON.parse(raw);
			else if (raw && typeof raw === 'object') saved = raw;
		} catch (e) {}
		return Object.assign({}, DEFAULT_THEME, saved || {});
	}

	function saveTheme(theme) {
		var str = JSON.stringify(theme);
		try {
			if (hasGM) GM_setValue(THEME_STORAGE_KEY, str);
		} catch (e) {}
		try {
			if (typeof localStorage !== 'undefined') localStorage.setItem(THEME_STORAGE_KEY, str);
		} catch (e) {}
	}

	var CURRENT_THEME = loadTheme();

	/* KFOnline 助手子功能配置 */
	var KFOL_STORAGE_KEY = 'kf_classic_kfol_cfg_v1';
	var DEFAULT_KFOL_CFG = {
		navBarAlwaysTop: true,         // 顶部导航栏滚动吸顶
		fastNavMenu: true,             // 顶部快捷导航菜单（含神秘奖励/咕咕镇/迎新档案等）
		autoDailyBonus: false,         // 自动领取每日神秘奖励（每天一次，默认关闭可手动开启）
		homeFastGotoEnd: true,         // 首页帖子旁显示直达末页链接
		highlightNewPost: true,        // 版块页高亮今日新帖时间
		fastGotoThreadPage: true,      // 版块页长帖显示快捷页码链接
		perPageFloorNum: 20,           // 每页楼层数（用于电梯直达与页码计算）
		fastGotoFloor: true,           // 帖子页电梯直达指定楼层
		floorGotoLink: true,           // 帖子页点击楼层号复制直达链接
		multiQuote: true,              // 帖子页多重引用回复
		buyThreadNoJump: true,         // 购买帖子不跳转页面
		autoReplaceManualImg: true,    // 自动展开“请手动点击打开本图片”链接
		modifyOtherDomain: true,       // 自动将帖子内其它绯月域名替换为当前域名
		copyCodeLink: true,            // 代码块一键复制
		turnPageViaKeyboard: false,    // 左右方向键翻页（帖子页/版块页/搜索页）
		preventCloseWhenEdit: true,    // 撰写内容时防误关页面
		threadFontSize: 0,             // 帖子正文自定义字号（0 为默认 14px）
		customMySmColor: '',           // 自定义本人楼层神秘颜色（仅自己可见，例 #009CFF）
		blockUsers: '',                // 屏蔽用户名列表（逗号或换行分隔）
		blockKeywords: '',             // 屏蔽帖子标题关键词（逗号或换行分隔）
		followUsers: '',               // 关注高亮用户名列表（逗号或换行分隔）
		userMemos: ''                  // 用户备注（每行 用户名=备注）
	};

	function loadKfolCfg() {
		var saved = null;
		try {
			var raw = hasGM ? GM_getValue(KFOL_STORAGE_KEY, null) : null;
			if (!raw && typeof localStorage !== 'undefined') {
				raw = localStorage.getItem(KFOL_STORAGE_KEY);
			}
			if (typeof raw === 'string' && raw) saved = JSON.parse(raw);
			else if (raw && typeof raw === 'object') saved = raw;
		} catch (e) {}
		return Object.assign({}, DEFAULT_KFOL_CFG, saved || {});
	}

	function saveKfolCfg(cfg) {
		var str = JSON.stringify(cfg);
		try {
			if (hasGM) GM_setValue(KFOL_STORAGE_KEY, str);
		} catch (e) {}
		try {
			if (typeof localStorage !== 'undefined') localStorage.setItem(KFOL_STORAGE_KEY, str);
		} catch (e) {}
	}

	var KFOL_CFG = loadKfolCfg();
	var openKfolDialogRef = null;

	if (typeof GM_registerMenuCommand === 'function') {
		GM_registerMenuCommand(
			(ENABLED ? '✅ ' : '⬜ ') + '经典旧版界面（刷新生效）',
			function () {
				setCfg('kf_classic_enabled', !ENABLED);
				location.reload();
			}
		);
		GM_registerMenuCommand(
			(AUTO_COLLAPSE_GAME ? '✅ ' : '⬜ ') + '首页小游戏默认自动折叠（刷新生效）',
			function () {
				setCfg('kf_classic_collapse_game', !AUTO_COLLAPSE_GAME);
				location.reload();
			}
		);
		GM_registerMenuCommand(
			(KFOL_ENABLED ? '✅ ' : '⬜ ') + 'KFOnline 助手功能（关闭可避让原版插件，刷新生效）',
			function () {
				setCfg('kf_classic_kfol_enabled', !KFOL_ENABLED);
				location.reload();
			}
		);
		if (KFOL_ENABLED) {
			GM_registerMenuCommand('⚙️ 打开 KFOnline 助手设置', function () {
				if (typeof openKfolDialogRef === 'function') {
					openKfolDialogRef();
				} else {
					alert('请等待页面加载完成后再打开助手设置。');
				}
			});
		}
	}

	if (!ENABLED) return;

	/* =========================================================================
	 * 一、完整原版风格 CSS
	 *   说明：
	 *   1. 脚本会在 document-start 禁用 ys/kfbeautify.css，令原版
	 *      ys/style211012_7.css 与 ys/21ui_003.css 直接恢复生效；
	 *   2. 同时保留 2026-11 服务端模板改写后的新 DOM 结构布局（如首页右栏
	 *      .ind_panel、新版帖子列表 .k_th*、新版楼层 .k_rd*、新版页脚 .kf_foot、
	 *      最新共享 .kshs_*、个人资料/消息/收藏/评分/进度分/小游戏 #k_g26 等），
	 *      并全部以 100% 原版绯月风格（#FFFBF4 / #FFFFFF / #CCCCFF / #DDDDFF /
	 *      #CCCCCC / #3399FF / #0000CC / #FF60AF / #ff8f45 / #99CC00）重构。
	 * ========================================================================= */
	var CLASSIC_CSS = `
/* ==================== 1. 全局基础（恢复原版 #FFFBF4 背景与配色，高优先级零闪烁） ==================== */
:root, html, html body {
	height: 100% !important;
	background: #FFFBF4 !important;
	background-color: #FFFBF4 !important;
	background-image: none !important;
}
html { overflow-y: scroll; }
html body {
	font-size: 13px !important;
	color: #151515 !important;
	margin: 0 !important;
	padding: 0 !important;
	line-height: 20px !important;
	font-family: inherit !important;
	-webkit-font-smoothing: auto !important;
}
html #alldiv {
	margin: auto !important;
	width: 1200px !important;
	-webkit-font-smoothing: auto !important;
}
html a, html a:visited { text-decoration: none; color: #0000CC; }
html a:hover { text-decoration: underline; }
html .red { color: #ff0000 !important; }
html .bdivl { border-left: 1px #999999 solid !important; }
html .bdivr { border-right: 1px #999999 solid !important; }
html .bderall { border: 1px #CCCCFF solid !important; }
html .bderlr { border-left: 1px #CCCCFF solid !important; border-right: 1px #CCCCFF solid !important; }

/* 清除横幅图的新版阴影 */
html #alldiv .drow img[src*="top05"],
html #alldiv .drow img[src*="top05"]:hover {
	box-shadow: none !important;
	transition: none !important;
}

/* ==================== 2. 顶部导航栏（恢复纯白底 + 经典 #3399FF 蓝字 + 立体细阴影） ==================== */
html #alldiv > .drow:has(.topmenuo),
html #alldiv > .drow.kfc-navrow {
	width: 1200px !important;
	height: 40px !important;
	margin-bottom: 10px !important;
	box-shadow: 1px 1px 2px 2px #999999 !important;
	background: #FFFFFF !important;
}
html .topmenuo {
	position: relative !important;
	height: 40px !important;
	line-height: 40px !important;
	clear: both !important;
	background: #FFFFFF !important;
	box-shadow: none !important;
}
html .topmenuo3 {
	float: left !important;
	border-right: 1px #EEEEEE solid !important;
}
html .topmenuo1 > li.topmenuo3:first-child {
	border-right: 1px #EEEEEE solid !important;
}
html .topmenuo1 > li.topmenuo3:first-child > a,
html .topmenuo3 a {
	line-height: 40px !important;
	text-align: center !important;
	font-size: 14px !important;
	font-weight: bold !important;
	color: #3399FF !important;
	background-color: transparent !important;
	letter-spacing: normal !important;
	display: block !important;
	text-decoration: none !important;
	transition: none !important;
}
html .topmenuo1 > li.topmenuo3:first-child > a:hover,
html .topmenuo1 li a:hover,
html .topmenuo3 a:hover {
	text-decoration: none !important;
	color: #6666ff !important;
	background-color: #F3F3F3 !important;
}
.topmenuo2 {
	position: absolute !important;
	top: 40px !important;
	left: -1px !important;
	width: 160px !important;
	z-index: 1000 !important;
	background: #FFFFFF !important;
	border-top: none !important;
	box-shadow: 1px 3px 2px 1px #999999 !important;
}
.topmenuo2 > li {
	border-bottom: 1px #EEEEFF solid !important;
}
.topmenuo2 > li > a {
	font-size: 12px !important;
	line-height: 40px !important;
	padding: 0 !important;
	color: #3399FF !important;
	background: transparent !important;
	text-decoration: none !important;
	transition: none !important;
}
.topmenuo2 > li > a:hover {
	color: #6666ff !important;
	background-color: #F3F3F3 !important;
}
.topmenuo1 > li:hover > ul,
.topmenuo2 > li:hover > ul {
	display: block !important;
	background-color: #FFFFFF !important;
}
.topmenuo6 {
	float: right !important;
	height: 40px !important;
}
.topmenuo6 a {
	line-height: 40px !important;
	text-align: center !important;
	font-size: 14px !important;
	font-weight: bold !important;
	color: #FF6666 !important;
	display: block !important;
	text-decoration: none !important;
}
.topmenuo6 a:hover {
	text-decoration: none !important;
	color: #0000ff !important;
	background-color: #FCFCFC !important;
}
.topmenuo7 {
	position: absolute !important;
	top: 40px !important;
	right: 0 !important;
	width: 360px !important;
	padding: 4px !important;
	line-height: 32px !important;
	text-align: center !important;
	font-size: 14px !important;
	z-index: 1000 !important;
	background: #FFFFFF !important;
	border-top: none !important;
	box-shadow: 2px 2px 2px 1px #999999 !important;
	overflow: visible !important;
}
.topmenuo7 li {
	float: left !important;
	width: auto !important;
	padding: 3px !important;
	box-sizing: content-box !important;
}
.topmenuo7 a {
	line-height: 60px !important;
	width: 80px !important;
	display: block !important;
	color: #0000CC !important;
	background: #FFFFFF !important;
	border: 1px #DDDDDD solid !important;
	transition: none !important;
}
.topmenuo7 a:hover {
	text-decoration: none !important;
	color: #ff8f45 !important;
	background: #FFFFFF !important;
	border: 1px #ff8f45 solid !important;
}

/* ==================== 3. 屏蔽 kfbeautify.js 注入元素与动效（高优先级防止淡入/位移闪烁） ==================== */
html body .kfw_gotop,
html body .kfw_bar { display: none !important; }
html body .kfw_fadein,
html body .kfw_fadein.kfw_in,
html body .k_rdfloor,
html body .k_rdfloor.k_floorhl,
html body .indexlbtc {
	opacity: 1 !important;
	transform: none !important;
	transition: none !important;
	animation: none !important;
}

/* ==================== 4. 左侧栏（.kf_ils：搜索框 + 最新被推帖/最新主题帖） ==================== */
.kf_ils .k_ale,
.k_ale {
	padding: 5px !important;
	margin-bottom: 10px !important;
	background-color: #CCCCCC !important;
	border: none !important;
	border-radius: 0 !important;
	box-shadow: none !important;
	transition: none !important;
}
.kf_ils .k_ale:hover,
.k_ale:hover {
	background-color: #CCCCCC !important;
	border-color: transparent !important;
}
.k_ale_green { color: #FFFFFF !important; background-color: #99CC66 !important; }
.k_ale_blue  { color: #FFFFFF !important; background-color: #8899FF !important; }
.k_inpu, .k_butt {
	border: 2px #CCCCCC solid;
	border-radius: 5px;
	padding: 6px 10px;
	transition: none !important;
}
.k_ansma {
	border: 1px #CCCCCC solid !important;
	border-radius: 0 !important;
}
.k_butt {
	color: #353535 !important;
	text-align: center !important;
	background-color: #f2f2f2 !important;
}
.k_butt:hover, .k_butt:focus, .k_butt:active {
	color: #000000 !important;
	background-color: #FFFFFF !important;
	border-color: #999999 !important;
	text-decoration: none !important;
}
.k_butt_green {
	color: #009900 !important;
	border: 2px #99CC00 solid !important;
	background-color: #EEFFEE !important;
}
.k_butt_green:hover {
	background-color: #FFFFFF !important;
	border-color: #99CC00 !important;
	color: #009900 !important;
}
.rightboxa {
	text-align: left !important;
	line-height: 26px !important;
	padding: 6px 10px !important;
	margin-bottom: 10px !important;
	background: transparent !important;
	border-radius: 0 !important;
	box-shadow: none !important;
}
.rightboxa a { color: #0000CC !important; }
.rightboxa a:hover { text-decoration: none !important; color: #ff8f45 !important; }
.rightbox1 {
	float: left !important;
	text-align: center !important;
	width: 310px;
	height: 40px !important;
	border: solid #FF60AF 1px !important;
	color: #FF0080 !important;
	background: transparent !important;
	line-height: 40px !important;
	margin-bottom: 10px !important;
	border-radius: 0 !important;
	transition: none !important;
}
.rightbox1:visited { color: #FF0080 !important; }
.rightbox1:hover { border: solid #FF0000 1px !important; background: transparent !important; text-decoration: none !important; }

/* ==================== 5. 首页中间主题列表（.indexlbtc：100% 恢复原版粉红内阴影风） ==================== */
.indexlbtc { border-radius: 0 !important; }
.kf_idx .indexlbtc a:not(.kfc-kfol-end),
.indexlbtc a:not(.kfc-kfol-end) {
	color: #FF60AF !important;
	font-size: 14px !important;
	font-weight: bold !important;
	letter-spacing: 1px !important;
	line-height: 36px !important;
	height: 36px !important;
	width: 630px !important;
	display: inline-block !important;
	box-shadow: inset 1px 1px 2px 1px #FFDDDD !important;
	margin-left: 10px !important;
	margin-bottom: 3px !important;
	padding-left: 0 !important;
	border-radius: 5px !important;
	background: transparent !important;
	transition: none !important;
}
.kf_idx .indexlbtc a:not(.kfc-kfol-end):hover,
.indexlbtc a:not(.kfc-kfol-end):hover {
	color: #ff8f45 !important;
	box-shadow: inset 1px 1px 2px 1px #FFCCCC !important;
	background-color: transparent !important;
	text-decoration: underline !important;
}
.indexlbtc_t {
	width: 530px !important;
	display: inline-block !important;
	float: left !important;
	overflow: hidden !important;
	white-space: nowrap !important;
	text-overflow: ellipsis !important;
}
.indexlbtc_s {
	display: inline-block !important;
	float: left !important;
	width: 100px !important;
	text-align: center !important;
	color: inherit !important;
	font-size: 14px !important;
}
.indexlbtc_l,
.indexlbtc_l[class*="k_cat_"] {
	text-align: center !important;
	color: #999999 !important;
	width: 50px !important;
	display: inline-block !important;
	font-size: 14px !important;
	line-height: 36px !important;
	border-radius: 0 !important;
	transition: none !important;
}
.indexlbtc_h {
	text-align: center !important;
	color: #999999 !important;
	font-size: 10px !important;
	font-weight: normal !important;
	line-height: 12px !important;
	display: inline-block !important;
	background: transparent !important;
	border: 1px #CCCCCC solid !important;
	padding: 2px 8px !important;
	border-radius: 5px !important;
	margin-left: 5px !important;
	vertical-align: middle !important;
}

/* 首页未登录双栏列表兼容 */
.kf_idx .indexlbtit2 a,
.indexlbtit2 a {
	line-height: 30px !important;
	height: 30px !important;
	width: 410px !important;
	display: inline-block !important;
	border: 1px #DDDDDD solid !important;
	padding: 0 5px !important;
	margin-bottom: 3px !important;
	border-radius: 3px !important;
	color: #0000CC !important;
	background: transparent !important;
	box-shadow: none !important;
}
.indexlbtit2 a:hover {
	text-decoration: none !important;
	color: #ff8f45 !important;
	border: 1px #ff8f45 solid !important;
	background: transparent !important;
}
.indexlbtit2tit {
	font-size: 16px !important;
	text-align: center !important;
	line-height: 40px !important;
	height: 40px !important;
	width: 410px !important;
	display: inline-block !important;
	color: #FF60AF !important;
	background: transparent !important;
	border: 1px #FF60AF solid !important;
	padding: 0 5px !important;
	margin-bottom: 3px !important;
	border-radius: 3px !important;
}

/* ==================== 6. 首页右侧信息栏（.ind_panel 100% 还原 21ui_003.css 原版块状布局） ==================== */
.ind_panel {
	margin-bottom: 5px;
	width: 100%;
}
.ind_card {
	background: transparent !important;
	border: none !important;
	border-radius: 0 !important;
	margin-bottom: 10px !important;
	overflow: visible !important;
	box-shadow: none !important;
}

/* 6.1 原版神秘等级/系数块：整块 #8899FF (.k_ale_blue) 白字居中，无白底卡片/无圆角徽章/无底栏箭头 */
.ind_smcard {
	background: #8899FF !important;
	border: none !important;
	border-radius: 0 !important;
	padding: 10px 8px !important;
	text-align: center !important;
	color: #FFFFFF !important;
	cursor: pointer !important;
	position: relative !important;
}
.ind_smcard:hover {
	background: #7B8EFF !important;
}
.ind_sm_top {
	display: block !important;
	padding: 0 !important;
	background: transparent !important;
	text-align: center !important;
}
.ind_sm_badge {
	display: block !important;
	width: auto !important;
	height: auto !important;
	line-height: 44px !important;
	padding: 0 !important;
	margin: 0 auto !important;
	border-radius: 0 !important;
	border: none !important;
	background: transparent !important;
	box-shadow: none !important;
	font-size: 32px !important;
	font-weight: bolder !important;
	color: #FFFFFF !important;
	text-align: center !important;
}
.ind_sm_badge::before {
	content: "神秘 ";
	font-size: 14px;
	font-weight: bold;
	vertical-align: 4px;
}
.ind_sm_badge::after {
	content: " 级";
	font-size: 14px;
	font-weight: bold;
	vertical-align: 4px;
}
.ind_sm_right {
	display: flex !important;
	flex-direction: row !important;
	align-items: baseline !important;
	justify-content: center !important;
	flex-wrap: wrap !important;
	gap: 8px !important;
	margin: 2px 0 0 !important;
}
.ind_sm_num {
	font-size: 18px !important;
	font-weight: bolder !important;
	color: #FFFFFF !important;
	line-height: 24px !important;
}
.ind_sm_num::before {
	content: "系数 ";
	font-size: 12px;
	font-weight: normal;
}
.ind_sm_num small {
	display: none !important;
}
.ind_sm_rank {
	font-size: 12px !important;
	color: #EEF2FF !important;
	margin-top: 0 !important;
	line-height: 24px !important;
}
.ind_sm_rank .k_f24 {
	font-size: 16px !important;
	color: #FFFFFF !important;
	font-weight: bolder !important;
}
.ind_sm_foot {
	display: block !important;
	margin-top: 6px !important;
	padding: 4px 0 0 !important;
	text-align: center !important;
	font-size: 12px !important;
	color: #FFFFFF !important;
	background: transparent !important;
	border-top: 1px dashed rgba(255, 255, 255, 0.45) !important;
	text-decoration: none !important;
	transition: none !important;
}
.ind_sm_foot:hover {
	background: transparent !important;
	color: #FFFFCC !important;
	text-decoration: underline !important;
}
.ind_sm_foot i {
	display: none !important;
}

/* 6.2 原版 KFB / 贡献 与 自助评分：合并为统一纯白底直角块 */
.ind_ops {
	padding: 0 !important;
	margin-bottom: 10px !important;
	background: #FFFFFF !important;
	border: 1px solid #CCCCCC !important;
	border-radius: 0 !important;
}
.ind_op {
	display: block !important;
	box-sizing: border-box !important;
	width: 100% !important;
	padding: 8px 10px !important;
	margin-bottom: 0 !important;
	border: none !important;
	border-radius: 0 !important;
	background: #FFFFFF !important;
	color: #353535 !important;
	text-align: center !important;
	text-decoration: none !important;
	transition: none !important;
}
.ind_op + .ind_op {
	border-top: 1px solid #EEEEEE !important;
}
.ind_op:hover {
	color: #000000 !important;
	background: #F5F5FF !important;
	text-decoration: none !important;
}
.ind_op_ico {
	display: none !important;
}
.ind_op_tx {
	display: inline-flex !important;
	flex-direction: row !important;
	align-items: baseline !important;
	justify-content: center !important;
	gap: 8px !important;
	line-height: 20px !important;
}
.ind_op_tx b {
	font-size: 14px !important;
	color: #353535 !important;
	font-weight: bold !important;
}
.ind_op:hover .ind_op_tx b {
	color: #000000 !important;
}
.ind_op_tx i {
	font-style: normal !important;
	font-size: 12px !important;
	color: #666666 !important;
}
/* 自助评分按钮仅保留简洁标题，隐藏新版营销副文案 */
.ind_op[href*="kf_fw_1wkfb"] .ind_op_tx i {
	display: none !important;
}
/* KFB 与贡献之间用经典竖线分隔 */
.ind_op[href*="kf_growup"] .ind_op_tx i::before {
	content: "| ";
	color: #CCCCCC;
	margin-right: 4px;
}

/* 6.3 原版每日进度（与下方小游戏合并为统一纯白底直角块，进度分与登录奖励下方底色为纯白） */
.ind_prog {
	padding: 8px 8px 6px !important;
	border: 1px solid #CCCCCC !important;
	border-radius: 0 !important;
	background: #FFFFFF !important;
	margin-bottom: 10px !important;
}
.ind_prog:has(+ .k_g26) {
	margin-bottom: 0 !important;
	border-bottom: none !important;
	padding-bottom: 6px !important;
}
.ind_prog_head {
	display: none !important;
}
.ind_prog_link {
	display: block !important;
	box-sizing: border-box !important;
	width: 100% !important;
	text-align: center !important;
	padding: 8px 10px !important;
	margin-bottom: 6px !important;
	font-size: 14px !important;
	font-weight: bold !important;
	color: #009900 !important;
	border: 2px solid #99CC00 !important;
	border-radius: 0 !important;
	background: #EEFFEE !important;
	text-decoration: none !important;
}
.ind_prog_link b {
	font-size: 24px !important;
	font-weight: bolder !important;
	color: #009900 !important;
	margin-left: 6px !important;
	vertical-align: -1px;
}
.ind_prog_link:hover {
	background: #FFFFFF !important;
	border-color: #99CC00 !important;
	color: #009900 !important;
	text-decoration: none !important;
}
.ind_prog_warn {
	margin: 0 0 6px !important;
	padding: 6px 8px !important;
	background: #FFF5F5 !important;
	border: 1px solid #FF9999 !important;
	border-radius: 0 !important;
	color: #ff0000 !important;
	font-size: 12px;
	line-height: 1.7;
}
.ind_prog_warn a { color: #ff0000 !important; font-weight: bold; }
.ind_reward {
	border: none !important;
	border-radius: 0 !important;
	padding: 6px 8px !important;
	background: #99CC66 !important;
	color: #FFFFFF !important;
	text-align: center !important;
}
.ind_reward_item {
	font-size: 12px !important;
	color: #FFFFFF !important;
	line-height: 1.8 !important;
}
.ind_reward_item span {
	display: inline !important;
	width: auto !important;
	height: auto !important;
	background: transparent !important;
	color: #FFFFFF !important;
	border: none !important;
	border-radius: 0 !important;
	font-size: 12px !important;
	font-weight: bold !important;
	margin-right: 4px !important;
}
.ind_reward_item i { font-style: normal; color: #F2FFE6 !important; }
.ind_reward_none { font-size: 12px; color: #F2FFE6 !important; padding: 2px 0; }

/* ==================== 7. 新版首页小游戏（#k_g26）：纯白底直角风格 + 与进度分区合并 + 默认自动折叠 ==================== */
html .k_g26 {
	position: relative !important;
	margin-top: 0 !important;
	margin-bottom: 10px !important;
	padding: 0 !important;
	background: #FFFFFF !important;
	border: 1px solid #CCCCCC !important;
	border-top: 1px solid #CCCCCC !important;
	border-radius: 0 !important;
	box-shadow: none !important;
	overflow: hidden !important;
	cursor: default !important;
	transition: none !important;
}
html .ind_prog + .k_g26 {
	border-top: 1px solid #EEEEEE !important;
}
html .k_g26:hover {
	box-shadow: none !important;
	border-color: #CCCCCC !important;
}
html .ind_prog + .k_g26:hover {
	border-top-color: #EEEEEE !important;
}

/* 默认自动折叠状态：只保留紧凑单行原版标题栏（挂机请求照常运行，无闪烁） */
${AUTO_COLLAPSE_GAME ? `
.k_g26:not(.kfc-g26-open) .k_g26_arena,
.k_g26:not(.kfc-g26-open) .k_g26_log,
.k_g26:not(.kfc-g26-open) .k_g26_res {
	display: none !important;
}
.k_g26:not(.kfc-g26-open) .k_g26_head {
	border-bottom: none !important;
}
` : `
.k_g26.kfc-g26-closed .k_g26_arena,
.k_g26.kfc-g26-closed .k_g26_log,
.k_g26.kfc-g26-closed .k_g26_res {
	display: none !important;
}
.k_g26.kfc-g26-closed .k_g26_head {
	border-bottom: none !important;
}
`}

/* 原版风格小游戏标题栏（纯白底直角） */
.k_g26 .k_g26_head {
	display: flex !important;
	align-items: center !important;
	justify-content: space-between !important;
	gap: 3px !important;
	padding: 6px 8px !important;
	min-height: 24px !important;
	background: #FFFFFF !important;
	border-bottom: 1px solid #EEEEEE !important;
	cursor: pointer !important;
	user-select: none !important;
	transition: none !important;
}
.k_g26 .k_g26_head:hover {
	background: #F5F5FF !important;
}
.k_g26_tit {
	font-size: 12px !important;
	font-weight: bold !important;
	color: #353535 !important;
	letter-spacing: 0 !important;
	overflow: hidden !important;
	white-space: nowrap !important;
	text-overflow: ellipsis !important;
	min-width: 0 !important;
}
.k_g26 .k_g26_head_r {
	display: flex !important;
	align-items: center !important;
	gap: 3px !important;
	flex-shrink: 0 !important;
}
.k_g26_round {
	font-size: 11px !important;
	font-weight: normal !important;
	color: #666666 !important;
	background: #FFFFFF !important;
	border: 1px solid #CCCCCC !important;
	padding: 0 4px !important;
	line-height: 18px !important;
	border-radius: 0 !important;
	letter-spacing: 0 !important;
	white-space: nowrap !important;
}
.kfc-g26-ctrl {
	display: inline-flex;
	align-items: center;
	gap: 3px;
	flex-shrink: 0;
}
.kfc-g26-btn,
.kfc-g26-link {
	font-size: 11px !important;
	line-height: 18px !important;
	padding: 0 4px !important;
	border: 1px solid #CCCCFF !important;
	background: #FFFFFF !important;
	color: #0000CC !important;
	border-radius: 0 !important;
	cursor: pointer !important;
	text-decoration: none !important;
	white-space: nowrap !important;
}
.kfc-g26-btn:hover,
.kfc-g26-link:hover {
	color: #ff8f45 !important;
	border-color: #ff8f45 !important;
	background: #FFFBF4 !important;
	text-decoration: none !important;
}

/* 展开后的原版扁平竞技场 */
.k_g26_arena {
	position: relative !important;
	height: 188px !important;
	background: #FFFBF4 !important;
	border-bottom: 1px solid #DDDDFF !important;
	overflow: hidden !important;
	cursor: pointer !important;
}
.k_g26_wait {
	position: absolute;
	left: 0; top: 0; right: 0; bottom: 0;
	display: none;
	z-index: 30;
}
.k_g26_wait.k_g26_showwait { display: block; }
.k_g26_waitbg {
	display: block;
	width: 100%; height: 100%;
	object-fit: cover;
	object-position: 50% 42%;
}
.k_g26 .k_g26_waitban {
	position: absolute;
	left: 50%; top: 110px;
	transform: translateX(-50%);
	display: flex; align-items: center; justify-content: center;
	padding: 4px 12px;
	font-size: 12px !important;
	font-weight: bold !important;
	letter-spacing: 1px !important;
	text-indent: 0 !important;
	white-space: nowrap;
	color: #151515 !important;
	background: rgba(255, 251, 244, 0.94) !important;
	-webkit-backdrop-filter: none !important;
	backdrop-filter: none !important;
	border: 1px solid #999999 !important;
	border-radius: 0 !important;
	box-shadow: none !important;
	text-shadow: none !important;
}
.k_g26 .k_g26_waitsp {
	width: 14px; height: 14px;
	margin-right: 6px;
}
.k_g26_gfoe {
	position: absolute;
	top: 28px; right: 8px;
	width: 92px; height: 92px;
	object-fit: contain;
	transition: transform .15s ease;
	filter: none !important;
	animation: k26float 3.2s ease-in-out infinite;
}
.k_g26_gself {
	position: absolute;
	left: 8px; bottom: 18px;
	width: 100px; height: 100px;
	object-fit: contain;
	transition: transform .15s ease;
	filter: none !important;
}
@keyframes k26float {
	0%, 100% { transform: translateY(0); }
	50% { transform: translateY(-5px); }
}
.k_g26_grest {
	position: absolute;
	left: 0; top: 0;
	width: 100%; height: 100%;
	object-fit: cover;
	visibility: hidden;
	z-index: 1;
}
.k_g26_tag {
	position: absolute;
	font-size: 11px !important;
	font-weight: bold !important;
	line-height: 16px !important;
	padding: 0 5px !important;
	color: #151515 !important;
	background: rgba(255, 255, 255, 0.92) !important;
	border: 1px solid #CCCCCC !important;
	border-radius: 2px !important;
	z-index: 3;
}
.k_g26_tagf { top: 124px; right: 8px; color: #9191FF !important; border-color: #CCCCFF !important; }
.k_g26_tags { bottom: 2px; left: 10px; color: #3399FF !important; border-color: #CCCCFF !important; }
.k_g26_hp {
	position: absolute;
	height: 12px;
	border-radius: 2px !important;
	background: #EEEEEE !important;
	border: 1px solid #BBBBBB !important;
	overflow: hidden;
	box-shadow: none !important;
}
.k_g26_hpf { top: 8px; left: 8px; right: 110px; }
.k_g26_hps { bottom: 6px; right: 8px; left: 114px; }
.k_g26_hp i {
	display: block;
	height: 100%;
	width: 100%;
	background: #87c387 !important;
	transition: width .4s linear;
}
.k_g26_hpf i { background: #9191FF !important; }
.k_g26_hp i.mid { background: #ff8f45 !important; }
.k_g26_hp i.low { background: #ff6666 !important; }
.k_g26_hp b {
	position: absolute;
	right: 4px; top: 0;
	font-size: 10px;
	font-weight: bold;
	line-height: 12px;
	color: #151515 !important;
	text-shadow: 0 0 2px #FFFFFF !important;
}
.k_g26_lunge_s { transform: translate(14px, -10px) !important; }
.k_g26_lunge_f { transform: translate(-12px, 10px) !important; }
.k_g26_hurt { animation: k26hurt .35s ease; }
@keyframes k26hurt {
	0%, 100% { opacity: 1; }
	35% { opacity: .45; transform: translateX(3px); }
}
.k_g26_float {
	position: absolute;
	font-size: 13px;
	font-weight: bold;
	pointer-events: none;
	z-index: 5;
	animation: k26up .9s ease-out forwards;
}
.k_g26_dmg  { color: #ff0000; text-shadow: 0 1px 0 #FFFFFF; }
.k_g26_crit { color: #CC0000; font-size: 15px; text-shadow: 0 1px 0 #FFFFFF; }
.k_g26_heal { color: #009900; text-shadow: 0 1px 0 #FFFFFF; }
.k_g26_miss { color: #999999; }
@keyframes k26up {
	0%   { opacity: 0; transform: translateY(5px); }
	20%  { opacity: 1; }
	100% { opacity: 0; transform: translateY(-22px); }
}
.k_g26_log {
	min-height: 48px !important;
	padding: 6px 8px !important;
	border-top: none !important;
	background: #FFFFFF !important;
	cursor: pointer !important;
}
.k_g26_li {
	font-size: 11px !important;
	color: #999999 !important;
	line-height: 16px !important;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}
.k_g26_li:first-child { color: #151515 !important; font-weight: bold !important; }
.k_g26_res {
	position: absolute;
	left: 50%; top: 108px;
	min-width: 140px;
	padding: 4px 16px !important;
	text-align: center;
	font-size: 16px !important;
	font-weight: bold !important;
	letter-spacing: 2px !important;
	text-indent: 0 !important;
	color: #151515 !important;
	background: rgba(255, 251, 244, 0.94) !important;
	-webkit-backdrop-filter: none !important;
	backdrop-filter: none !important;
	border: 2px solid #999999 !important;
	border-radius: 3px !important;
	box-shadow: none !important;
	opacity: 0;
	transform: translateX(-50%);
	pointer-events: none;
	text-shadow: none !important;
	z-index: 6;
}
.k_g26_show { opacity: 1 !important; }
.k_g26_win {
	color: #009900 !important;
	background: rgba(238, 255, 238, 0.95) !important;
	border-color: #99CC00 !important;
}
.k_g26_lose {
	color: #ff0000 !important;
	background: rgba(255, 238, 238, 0.95) !important;
	border-color: #FF6666 !important;
}
.k_g26_restb {
	color: #3399FF !important;
	background: rgba(242, 246, 255, 0.95) !important;
	border-color: #9191FF !important;
}
.k_spin {
	width: 14px; height: 14px;
	vertical-align: -2px;
	animation: k_spin_rot .8s linear infinite;
}
@keyframes k_spin_rot {
	from { transform: rotate(0deg); }
	to   { transform: rotate(360deg); }
}

/* ==================== 8. 板块帖子列表页（thread.php） ==================== */
.k_thhead {
	box-sizing: border-box;
	background: #FFFBF4 !important;
	border: 1px solid #CCCCFF !important;
	border-radius: 0 !important;
	padding: 8px 12px 10px !important;
	box-shadow: none !important;
}
.k_thhead_row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.k_thhead_name { flex: 0 0 340px; }
.k_thhead_search { flex: 1 1 auto; overflow: hidden; }
.k_thhead_desc {
	line-height: 24px;
	margin-top: 8px;
	padding: 6px 8px 0;
	border-top: 1px solid #DDDDFF !important;
}
.k_thhead .b_tit5 {
	position: relative;
	font-size: 22px !important;
	font-weight: bold !important;
	color: #3399FF !important;
	line-height: 34px !important;
	letter-spacing: 0 !important;
	padding-bottom: 0 !important;
}
.k_thhead .b_tit5::before,
.k_thhead .b_tit5::after { display: none !important; content: none !important; }
.k_thhead input[type="text"] {
	height: 28px !important;
	line-height: 26px !important;
	padding: 0 6px !important;
	border: 1px solid #CCCCCC !important;
	background: #FFFFFF !important;
	color: #151515 !important;
	box-sizing: border-box !important;
	margin-right: 4px !important;
	border-radius: 0 !important;
}
.k_thhead input[type="text"]:focus {
	outline: none;
	border-color: #999999 !important;
	box-shadow: none !important;
}
.indloginm {
	float: left !important;
	height: 28px !important;
	line-height: 26px !important;
	border: solid #6ba5CF 1px !important;
	padding: 0 15px !important;
	background: #87c3CF !important;
	color: #FFFFFF !important;
	margin-right: -1px !important;
	font-weight: bold !important;
	border-radius: 0 !important;
}
.indloginm:hover {
	background: #94D5CF !important;
	border: solid #87c3CF 1px !important;
}
.k_thchild {
	box-sizing: border-box;
	background: #FFFBF4 !important;
	border: 1px solid #CCCCFF !important;
	border-radius: 0 !important;
	box-shadow: none !important;
	margin-bottom: 0 !important;
}
.k_thchild table { background: #FFFBF4 !important; }
.k_thchild td {
	padding: 4px 10px !important;
	border-bottom: 1px solid #DDDDFF !important;
	background-color: transparent !important;
}
.k_thchild tr:last-child td { border-bottom: none !important; }
.k_thchild tr:hover td { background-color: #F3F3FF !important; }
.k_thchild .b_tit4 a { color: #0000CC !important; border-top: none !important; }
.k_thchild .b_tit4 a:hover { color: #FFCC33 !important; background: #DDDDFF !important; }

.k_thbody {
	box-sizing: border-box;
	background: #FFFBF4 !important;
	border: 1px solid #CCCCFF !important;
	border-radius: 0 !important;
	box-shadow: none !important;
}
.thread1 { background: #FFFBF4 !important; }
.thread1 tr td {
	border-bottom: 1px solid #DDDDFF !important;
	background-color: transparent !important;
	padding: 0 8px !important;
}
.thread1 tr:nth-child(even) td { background-color: transparent !important; }
.thread1 tr:hover td { background-color: #F7F7FF !important; }
.thread1 tr:last-child td { border-bottom: none !important; }
.thread1 td:nth-child(2),
.thread1 td:nth-child(4) { white-space: nowrap; }
.thread1 .threadtit1 { font-size: 13px !important; width: 560px; letter-spacing: 0 !important; }
.thread1 .threadtit1 a { color: #0000CC; }
.thread1 .threadtit1 a:hover { color: #0000CC; text-decoration: underline !important; }
.k_thfoot {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 4px 0;
}
.k_markdot {
	display: inline-block; width: 7px; height: 7px; border-radius: 50%;
	background: #009900; margin-left: 5px; vertical-align: middle;
}
.k_lockdot {
	display: inline-block; width: 7px; height: 7px; border-radius: 50%;
	background: #ff8f45; margin-left: 5px; vertical-align: middle;
}
.k_statusmark { color: #999999; font-size: 12px; margin-left: 5px; }

/* 原版分页 & 发表主题/回复帖子按钮 */
ul.pages {
	display: flex !important;
	flex-wrap: wrap !important;
	align-items: center !important;
	gap: 3px !important;
	margin: 6px 0 !important;
	padding: 0 !important;
	list-style: none !important;
	line-height: 28px !important;
}
ul.pages li {
	float: none !important;
	margin: 0 !important;
	display: flex !important;
	white-space: nowrap !important;
}
ul.pages li a,
.pages a {
	display: inline-block !important;
	line-height: 28px !important;
	padding: 0 10px !important;
	border: 1px solid #DDDDFF !important;
	border-radius: 0 !important;
	background: #FFFFFF !important;
	color: #0000CC !important;
	text-decoration: none !important;
	transition: none !important;
}
ul.pages li a:hover,
.pages a:hover {
	text-decoration: none !important;
	color: #FFCC33 !important;
	background: #DDDDFF !important;
	border-color: #CCCCFF !important;
}
ul.b_tit2 li { float: right; margin-right: 3px; }
ul.b_tit2 a,
ul.b_tit2 a:visited {
	display: block !important;
	color: #3399FF !important;
	background: #FFFFFF !important;
	font-size: 15px !important;
	line-height: 28px !important;
	font-weight: bold !important;
	border: 1px solid #DDDDFF !important;
	border-radius: 0 !important;
	padding: 0 12px !important;
	text-decoration: none !important;
	box-shadow: none !important;
	transition: none !important;
}
ul.b_tit2 a:hover {
	color: #FFCC33 !important;
	background: #EEEEFF !important;
	border-color: #CCCCFF !important;
	text-decoration: none !important;
}
#read_tui { color: #ff7777 !important; }

/* ==================== 9. 帖子阅读页（read.php） ==================== */
.k_rdhead {
	box-sizing: border-box;
	background: #FFFBF4 !important;
	border: 1px solid #CCCCFF !important;
	border-top: 1px solid #CCCCFF !important;
	box-shadow: none !important;
	padding: 10px 16px 12px !important;
}
.k_rdhead_tit {
	font-size: 18px !important;
	font-weight: bold !important;
	color: #151515 !important;
	line-height: 28px !important;
	letter-spacing: 0 !important;
}
.k_rdhead_meta {
	margin-top: 6px;
	padding-top: 6px;
	border-top: 1px solid #DDDDFF !important;
	line-height: 24px;
	font-size: 13px;
	color: #666666 !important;
}
.k_rdforum, .k_rdforum a {
	color: #0000CC !important;
	font-weight: bold;
	font-size: 14px;
}
.k_rdforum a:hover { color: #ff8f45 !important; text-decoration: underline !important; }
.k_rdstat { margin-left: 14px; }
.k_rdnum { color: #151515 !important; font-weight: bold; }
.k_rdfavor {
	display: inline-block;
	margin-left: 14px;
	line-height: 22px;
	height: 22px;
	padding: 0 8px;
	font-size: 12px;
	color: #3399FF !important;
	border: 1px solid #DDDDFF !important;
	background: #FFFFFF !important;
}
.k_rdfavor:hover {
	color: #FFCC33 !important;
	background: #EEEEFF !important;
	text-decoration: none !important;
}
.k_rdhead_row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-top: 8px;
}
.k_rdhead_pages { flex: 1 1 auto; }
.k_rdhead_btns { flex: 0 0 auto; display: flex; align-items: center; gap: 8px; overflow: visible; }
.k_rdhead_admin {
	line-height: 26px;
	font-size: 13px;
	color: #ff0000 !important;
	border-top: 1px dashed #DDDDFF !important;
	margin-top: 8px;
	padding-top: 6px;
}

/* 楼层结构（100% 还原原版：纯白底 #FFFFFF + 环绕发帖人自选等级色阴影 1px 1px 2px 2px） */
/* 预置官方全部 23 种自选等级色纯 CSS 规则，首帧零闪烁，无需等 JS 解析 */
.k_rdfloor:has(.k_flooruser[style*="#009966" i]) { --kfc-floor-color: #009966; }
.k_rdfloor:has(.k_flooruser[style*="#009999" i]) { --kfc-floor-color: #009999; }
.k_rdfloor:has(.k_flooruser[style*="#009CFF" i]) { --kfc-floor-color: #009CFF; }
.k_rdfloor:has(.k_flooruser[style*="#00DDC6" i]) { --kfc-floor-color: #00DDC6; }
.k_rdfloor:has(.k_flooruser[style*="#00FF80" i]) { --kfc-floor-color: #00FF80; }
.k_rdfloor:has(.k_flooruser[style*="#5252CC" i]) { --kfc-floor-color: #5252CC; }
.k_rdfloor:has(.k_flooruser[style*="#5AD465" i]) { --kfc-floor-color: #5AD465; }
.k_rdfloor:has(.k_flooruser[style*="#6161FD" i]) { --kfc-floor-color: #6161FD; }
.k_rdfloor:has(.k_flooruser[style*="#808080" i]) { --kfc-floor-color: #808080; }
.k_rdfloor:has(.k_flooruser[style*="#9966CC" i]) { --kfc-floor-color: #9966CC; }
.k_rdfloor:has(.k_flooruser[style*="#B11CCC" i]) { --kfc-floor-color: #B11CCC; }
.k_rdfloor:has(.k_flooruser[style*="#C68BF9" i]) { --kfc-floor-color: #C68BF9; }
.k_rdfloor:has(.k_flooruser[style*="#CED83C" i]) { --kfc-floor-color: #CED83C; }
.k_rdfloor:has(.k_flooruser[style*="#FBAC8A" i]) { --kfc-floor-color: #FBAC8A; }
.k_rdfloor:has(.k_flooruser[style*="#FF6600" i]) { --kfc-floor-color: #FF6600; }
.k_rdfloor:has(.k_flooruser[style*="#FF696C" i]) { --kfc-floor-color: #FF696C; }
.k_rdfloor:has(.k_flooruser[style*="#FF69FA" i]) { --kfc-floor-color: #FF69FA; }
.k_rdfloor:has(.k_flooruser[style*="#FF8000" i]) { --kfc-floor-color: #FF8000; }
.k_rdfloor:has(.k_flooruser[style*="#FF9999" i]) { --kfc-floor-color: #FF9999; }
.k_rdfloor:has(.k_flooruser[style*="#FF99CC" i]) { --kfc-floor-color: #FF99CC; }
.k_rdfloor:has(.k_flooruser[style*="#FFCC00" i]) { --kfc-floor-color: #FFCC00; }
.k_rdfloor:has(.k_flooruser[style*="#FFCC99" i]) { --kfc-floor-color: #FFCC99; }
.k_rdfloor:has(.k_flooruser[style*="#FFF000" i]) { --kfc-floor-color: #FFF000; }
.readlou { width: 100%; margin-top: 20px !important; }
.k_rdfloor {
	box-sizing: border-box !important;
	width: 100% !important;
	float: none !important;
	background: #FFFFFF !important;
	border: none !important;
	border-radius: 5px !important;
	overflow: visible !important;
	padding: 10px !important;
	box-shadow: 1px 1px 2px 2px var(--kfc-floor-color, #CCCCCC) !important;
	position: relative !important;
}
.k_floorrow {
	display: flex !important;
	align-items: stretch !important;
}
.k_flooruser {
	flex: 0 0 184px !important;
	padding-right: 0 !important;
	border-right: none !important;
	display: flex !important;
	flex-direction: column !important;
}
.k_floormain {
	flex: 1 1 auto !important;
	min-width: 0 !important;
	box-sizing: border-box !important;
	margin-left: 12px !important;
	padding: 10px 14px !important;
	background: #FFFFFF !important;
	border-radius: 5px !important;
	box-shadow: 1px 1px 2px 2px var(--kfc-floor-color, #CCCCCC) !important;
	display: flex !important;
	flex-direction: column !important;
}
.k_rdfloor .readidms {
	width: 180px !important;
	height: auto !important;
	background: transparent !important;
	border: none !important;
	flex: 1 1 auto !important;
	display: flex !important;
	flex-direction: column !important;
}
.k_rdfloor .readidmstop {
	width: 180px !important;
	height: 210px !important;
	flex: 0 0 210px !important;
	line-height: normal !important;
	display: flex !important;
	align-items: center !important;
	justify-content: center !important;
}
.k_rdfloor .readidmstop img {
	max-width: 100% !important;
	max-height: 200px !important;
	height: auto !important;
	border-radius: 0 !important;
	display: block !important;
	margin: 0 auto !important;
}
.k_rdfloor .readidmsbottom {
	width: 180px !important;
	line-height: 24px !important;
	margin-top: 4px !important;
	padding-bottom: 2px !important;
	color: #999999 !important;
	font-weight: 900 !important;
	box-shadow: 0px 1px 2px -1px #999999 !important;
	border-bottom: none !important;
	display: flex !important;
	justify-content: space-between !important;
	align-items: baseline !important;
}
.k_rdfloor .readidmsbottom:first-of-type { margin-top: auto !important; }
.k_rdfloor .k_uidlabel { font-size: 12px !important; color: #999999 !important; font-weight: bold !important; letter-spacing: 0 !important; }
.k_rdfloor .k_uidval {
	color: var(--kfc-floor-color, #353535) !important;
	font-size: 14px !important;
	font-weight: 900 !important;
	text-shadow: 1px 1px 1px #DDDDDD !important;
	text-align: right;
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.k_rdfloor .k_uidlink {
	color: var(--kfc-floor-color, #0000CC) !important;
	font-size: 18px !important;
	font-weight: 900 !important;
	text-shadow: 1px 1px 1px #CCCCCC !important;
}
.k_rdfloor .k_uidlink:hover { color: var(--kfc-floor-color, #ff8f45) !important; text-decoration: none !important; }

.k_floorhead {
	line-height: 31px !important;
	border-bottom: 1px solid #DDDDFF !important;
	padding-bottom: 4px !important;
	margin-bottom: 10px !important;
	color: #666666 !important;
}
.k_rdfloor .k_content {
	font-size: 14px !important;
	line-height: 22px !important;
	letter-spacing: normal !important;
	color: #151515 !important;
}
/* 原版灰色操作按钮（TOP / 看TA / 回复 / 菜单） */
.k_rdfloor .k_floorhead .readcza {
	float: right !important;
	text-align: center !important;
	height: 28px !important;
	line-height: 28px !important;
	width: auto !important;
	min-width: 56px !important;
	padding: 0 10px !important;
	margin: 1px 0 0 8px !important;
	color: #000000 !important;
	background: #DDDDDD !important;
	border: none !important;
	border-radius: 0 !important;
	font-size: 12px !important;
	display: inline-block !important;
	transition: none !important;
}
.k_rdfloor .k_floorhead .readcza:hover,
.k_rdfloor .k_floorhead .readcza.k_menuon {
	text-decoration: none !important;
	color: #ff6666 !important;
	background: #EEEEEE !important;
}
.k_floormenu {
	display: none;
	position: static !important;
	width: 100% !important;
	box-sizing: border-box !important;
	margin: 0 0 8px !important;
	padding: 5px 8px !important;
	text-align: right !important;
	background: #FFFFFF !important;
	border: 1px solid #CCCCFF !important;
	border-radius: 0 !important;
	box-shadow: none !important;
}
.k_floormenu .k_menugrp { display: none !important; }
.k_floormenu .readcza {
	float: none !important;
	display: inline-block !important;
	height: 26px !important;
	line-height: 26px !important;
	width: auto !important;
	padding: 0 12px !important;
	margin: 2px 0 2px 6px !important;
	color: #000000 !important;
	background: #DDDDDD !important;
	border: none !important;
	border-radius: 0 !important;
	font-size: 12px !important;
}
.k_floormenu .readcza:hover {
	color: #ff6666 !important;
	background: #EEEEEE !important;
	text-decoration: none !important;
}
.k_rdfloor fieldset {
	border: 1px solid #CCCCCC !important;
	background: transparent !important;
	border-radius: 0 !important;
	margin: 8px 0;
}
.k_rdfloor fieldset legend {
	color: #353535 !important;
	font-weight: bold;
	padding: 0 4px;
}
.k_rdfloor .k_floorfoot { margin-top: auto; }
.k_rdfloor .k_gjcfs { background: transparent; margin: 0; }

/* ==================== 10. 友情链接 & 全站页脚（还原经典简洁页脚） ==================== */
.kf_flink {
	box-sizing: border-box;
	width: 1200px !important;
	margin: 6px auto 0 !important;
	background: #FFFBF4 !important;
	border: 1px solid #CCCCFF !important;
	border-top: 1px solid #CCCCFF !important;
	box-shadow: none !important;
}
.kf_flink_t {
	display: flex;
	align-items: center;
	height: 30px !important;
	padding: 0 12px !important;
	border-bottom: 1px solid #DDDDFF !important;
	background: #F5F5FF !important;
	font-size: 13px !important;
	font-weight: bold !important;
	color: #3399FF !important;
	letter-spacing: 0 !important;
	text-shadow: none !important;
}
.kf_flink_t::before { display: none !important; content: none !important; }
.kf_flink_t i { display: none !important; }
.kf_flink_b {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	padding: 8px 12px !important;
}
.kf_flink_b a,
.kf_flink_b a.is-in {
	display: inline-block;
	line-height: 24px !important;
	padding: 0 12px !important;
	border: 1px solid #DDDDFF !important;
	background: #FFFFFF !important;
	color: #0000CC !important;
	font-size: 13px !important;
	font-weight: normal !important;
	letter-spacing: 0 !important;
	transition: none !important;
}
.kf_flink_b a:hover,
.kf_flink_b a.is-in:hover {
	background: #EEEEFF !important;
	border-color: #CCCCFF !important;
	color: #ff8f45 !important;
	text-decoration: underline !important;
}

.kf_foot {
	box-sizing: border-box;
	width: 1200px !important;
	margin: 8px auto 16px !important;
	padding: 12px 20px !important;
	background: transparent !important;
	border: none !important;
	border-top: 1px solid #CCCCCC !important;
	box-shadow: none !important;
	text-align: center !important;
}
.kf_foot_tip {
	max-width: 1100px;
	margin: 0 auto;
	font-size: 12px !important;
	line-height: 22px !important;
	color: #333333 !important;
}
.kf_foot_bar {
	display: flex;
	justify-content: center;
	align-items: center;
	flex-wrap: wrap;
	gap: 4px;
	margin-top: 6px !important;
	padding-top: 0 !important;
	border-top: none !important;
}
.kf_foot_lab, .kf_foot_sub { font-size: 12px !important; color: #333333 !important; }
.kf_foot_mail {
	display: inline !important;
	line-height: normal !important;
	padding: 0 !important;
	border: none !important;
	background: transparent !important;
	color: #0000ff !important;
	font-size: 12px !important;
	font-weight: normal !important;
}
.kf_foot_mail:hover {
	background: transparent !important;
	color: #ff8f45 !important;
	text-decoration: underline !important;
}
.kf_foot_meta {
	margin: 4px 0 0 !important;
	font-size: 11px !important;
	color: #999999 !important;
}
.kf_foot_meta:empty { display: none; }

/* ==================== 11. 最新共享页（kf_share.php 覆盖内联青色样式） ==================== */
.kshs_wrap { max-width: 900px !important; margin: 0 auto 20px !important; padding: 0 !important; font-size: 13px !important; color: #151515 !important; }
.kshs_head { background: #F5F5FF !important; border: 1px solid #CCCCFF !important; border-top: 1px solid #CCCCFF !important; padding: 12px 16px !important; }
.kshs_head h1 { font-size: 18px !important; color: #3399FF !important; letter-spacing: 1px !important; text-indent: 0 !important; }
.kshs_head p { color: #666666 !important; letter-spacing: 0 !important; }
.kshs_nav { background: #FFFFFF !important; border: 1px solid #CCCCFF !important; border-top: none !important; padding: 8px !important; }
.kshs_item:hover { background: #F3F3FF !important; }
.kshs_item.kshs_cur { background: #9191FF !important; box-shadow: none !important; }
.kshs_main { border: 1px solid #CCCCFF !important; border-left: 3px solid #3399FF !important; border-radius: 3px !important; color: #3399FF !important; background: #FFFFFF !important; }
.kshs_item.kshs_cur .kshs_main { border-color: #FFFFFF !important; color: #3399FF !important; }
.kshs_sub a { color: #0000CC !important; }
.kshs_item.kshs_cur .kshs_sub, .kshs_item.kshs_cur .kshs_sub a { color: #FFFFFF !important; }
.kshs_body { background: #FFFBF4 !important; border: 1px solid #CCCCFF !important; border-top: none !important; padding: 8px 12px !important; }
.kshs_table th { background: #F5F5FF !important; border-bottom: 1px solid #CCCCFF !important; color: #3399FF !important; }
.kshs_table td { border-bottom: 1px solid #DDDDFF !important; color: #151515 !important; }
.kshs_row:hover td { background: #F3F3FF !important; }
.kshs_table td a { color: #0000CC !important; }
.kshs_table td a:hover { color: #ff8f45 !important; text-decoration: underline !important; }
.kshs_tag { border-radius: 2px !important; }

/* ==================== 12. 其余改版内页结构与原版风格兼容 ==================== */
/* 通用卡片容器（提示/资料/短消息/评分/关键词/收藏/资料修改/进度分/登录/附件） */
.k_msgbox, .k_prf, .k_msg, .k_pf, .k_gjc, .k_fav, .k_pm, .k_lv2_card, .katt_box, .kf_auth_box {
	box-sizing: border-box;
	background: #FFFBF4 !important;
	border: 1px solid #CCCCFF !important;
	border-top: 1px solid #CCCCFF !important;
	border-radius: 0 !important;
	box-shadow: none !important;
	overflow: hidden;
}

/* 操作提示页 showmsg.php */
.k_msgbox { width: 640px; margin: 50px auto 30px; }
.k_msgbox_tit { background: #F5F5FF; border-bottom: 1px solid #CCCCFF; color: #3399FF; font-size: 15px; font-weight: bold; line-height: 36px; height: 36px; text-align: center; }
.k_msgbox_body { display: flex; align-items: center; padding: 14px 20px; }
.k_msgbox_pic { flex: 0 0 auto; width: 140px; }
.k_msgbox_pic img { display: block; width: 100%; height: auto; }
.k_msgbox_txt { flex: 1 1 auto; margin-left: 14px; padding: 12px 16px; font-size: 15px; font-weight: bold; color: #ff0000; background: #FFFFFF; border: 1px solid #DDDDFF; }
.k_msgbox_btns { padding: 0 20px 20px; text-align: center; }
.k_msgbtn { display: inline-block; min-width: 130px; line-height: 34px; height: 34px; padding: 0 16px; margin: 0 6px; font-size: 13px; font-weight: bold; border: 1px solid #CCCCCC; background: #f2f2f2; color: #353535 !important; }
.k_msgbtn:hover { background: #FFFFFF; border-color: #999999; text-decoration: none; }
.k_msgbtn_back { background: #87c3CF; border-color: #6ba5CF; color: #FFFFFF !important; }
.k_msgbtn_back:hover { background: #94D5CF; color: #FFFFFF !important; }

/* 个人资料页 profile.php?action=show */
.k_prf { width: 100%; padding: 16px 20px; margin: 0 auto 24px; }
.k_prf_head { display: flex; align-items: center; gap: 18px; padding-bottom: 14px; border-bottom: 1px solid #DDDDFF; }
.k_prf_avatar { flex: 0 0 auto; width: 140px; height: 200px; display: flex; align-items: center; justify-content: center; background: #FFFFFF; border: 1px solid #DDDDFF; overflow: hidden; }
.k_prf_avatar img { max-width: 138px; max-height: 198px; width: auto; height: auto; }
.k_prf_id { flex: 1 1 auto; min-width: 0; }
.k_prf_name { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 20px; font-weight: bold; color: #151515; }
.k_prf_badge { display: inline-block; font-size: 12px; font-weight: bold; color: #FFFFFF; background: #9191FF; padding: 1px 10px; border-radius: 3px; }
.k_prf_badge_sys { background: #3399FF; }
.k_prf_meta { margin-top: 6px; font-size: 13px; color: #666666; }
.k_prf_ban { margin-top: 8px; font-size: 13px; font-weight: bold; color: #ff0000; background: #FFF5F5; border: 1px solid #FFCCCC; padding: 5px 10px; }
.k_prf_ops { flex: 0 0 auto; width: 140px; display: grid; grid-template-columns: 1fr; gap: 6px; }
.k_prf_btn { display: block; text-align: center; line-height: 28px; height: 28px; font-size: 13px; color: #0000CC; background: #FFFFFF; border: 1px solid #DDDDFF; }
.k_prf_btn:hover { color: #ff8f45; background: #EEEEFF; border-color: #CCCCFF; text-decoration: none; }
.k_prf_sec { margin: 14px 0 8px; font-size: 14px; font-weight: bold; color: #3399FF; padding-left: 8px; border-left: 3px solid #9191FF; }
.k_prf_grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2px 24px; }
.k_prf_item { display: flex; align-items: center; font-size: 13px; line-height: 28px; border-bottom: 1px dashed #DDDDFF; min-width: 0; }
.k_prf_item span { flex: 0 0 92px; color: #999999; }
.k_prf_item b { flex: 1 1 auto; color: #151515; font-weight: normal; word-break: break-all; }
.k_prf_sign { font-size: 13px; color: #353535; line-height: 22px; background: #FFFFFF; border: 1px solid #DDDDFF; padding: 10px 14px; word-break: break-all; }

/* 短消息页 message.php */
.k_msg { width: 100%; margin: 0 auto 12px; }
.k_msg_sub { margin: 10px auto 24px; }
.k_msg_status { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 10px 16px 6px; font-size: 13px; color: #666666; }
.k_msg_sttxt b { color: #3399FF; }
.k_msg_full { color: #ff0000; font-weight: bold; margin-left: 8px; }
.k_msg_bar { flex: 0 0 200px; height: 8px; background: #EEEEEE; border: 1px solid #CCCCCC; overflow: hidden; }
.k_msg_bar_i { height: 100%; background: #87c387; }
.k_msg_bar_i.hot { background: #ff6666; }
.k_msg_tabs { display: flex; gap: 6px; flex-wrap: wrap; padding: 8px 16px 10px; border-bottom: 1px solid #DDDDFF; }
.k_msg_tab { display: inline-block; line-height: 28px; height: 28px; padding: 0 12px; font-size: 13px; color: #0000CC; background: #FFFFFF; border: 1px solid #DDDDFF; }
a.k_msg_tab:hover { color: #ff8f45; background: #EEEEFF; text-decoration: none; }
.k_msg_tab_on { color: #FFFFFF !important; background: #9191FF !important; border-color: #9191FF !important; font-weight: bold; }
.k_msg_tab_danger { color: #ff0000; background: #FFF5F5; border-color: #FFCCCC; }
.k_msg_tbl { width: 100%; border-collapse: collapse; }
.k_msg_tbl th { font-size: 13px; color: #3399FF; font-weight: bold; text-align: center; padding: 8px 6px; background: #F5F5FF; border-bottom: 1px solid #CCCCFF; }
.k_msg_tbl td { padding: 8px 6px; font-size: 13px; color: #151515; text-align: center; border-bottom: 1px solid #DDDDFF; }
.k_msg_tbl tbody tr:hover td { background: #F7F7FF; }
.k_msg_tbl td.tl { text-align: left; padding-left: 12px; }
.k_msg_new { color: #ff0000; font-weight: bold; }
.k_msg_old { color: #999999; }
.k_msg_oprow { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding: 10px 16px; }
.k_msg_ops { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.k_msg_mini { line-height: 24px; height: 24px; padding: 0 10px; font-size: 12px; color: #353535; background: #f2f2f2; border: 1px solid #CCCCCC; cursor: pointer; }
.k_msg_mini:hover { background: #FFFFFF; border-color: #999999; }
.k_msg_read { padding: 14px 18px; }
.k_msg_read_tit { font-size: 17px; font-weight: bold; color: #151515; padding-left: 8px; border-left: 3px solid #9191FF; }
.k_msg_read_meta { margin: 8px 0 0 10px; font-size: 13px; color: #666666; }
.k_msg_read_body { margin: 10px 0 0 10px; background: #FFFFFF; border: 1px solid #DDDDFF; padding: 12px 16px; font-size: 14px; line-height: 24px; min-height: 80px; }
.k_msg_read_ops { margin: 12px 0 0 10px; display: flex; gap: 6px; flex-wrap: wrap; }
.k_msg_form { padding: 14px 18px; }
.k_msg_sec { margin: 0 0 8px; font-size: 14px; font-weight: bold; color: #3399FF; padding-left: 8px; border-left: 3px solid #9191FF; }
.k_msg_frow { display: flex; align-items: flex-start; margin-bottom: 10px; }
.k_msg_frow > span { flex: 0 0 86px; font-size: 13px; font-weight: bold; color: #151515; line-height: 30px; }
.k_msg_frow > div { flex: 1 1 auto; min-width: 0; }
.k_msg_input { width: 100%; max-width: 540px; box-sizing: border-box; height: 30px; line-height: 28px; padding: 0 8px; border: 1px solid #CCCCCC; background: #FFFFFF; }
.k_msg_ta { width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #CCCCCC; background: #FFFFFF; }
.k_msg_submit { display: inline-block; height: 32px; line-height: 30px; padding: 0 22px; margin-left: 8px; font-size: 13px; font-weight: bold; color: #FFFFFF; background: #87c387; border: 1px solid #6ba559; cursor: pointer; }
.k_msg_submit:hover { background: #94D5B7; }

/* 自助评分页 kf_fw_1wkfb.php */
.k_pf { width: 100%; margin: 0 auto 24px; }
.k_pf_head { padding: 12px 16px; border-bottom: 1px solid #DDDDFF; background: #F5F5FF; }
.k_pf_tit { font-size: 17px; font-weight: bold; color: #3399FF; padding-left: 8px; border-left: 3px solid #9191FF; }
.k_pf_tabs { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
.k_pf_tab { display: inline-block; line-height: 26px; height: 26px; padding: 0 12px; font-size: 13px; color: #0000CC; background: #FFFFFF; border: 1px solid #DDDDFF; }
.k_pf_tab:hover { color: #ff8f45; background: #EEEEFF; text-decoration: none; }
.k_pf_tab_on { color: #FFFFFF !important; background: #9191FF !important; border-color: #9191FF !important; font-weight: bold; }
.k_pf_tab_adm { color: #de691c; background: #FFFBF4; border-color: #ff8f45; }
.k_pf_gap { height: 10px; }
.k_pf_tbl { width: 100%; border-collapse: collapse; }
.k_pf_tbl th { font-size: 13px; color: #3399FF; font-weight: bold; text-align: center; padding: 8px 6px; background: #F5F5FF; border-bottom: 1px solid #CCCCFF; }
.k_pf_tbl th.k_pf_th_l { text-align: left; padding-left: 10px; }
.k_pf_tbl td { padding: 8px 10px; font-size: 13px; color: #151515; line-height: 20px; text-align: left; vertical-align: top; border-bottom: 1px solid #DDDDFF; }
.k_pf_tbl tr:hover td { background: #F7F7FF; }
.k_pf_note { color: #666666; background: #FFFFFF; }
.k_pf_hint { color: #ff0000; font-size: 12px; }
.k_pf_step { display: inline-block; font-size: 15px; font-weight: bold; color: #3399FF; padding-left: 8px; border-left: 3px solid #9191FF; }
.k_pf_in, .k_pf_sel { height: 28px; padding: 0 8px; border: 1px solid #CCCCCC; background: #FFFFFF; }
.k_pf_ta { width: 100%; box-sizing: border-box; padding: 8px; border: 1px solid #CCCCCC; background: #FFFFFF; }
.k_pf_act { color: #009900 !important; font-weight: bold; }
.k_pf_act_red { color: #ff0000 !important; font-weight: bold; }
.k_pf_btn_ok { display: inline-block; line-height: 26px; height: 26px; padding: 0 12px; font-size: 13px; font-weight: bold; color: #FFFFFF !important; background: #87c387; border: 1px solid #6ba559; }
.k_pf_btn_no { display: inline-block; line-height: 26px; height: 26px; padding: 0 12px; font-size: 13px; font-weight: bold; color: #FFFFFF !important; background: #ff6666; border: 1px solid #cc4444; }
.k_pf_tag { display: inline-block; font-size: 12px; font-weight: bold; padding: 0 5px; border: 1px solid #CCCCCC; background: #FFFFFF; }
.k_pf_st_score { color: #3399FF; font-weight: bold; }
.k_pf_st_new, .k_pf_st_obj { color: #ff0000; font-weight: bold; }
.k_pf_st_done { color: #009900; font-weight: bold; }
.k_pf_st_none { color: #999999; }
.k_pf_st_wait { color: #0000CC; }
.k_pf_pg td { text-align: center !important; background: #F5F5FF !important; }

/* 关键词页 guanjianci.php */
.k_gjc { width: 100%; margin: 0 auto 24px; }
.k_gjc_head { padding: 12px 16px; background: #F5F5FF; border-bottom: 1px solid #CCCCFF; }
.k_gjc_kw { font-size: 16px; font-weight: bold; color: #151515; }
.k_gjc_kwv { color: #FF60AF; }
.k_gjc_sub { margin-top: 4px; font-size: 12px; color: #666666; }
.k_gjc_tbl { width: 100%; border-collapse: collapse; }
.k_gjc_tbl th { padding: 8px 12px; font-size: 12px; font-weight: bold; color: #3399FF; text-align: left; background: #F5F5FF; border-bottom: 1px solid #CCCCFF; }
.k_gjc_tbl td { padding: 8px 12px; font-size: 13px; border-bottom: 1px solid #DDDDFF; }
.k_gjc_tbl th.k_gjc_c, .k_gjc_tbl td.k_gjc_c { text-align: center; }
.k_gjc_tbl tr.k_gjc_r:hover td { background: #F7F7FF; }
.k_gjc_tag { display: inline-block; padding: 0 6px; font-size: 12px; border: 1px solid #CCCCCC; background: #FFFFFF; }
.k_gjc_tag.t { color: #ff0000; border-color: #FFCCCC; }
.k_gjc_tag.r { color: #009900; border-color: #99CC00; }
.k_gjc_empty { padding: 36px 20px; text-align: center; color: #999999; }

/* 收藏夹 profile.php?action=favor */
.k_fav { width: 100%; margin: 0 auto 24px; }
.k_fav_head { padding: 12px 16px; background: #F5F5FF; border-bottom: 1px solid #CCCCFF; }
.k_fav_tit { font-size: 16px; font-weight: bold; color: #3399FF; }
.k_fav_sub { margin-top: 4px; font-size: 12px; color: #666666; }
.k_fav_body { display: flex; align-items: stretch; }
.k_fav_side { flex: 0 0 210px; width: 210px; box-sizing: border-box; padding: 12px; background: #FFFFFF; border-right: 1px solid #DDDDFF; }
.k_fav_side_t { font-size: 13px; font-weight: bold; color: #3399FF; margin-bottom: 8px; }
.k_fav_cate { margin-bottom: 10px; }
.k_fav_catea { display: block; padding: 5px 8px; margin-bottom: 4px; font-size: 13px; color: #0000CC; background: #FFFBF4; border: 1px solid #DDDDFF; }
.k_fav_catea:hover { color: #ff8f45; background: #EEEEFF; text-decoration: none; }
.k_fav_cater { display: flex; align-items: stretch; }
.k_fav_cater .k_fav_catea { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k_fav_catedel { flex: none; align-self: center; margin: 0 0 4px 6px; font-size: 12px; color: #ff0000; }
.k_fav_addc { display: flex; gap: 4px; }
.k_fav_input { flex: 1; min-width: 0; height: 26px; padding: 0 6px; border: 1px solid #CCCCCC; }
.k_fav_btn { height: 26px; padding: 0 10px; font-size: 12px; color: #353535; background: #f2f2f2; border: 1px solid #CCCCCC; cursor: pointer; }
.k_fav_btnp { color: #FFFFFF; background: #87c3CF; border-color: #6ba5CF; }
.k_fav_main { flex: 1; min-width: 0; }
.k_fav_tbl { width: 100%; border-collapse: collapse; }
.k_fav_tbl th { padding: 8px 12px; font-size: 12px; font-weight: bold; color: #3399FF; text-align: left; background: #F5F5FF; border-bottom: 1px solid #CCCCFF; }
.k_fav_tbl td { padding: 8px 12px; font-size: 13px; border-bottom: 1px solid #DDDDFF; }
.k_fav_tbl tr.k_fav_r:hover td { background: #F7F7FF; }
.k_fav_chk { width: 40px; text-align: center; }
.k_fav_empty { padding: 30px 12px; text-align: center; color: #999999; }
.k_fav_ops { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 10px 12px; font-size: 13px; }
.k_fav_op { display: inline-flex; align-items: center; gap: 4px; cursor: pointer; }
.k_fav_sel { height: 26px; border: 1px solid #CCCCCC; background: #FFFFFF; }

/* 资料修改页 profile.php?action=modify */
.k_pm { width: 100%; margin: 0 auto 24px; }
.k_pm_head { padding: 12px 16px; background: #F5F5FF; border-bottom: 1px solid #CCCCFF; }
.k_pm_tit { font-size: 16px; font-weight: bold; color: #3399FF; }
.k_pm_sub { margin-top: 4px; font-size: 12px; color: #666666; }
.k_pm_sec { padding: 12px 16px 4px; border-bottom: 1px solid #DDDDFF; }
.k_pm_sect { font-size: 13px; font-weight: bold; color: #3399FF; margin-bottom: 10px; padding-left: 8px; border-left: 3px solid #9191FF; }
.k_pm_row { display: flex; align-items: flex-start; margin-bottom: 8px; }
.k_pm_lb { flex: 0 0 140px; font-size: 13px; padding-top: 5px; }
.k_pm_val { flex: 1; min-width: 0; }
.k_pm_input { height: 28px; padding: 0 8px; border: 1px solid #CCCCCC; background: #FFFFFF; vertical-align: middle; }
.k_pm_inputw { width: 100%; max-width: 400px; }
.k_pm_inputxs { width: 54px; text-align: center; }
.k_pm_hint { margin-left: 6px; font-size: 12px; color: #999999; }
.k_pm_hintr { color: #ff0000; font-style: normal; }
.k_pm_warn { margin-bottom: 10px; padding: 6px 10px; font-size: 12px; color: #ff0000; background: #FFF5F5; border: 1px solid #FFCCCC; }
.k_pm_avatar { display: flex; gap: 14px; align-items: flex-start; }
.k_pm_face { width: 100px; border: 1px solid #DDDDFF; background: #FFFFFF; }
.k_pm_upform { flex: 1; min-width: 0; }
.k_pm_upbtn { display: inline-block; padding: 4px 10px; font-size: 12px; font-weight: bold; color: #0000CC; background: #FFFFFF; border: 1px solid #CCCCFF; }
.k_pm_fmt { margin-top: 6px; font-size: 12px; color: #666666; background: #FFFFFF; border: 1px solid #DDDDFF; padding: 5px 8px; }
.k_pm_sel { height: 28px; border: 1px solid #CCCCCC; background: #FFFFFF; }
.k_pm_foot { padding: 12px 16px; background: #F5F5FF; border-top: 1px solid #DDDDFF; }
.k_pm_btn { height: 32px; padding: 0 24px; font-size: 14px; font-weight: bold; color: #FFFFFF; background: #87c387; border: 1px solid #6ba559; cursor: pointer; }

/* 进度分 kf_lv200.php & 排行 game2026_me.php */
.k_lv2_wrap { margin: 6px 0; }
.k_lv2_card { margin: 10px 0; }
.k_lv2_head { padding: 7px 12px; background: #F5F5FF; border-bottom: 1px solid #CCCCFF; font-size: 13px; font-weight: bold; color: #3399FF; }
.k_lv2_head_r { float: right; font-size: 12px; font-weight: normal; color: #999999; }
.k_lv2_body { padding: 10px 12px; }
.k_lv2_score { font-size: 28px; font-weight: bold; color: #009900; }
.k_lv2_tip { font-size: 12px; color: #666666; margin: 5px 0; line-height: 1.7; }
.k_lv2_warn, .k_lv2_cost { color: #ff0000; font-weight: bold; }
.k_lv2_inp { height: 34px; width: 100%; box-sizing: border-box; font-size: 14px; padding: 0 10px; margin: 6px 0; border: 1px solid #CCCCCC; background: #FFFFFF; }
.k_lv2_opt { display: block; position: relative; margin: 6px 0; padding: 8px 10px 8px 32px; border: 1px solid #DDDDFF; background: #FFFFFF; cursor: pointer; }
.k_lv2_opt input[type=radio] { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); margin: 0; }
.k_lv2_btn { display: block; width: 100%; height: 36px; margin-top: 8px; border: 1px solid #6ba559; cursor: pointer; background: #87c387; color: #FFFFFF; font-size: 14px; font-weight: bold; }
.k_lv2_tbl { width: 100%; border-collapse: collapse; font-size: 12px; }
.k_lv2_tbl td { padding: 6px 8px; border-bottom: 1px solid #DDDDFF; }
.k_lv2_tag { display: inline-block; padding: 0 6px; border: 1px solid #CCCCFF; background: #F5F5FF; color: #3399FF; font-size: 11px; }
.k_lv2_rec { margin: 0 0 8px; padding: 8px 10px; border: 1px solid #DDDDFF; border-left: 3px solid #9191FF; background: #FFFFFF; }
.k_lv2_none { padding: 14px; text-align: center; color: #009900; background: #EEFFEE; border: 1px solid #99CC00; }
.k_lv2_cols { display: flex; gap: 12px; flex-wrap: wrap; }
.k_lv2_col { flex: 1 1 240px; min-width: 220px; }
.k_lv2_subtit { font-size: 12px; font-weight: bold; color: #666666; margin: 4px 0 6px; }
.k_lv2_drop { display: block; margin: 6px 0; padding: 8px 12px; border: 1px solid #DDDDFF; background: #FFFFFF; color: #151515; }
.k_lv2_drop:hover { border-color: #ff8f45; color: #ff8f45; text-decoration: none; }
.k_lv2_off { opacity: .45; pointer-events: none; }
.k_lv2_score2 b { color: #009900; font-size: 20px; }
.k_rankrow { display: flex; align-items: center; gap: 10px; padding: 6px 10px; border-bottom: 1px solid #DDDDFF; font-size: 13px; }
.k_rankrow:last-child { border-bottom: none; }
.k_rankrow .k_rk { color: #3399FF; font-weight: bold; min-width: 64px; }
.k_rankrow .k_rname { flex: 1; color: #151515; }
.k_rankrow .k_rsl { color: #999999; }
.k_rankrow.k_rank_me { background: #FFEEFF; }

/* 迎新对战档案页 game2026_me.php（覆盖内联青色样式，统一原版KF风格） */
.k_gme .k_notice { background: #F5F5FF !important; border: 1px solid #CCCCFF !important; color: #3399FF !important; }
.k_gme .k_notice b { color: #0000CC !important; }
.k_gme .card { background: #FFFBF4 !important; border: 1px solid #CCCCFF !important; box-shadow: none !important; }
.k_gme .card_h { background: #F5F5FF !important; border-bottom: 1px solid #DDDDFF !important; }
.k_gme .card_h b { color: #3399FF !important; letter-spacing: 0 !important; }
.k_gme .card_h .sub { color: #999999 !important; }
.k_gme .k_self img { border-radius: 3px !important; border: 1px solid #CCCCFF !important; }
.k_gme .k_selfname { color: #FF60AF !important; }
.k_gme .k_selfsub { color: #666666 !important; }
.k_gme .k_rank { color: #ff8f45 !important; }
.k_gme .k_stat { background: #FFFFFF !important; border: 1px solid #DDDDFF !important; }
.k_gme .k_stat .v { color: #3399FF !important; }
.k_gme .k_stat .t { color: #999999 !important; }
.k_gme .k_tf { border: 1px solid #CCCCCC !important; border-radius: 3px !important; background: #FFFFFF !important; }
.k_gme .k_tf.on { border-color: #FF60AF !important; background: #FFEEFF !important; }
.k_gme .k_tf.on::after { color: #FF60AF !important; }
.k_gme .k_tf.on .nm { color: #FF0080 !important; }
.k_gme .k_pt b, .k_gme .k_help_t, .k_gme .k_rsl { color: #3399FF !important; }
.k_gme .k_rankrow { border-bottom: 1px solid #DDDDFF !important; }
.k_gme .k_rank_me { background: #FFEEFF !important; }
.k_gme .k_rank_me .k_rname { color: #FF0080 !important; }
.k_gme .k_save { background: #87c387 !important; border: 1px solid #6ba559 !important; border-radius: 2px !important; }
.k_gme .k_save:hover { background: #94D5B7 !important; }

/* 附件区 post.php */
.katt_box { padding: 10px 12px; margin-top: 10px; }
.katt_tip { font-size: 12px; line-height: 1.7; color: #3399FF; background: #F5F5FF; border: 1px solid #CCCCFF; padding: 5px 8px; margin-bottom: 8px; }
.katt_list { width: 100%; }
.katt_row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 5px 6px; border-bottom: 1px dashed #DDDDFF; }
.katt_lab { display: inline-block; padding: 1px 8px; background: #F5F5FF; border: 1px solid #CCCCFF; color: #3399FF; font-size: 12px; }
.katt_name { color: #ff0000; font-weight: bold; }
.katt_row .abtn, .katt_row a.abtn { display: inline-block; padding: 1px 8px; border: 1px solid #CCCCFF; color: #0000CC; background: #FFFFFF; font-size: 12px; }

/* 登录/注册页 */
.kf_auth_row { display: grid; grid-template-columns: 300px minmax(0, 1fr); align-items: stretch; gap: 8px; }
.kf_auth_row > .kf_ils { grid-column: 1; float: none; width: 300px; }
.kf_auth_row > .dcol:not(.kf_ils) { grid-column: 2; width: auto !important; }
.kf_auth_box { width: 100%; padding: 14px 12px 18px; }
.kf_auth_box tr:first-child td { border-bottom: 1px solid #CCCCFF; }
.kf_auth_box td.kf_auth_title:first-child { padding: 6px 0; line-height: 32px; font-size: 20px; font-weight: bold; color: #3399FF; }
.kf_auth_box td.kf_auth_title::before { display: none; }
.kf_auth_row .rightbox1 { display: block; float: none; width: 100%; }

/* ==================== 13. 左侧栏自定义背景设置（简洁原版风格，无臆造预设） ==================== */
.kfc-theme-box {
	text-align: left !important;
	line-height: 22px !important;
	padding: 6px 10px 8px !important;
	margin-bottom: 10px !important;
	background: transparent !important;
}
.kfc-theme-title {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 6px;
}
.kfc-theme-title .k_f18 {
	font-size: 16px !important;
	color: #CCCCCC !important;
	font-weight: bolder !important;
}
.kfc-theme-actions {
	display: inline-flex;
	gap: 4px;
}
.kfc-custom-panel {
	display: none;
	margin-top: 6px;
	padding: 6px;
	border: 1px solid #CCCCCC;
	background: #F5F5F5;
	font-size: 12px;
	color: #353535;
}
.kfc-custom-panel.kfc-open {
	display: block;
}
.kfc-custom-row {
	display: flex;
	align-items: center;
	gap: 4px;
	margin-bottom: 5px;
}
.kfc-custom-row:last-child { margin-bottom: 0; }
.kfc-custom-row label {
	flex: 0 0 54px;
	font-size: 11px;
	color: #555555;
}
.kfc-custom-row input[type="text"],
.kfc-custom-row select {
	flex: 1 1 auto;
	min-width: 0;
	height: 24px;
	line-height: 22px;
	padding: 0 5px;
	font-size: 11px;
	border: 1px solid #CCCCCC;
	background: #FFFFFF;
	color: #151515;
	box-sizing: border-box;
}
.kfc-custom-row input[type="color"] {
	width: 34px;
	height: 24px;
	padding: 1px;
	border: 1px solid #CCCCCC;
	background: #FFFFFF;
	cursor: pointer;
}
.kfc-custom-row input[type="range"] {
	flex: 1 1 auto;
	min-width: 0;
	margin: 0;
}
.kfc-custom-val {
	flex: 0 0 32px;
	text-align: right;
	font-size: 11px;
	color: #666666;
}
.kfc-mini-btn {
	height: 24px;
	line-height: 22px;
	padding: 0 7px;
	font-size: 11px;
	border: 1px solid #CCCCCC;
	background: #FFFFFF;
	color: #353535;
	cursor: pointer;
	white-space: nowrap;
}
.kfc-mini-btn:hover {
	border-color: #999999;
	background: #EEEEEE;
	color: #000000;
}
.kfc-mini-btn.kfc-primary {
	border-color: #6ba5CF;
	background: #87c3CF;
	color: #FFFFFF;
	font-weight: bold;
}
.kfc-mini-btn.kfc-primary:hover {
	background: #94D5CF;
}
.kfc-custom-tip {
	font-size: 11px;
	color: #777777;
	line-height: 16px;
	margin-top: 3px;
}

/* ==================== 14. 集成 KFOnline 助手组件样式（原版 KF 风格） ==================== */
/* 顶部导航栏滚动吸顶 */
.kfc-nav-fixed {
	position: fixed !important;
	top: 0 !important;
	left: 50% !important;
	transform: translateX(-50%) !important;
	width: 1200px !important;
	z-index: 9999 !important;
	margin-bottom: 0 !important;
}
.kfc-nav-spacer {
	height: 50px;
	width: 1200px;
}
/* 首页帖子直达末页小按钮 */
.indexlbtc { position: relative; }
.indexlbtc:has(.kfc-kfol-end) .indexlbtc_t { width: 508px !important; }
.indexlbtc:has(.kfc-kfol-end) .indexlbtc_s { width: 92px !important; text-align: right !important; padding-right: 4px !important; box-sizing: border-box !important; }
html .kf_idx .indexlbtc a.kfc-kfol-end,
html .indexlbtc a.kfc-kfol-end {
	position: absolute !important;
	right: 16px !important;
	top: 9px !important;
	width: 18px !important;
	height: 18px !important;
	line-height: 18px !important;
	padding: 0 !important;
	margin: 0 !important;
	display: inline-block !important;
	text-align: center !important;
	font-size: 11px !important;
	font-weight: normal !important;
	letter-spacing: 0 !important;
	color: #999999 !important;
	background: #FFFFFF !important;
	border: 1px solid #DDDDFF !important;
	border-radius: 2px !important;
	box-shadow: none !important;
	opacity: 0.78;
}
html .kf_idx .indexlbtc a.kfc-kfol-end:hover,
html .indexlbtc a.kfc-kfol-end:hover {
	color: #ff8f45 !important;
	border-color: #ff8f45 !important;
	background: #FFFBF4 !important;
	opacity: 1;
	text-decoration: none !important;
}
/* 版块页今日新帖高亮 & 快捷页码 */
.kfc-kfol-today { color: #FF0080 !important; font-weight: bold !important; }
.kfc-kfol-tpages { margin-left: 6px; font-size: 11px; color: #999999; }
.kfc-kfol-tpages a { color: #666699 !important; margin: 0 2px; }
.kfc-kfol-tpages a:hover { color: #ff8f45 !important; text-decoration: underline !important; }
/* 帖子页楼层直达链接 / 电梯 / 多引 / 复制代码 / 关注高亮 / 备注 */
.kfc-kfol-floorlink { color: #151515 !important; cursor: pointer; text-decoration: none !important; }
.kfc-kfol-floorlink:hover { color: #FF60AF !important; text-decoration: underline !important; }
.kfc-kfol-goto {
	display: inline-flex;
	align-items: center;
	gap: 3px;
	margin-right: 4px;
	line-height: 28px;
	font-size: 12px;
	color: #353535;
}
.kfc-kfol-goto input {
	width: 42px;
	height: 22px;
	line-height: 20px;
	padding: 0 4px;
	text-align: center;
	border: 1px solid #CCCCCC;
	background: #FFFFFF;
	font-size: 12px;
	vertical-align: middle;
}
.kfc-kfol-goto button {
	height: 24px;
	line-height: 22px;
	padding: 0 6px;
	margin-left: 2px;
	border: 1px solid #DDDDFF;
	background: #FFFFFF;
	color: #3399FF;
	font-size: 12px;
	font-weight: bold;
	cursor: pointer;
	vertical-align: middle;
}
.kfc-kfol-goto button:hover { background: #EEEEFF; color: #ff8f45; }
.kfc-kfol-mq-chk {
	float: right;
	height: 28px;
	line-height: 28px;
	margin: 1px 0 0 8px;
	padding: 0 6px;
	background: #F5F5FF;
	border: 1px solid #DDDDFF;
	font-size: 12px;
	color: #3399FF;
	cursor: pointer;
	user-select: none;
}
.kfc-kfol-mq-chk input { vertical-align: -2px; margin-right: 3px; }
.kfc-kfol-mqbar {
	position: fixed;
	right: 20px;
	bottom: 20px;
	z-index: 9998;
	background: #FFFFFF;
	border: 2px solid #9191FF;
	padding: 8px 12px;
	box-shadow: 2px 2px 6px rgba(0, 0, 0, 0.18);
	font-size: 12px;
	color: #151515;
	display: none;
	align-items: center;
	gap: 8px;
}
.kfc-kfol-mqbar.kfc-show { display: flex; }
.kfc-kfol-copycode {
	margin-left: 8px;
	font-size: 11px;
	font-weight: normal;
	color: #0000CC !important;
	cursor: pointer;
}
.kfc-kfol-copycode:hover { color: #ff8f45 !important; }
.kfc-kfol-memo {
	display: inline-block;
	margin-left: 4px;
	padding: 0 4px;
	font-size: 11px;
	font-weight: normal;
	color: #666666;
	background: #FFFBF4;
	border: 1px solid #CCCCCC;
}
.kfc-kfol-follow {
	box-shadow: 0 0 4px 2px #ff8f45 !important;
}
.kfc-kfol-blocked {
	display: none !important;
}
/* 轻提示条 */
.kfc-kfol-toast {
	position: fixed;
	top: 52px;
	right: 20px;
	z-index: 10002;
	max-width: 340px;
	padding: 8px 14px;
	background: #FFFBF4;
	border: 2px solid #9191FF;
	color: #151515;
	font-size: 12px;
	line-height: 18px;
	box-shadow: 2px 2px 6px rgba(0, 0, 0, 0.2);
}
/* 经典风格 KFOnline 助手设置弹窗 */
.kfc-kfol-mask {
	position: fixed;
	inset: 0;
	z-index: 10000;
	background: rgba(0, 0, 0, 0.35);
	display: flex;
	align-items: center;
	justify-content: center;
}
.kfc-kfol-dlg {
	width: 560px;
	max-width: 94vw;
	max-height: 86vh;
	background: #FFFBF4;
	border: 2px solid #9191FF;
	box-shadow: 2px 3px 10px rgba(0, 0, 0, 0.3);
	display: flex;
	flex-direction: column;
	color: #151515;
	font-size: 12px;
}
.kfc-kfol-dlg-h {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 8px 12px;
	background: #F5F5FF;
	border-bottom: 1px solid #CCCCFF;
	font-size: 14px;
	font-weight: bold;
	color: #3399FF;
}
.kfc-kfol-dlg-b {
	padding: 10px 14px;
	overflow-y: auto;
	line-height: 22px;
}
.kfc-kfol-dlg-b fieldset {
	border: 1px solid #CCCCFF;
	padding: 6px 10px 8px;
	margin: 0 0 10px;
	background: #FFFFFF;
}
.kfc-kfol-dlg-b legend {
	font-weight: bold;
	color: #3399FF;
	padding: 0 5px;
}
.kfc-kfol-opt {
	display: inline-flex;
	align-items: center;
	gap: 4px;
	width: 48%;
	margin: 2px 0;
	cursor: pointer;
	vertical-align: top;
}
.kfc-kfol-opt input[type="checkbox"] { margin: 0; }
.kfc-kfol-inp-row {
	display: flex;
	align-items: center;
	gap: 6px;
	margin: 4px 0;
}
.kfc-kfol-inp-row label { flex: 0 0 115px; color: #353535; }
.kfc-kfol-inp-row input[type="text"],
.kfc-kfol-inp-row input[type="number"],
.kfc-kfol-inp-row textarea {
	flex: 1 1 auto;
	padding: 3px 6px;
	border: 1px solid #CCCCCC;
	background: #FFFFFF;
	font-size: 12px;
	font-family: inherit;
}
.kfc-kfol-dlg-f {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 8px 12px;
	background: #F5F5FF;
	border-top: 1px solid #CCCCFF;
}
`;

	/* =========================================================================
	 * 一点五、自定义背景 CSS 生成器（document-start 即刻生效，零闪烁）
	 * ========================================================================= */
	function escapeCssUrl(url) {
		var s = String(url || '');
		if (s.indexOf('data:image/') === 0 && s.indexOf('"') === -1 && s.indexOf('\\') === -1) return s;
		return s.replace(/["\\\n\r]/g, function (ch) {
			return '\\' + ch.charCodeAt(0).toString(16) + ' ';
		});
	}

	function buildThemeCss(theme) {
		var hasCustomImg = !!theme.customUrl;
		var customColor = theme.customColor || '#FFFBF4';
		var hasCustomFont = KFOL_ENABLED && KFOL_CFG.threadFontSize && KFOL_CFG.threadFontSize >= 10;
		if (!hasCustomImg && customColor.toUpperCase() === '#FFFBF4' && !hasCustomFont) {
			return '';
		}

		var css = [];
		var bgImage = hasCustomImg ? ('url("' + escapeCssUrl(theme.customUrl) + '")') : 'none';
		var bgSize = 'cover';
		var bgPos = 'center center';
		var bgRepeat = 'no-repeat';
		var bgAttach = 'fixed';

		if (hasCustomImg) {
			if (theme.bgMode === 'contain') {
				bgSize = 'contain'; bgPos = 'center center'; bgRepeat = 'no-repeat'; bgAttach = 'fixed';
			} else if (theme.bgMode === 'repeat') {
				bgSize = 'auto'; bgPos = 'left top'; bgRepeat = 'repeat'; bgAttach = 'scroll';
			} else if (theme.bgMode === 'top') {
				bgSize = 'auto'; bgPos = 'center top'; bgRepeat = 'no-repeat'; bgAttach = 'fixed';
			}
		}

		if (hasCustomImg) {
			css.push(
				':root, html:root {' +
					'background-color: ' + customColor + ' !important;' +
					'background-image: ' + bgImage + ' !important;' +
					'background-size: ' + bgSize + ' !important;' +
					'background-position: ' + bgPos + ' !important;' +
					'background-repeat: ' + bgRepeat + ' !important;' +
					'background-attachment: ' + bgAttach + ' !important;' +
				'}' +
				'html:root body {' +
					'background: transparent !important;' +
					'background-color: transparent !important;' +
					'background-image: none !important;' +
				'}'
			);
		} else if (customColor.toUpperCase() !== '#FFFBF4') {
			css.push(
				':root, html:root, html:root body {' +
					'background: ' + customColor + ' !important;' +
					'background-color: ' + customColor + ' !important;' +
					'background-image: none !important;' +
				'}'
			);
		}

		var dimAlpha = Math.max(0, Math.min(80, Number(theme.bgDim) || 0)) / 100;
		if (hasCustomImg && dimAlpha > 0) {
			css.push(
				'body::before {' +
					'content: ""; position: fixed; inset: 0; pointer-events: none; z-index: 0;' +
					'background: rgba(255, 251, 244, ' + dimAlpha.toFixed(2) + ');' +
				'}' +
				'#alldiv { position: relative; z-index: 1; }'
			);
		}

		if (hasCustomImg) {
			// 自定义背景图时，整个 1200px 主体区域 #alldiv 近乎不透明（默认 96%），避免背景从栏间/行间透出影响阅读
			var pAlpha = Math.max(80, Math.min(100, Number(theme.panelOpacity != null ? theme.panelOpacity : 96))) / 100;
			var mainBg = 'rgba(255, 251, 244, ' + pAlpha.toFixed(2) + ')';
			css.push(
				'html #alldiv {' +
					'background-color: ' + mainBg + ' !important;' +
					'min-height: 100vh !important;' +
					'padding: 0 6px 12px !important;' +
					'box-sizing: content-box !important;' +
					'box-shadow: 0 0 12px rgba(0, 0, 0, 0.14) !important;' +
				'}' +
				'.k_rdfloor, .k_floormain { background-color: #FFFFFF !important; }'
			);
		}

		if (hasCustomFont) {
			css.push('.k_rdfloor .k_content { font-size: ' + KFOL_CFG.threadFontSize + 'px !important; line-height: 1.65 !important; }');
		}

		return css.join('\n');
	}

	function applyTheme(theme) {
		CURRENT_THEME = Object.assign({}, DEFAULT_THEME, theme || {});
		var nextCss = buildThemeCss(CURRENT_THEME);
		var style = document.getElementById('kf-classic-theme-css');
		if (!style) {
			// 首次无自定义背景时无需额外创建空 style 节点；一旦需要或已存在则原地更新，绝不迁移节点防闪烁
			if (!nextCss) return true;
			var target = document.documentElement || document.head;
			if (!target) return false;
			style = document.createElement('style');
			style.id = 'kf-classic-theme-css';
			style.textContent = nextCss;
			target.appendChild(style);
			return true;
		}
		if (style.textContent !== nextCss) {
			style.textContent = nextCss;
		}
		return true;
	}

	/* =========================================================================
	 * 二、纯同步一次性注入原版样式（弃用 MV3 下可能异步延迟的 GM_addStyle，彻底消除首帧闪烁）
	 * ========================================================================= */
	var baseStyleInjected = false;
	function injectStyle() {
		var root = document.documentElement;
		if (!root) return false;
		// 尽早锁定根元素底色，防止首帧闪白或闪新版卡其灰
		var initBg = CURRENT_THEME.customColor || '#FFFBF4';
		if (root.style.backgroundColor !== initBg) {
			root.style.backgroundColor = initBg;
		}
		if (!baseStyleInjected) {
			if (document.getElementById('kf-classic-restore-css')) {
				baseStyleInjected = true;
			} else {
				var style = document.createElement('style');
				style.id = 'kf-classic-restore-css';
				style.textContent = CLASSIC_CSS;
				root.appendChild(style);
				baseStyleInjected = true;
			}
			// 远端自定义背景图在 document-start 立刻发出预加载，加速跨页缓存解码，减少导航闪烁
			if (CURRENT_THEME.customUrl && /^https?:\/\//i.test(CURRENT_THEME.customUrl) && !document.getElementById('kf-classic-bg-preload')) {
				var preload = document.createElement('link');
				preload.id = 'kf-classic-bg-preload';
				preload.rel = 'preload';
				preload.as = 'image';
				preload.href = CURRENT_THEME.customUrl;
				root.appendChild(preload);
			}
		}
		applyTheme(CURRENT_THEME);
		return true;
	}

	function disableBeautifyLink(node) {
		if (!node || node.nodeType !== 1) return;
		if (node.tagName === 'LINK') {
			var href = node.getAttribute('href') || '';
			if (href.indexOf('kfbeautify.css') !== -1) {
				node.disabled = true;
				node.media = 'not all';
				node.removeAttribute('href');
				if (node.parentNode) {
					node.parentNode.removeChild(node);
				}
			}
		}
	}

	function disableBeautifyStyleSheets() {
		try {
			var sheets = document.styleSheets;
			for (var i = 0; i < sheets.length; i++) {
				if (sheets[i].href && sheets[i].href.indexOf('kfbeautify.css') !== -1) {
					sheets[i].disabled = true;
				}
			}
		} catch (e) {}
		try {
			var links = document.querySelectorAll('link[href*="kfbeautify.css"]');
			for (var j = 0; j < links.length; j++) {
				disableBeautifyLink(links[j]);
			}
		} catch (e) {}
	}

	function cleanBeautifyEffects(root) {
		if (!root || root.nodeType !== 1) return;

		// 1. 立即禁用并移除 kfbeautify.css（及尚未执行的 kfbeautify.js）
		if (root.tagName === 'LINK') {
			disableBeautifyLink(root);
			return;
		}
		if (root.tagName === 'SCRIPT') {
			var src = root.getAttribute('src') || '';
			if (src.indexOf('kfbeautify.js') !== -1) {
				root.type = 'javascript/blocked';
				if (root.parentNode) root.parentNode.removeChild(root);
			}
			return;
		}
		if (root.querySelectorAll) {
			var links = root.querySelectorAll('link[href*="kfbeautify.css"]');
			for (var i = 0; i < links.length; i++) disableBeautifyLink(links[i]);

			// 2. 提取发帖人自选等级色（兜底非标准颜色或不支持 :has() 的浏览器）
			if (root.classList && root.classList.contains('k_flooruser')) {
				restoreFloorColor(root.closest('.k_rdfloor'));
			}
			var floors = root.classList && root.classList.contains('k_rdfloor')
				? [root]
				: root.querySelectorAll('.k_rdfloor');
			for (var f = 0; f < floors.length; f++) {
				restoreFloorColor(floors[f]);
			}

			// 3. 首页神秘等级块整块可点击跳转 kf_growup.php
			var smCard = root.classList && root.classList.contains('ind_smcard')
				? root
				: root.querySelector('.ind_smcard');
			if (smCard && smCard.dataset.kfcBound !== '1') {
				smCard.dataset.kfcBound = '1';
				smCard.addEventListener('click', function (e) {
					if (e.target && e.target.closest && e.target.closest('a')) return;
					var link = smCard.querySelector('a.ind_sm_foot');
					if (link && link.href) window.location.href = link.href;
				});
			}

			// 4. 若开启内建 KFOnline，则在 HTML 流式解析期间提前挂载导航与首页末页按钮，避免 DOMContentLoaded 时布局跳动闪烁
			if (KFOL_ENABLED) {
				if (KFOL_CFG.fastNavMenu) {
					// 等 #kf_topuser 或 .topmenuo6 出现时，说明 .topmenuo1 内 8 个原导航项已全部解析完毕，再追加到末尾
					if (root.id === 'kf_topuser' || (root.classList && root.classList.contains('topmenuo6')) || root.querySelector('#kf_topuser, .topmenuo6')) {
						var navUl = document.querySelector('.topmenuo1');
						if (navUl) mountFastNavMenu(navUl);
					}
				}
				if (KFOL_CFG.homeFastGotoEnd && (location.pathname === '/' || location.pathname === '/index.php')) {
					if (root.tagName === 'A' && root.parentNode && root.parentNode.classList && root.parentNode.classList.contains('indexlbtc')) {
						enhanceIndexRow(root.parentNode);
					} else {
						var idxRows = (root.classList && root.classList.contains('indexlbtc'))
							? [root]
							: root.querySelectorAll('.indexlbtc');
						for (var r = 0; r < idxRows.length; r++) enhanceIndexRow(idxRows[r]);
					}
				}
				if (KFOL_CFG.fastGotoFloor && location.pathname === '/read.php') {
					var btnsHost = (root.classList && root.classList.contains('k_rdhead_btns'))
						? root
						: root.querySelector('.k_rdhead_btns');
					if (btnsHost) mountGotoFloorBox(btnsHost);
				}
				if (location.pathname === '/thread.php') {
					if (root.tagName === 'TR' && root.closest && root.closest('.thread1')) {
						enhanceThreadRow(root);
					} else if (root.tagName === 'TD' && root.parentNode && root.parentNode.tagName === 'TR' && root.closest && root.closest('.thread1')) {
						enhanceThreadRow(root.parentNode);
					} else {
						var trs = root.querySelectorAll('.thread1 tr');
						for (var t = 0; t < trs.length; t++) enhanceThreadRow(trs[t]);
					}
				}
			}
		}

		// 5. 标记顶部导航行，兼容不支持 CSS :has() 的旧版浏览器
		var topmenu = root.querySelector ? root.querySelector('.topmenuo') : null;
		if (topmenu) {
			var navRow = topmenu.closest('#alldiv > .drow');
			if (navRow) navRow.classList.add('kfc-navrow');
		}

		// 6. 捕获并改造新版首页小游戏 #k_g26
		var g26 = root.id === 'k_g26' ? root : (root.querySelector ? root.querySelector('#k_g26') : null);
		if (g26) enhanceGame2026(g26);

		// 7. 左侧栏 (.kf_ils) 注入自定义背景设置条
		var ils = root.classList && root.classList.contains('kf_ils')
			? root
			: (root.querySelector ? root.querySelector('.kf_ils') : null);
		if (ils) mountThemePanel(ils);
	}

	/* =========================================================================
	 * 三点五、原版左侧栏背景图与样式选择器（还原 .rightbox2 三列格子 + 自定义背景）
	 * ========================================================================= */
	function compressLocalImage(file, cb) {
		var reader = new FileReader();
		reader.onload = function () {
			var dataUrl = reader.result;
			// 小于 1.2MB 直接使用原图保留无损画质
			if (!dataUrl || file.size <= 1.2 * 1024 * 1024) {
				cb(dataUrl, null);
				return;
			}
			var img = new Image();
			img.onload = function () {
				var maxDim = 1920;
				var w = img.naturalWidth || img.width;
				var h = img.naturalHeight || img.height;
				if (w > maxDim || h > maxDim) {
					var ratio = Math.min(maxDim / w, maxDim / h);
					w = Math.round(w * ratio);
					h = Math.round(h * ratio);
				}
				var canvas = document.createElement('canvas');
				canvas.width = w;
				canvas.height = h;
				var ctx = canvas.getContext('2d');
				ctx.drawImage(img, 0, 0, w, h);
				try {
					var compressed = canvas.toDataURL('image/jpeg', 0.85);
					cb(compressed, null);
				} catch (e) {
					cb(dataUrl, null);
				}
			};
			img.onerror = function () { cb(null, '图片解析失败'); };
			img.src = dataUrl;
		};
		reader.onerror = function () { cb(null, '读取本地文件失败'); };
		reader.readAsDataURL(file);
	}

	function mountThemePanel(ils) {
		if (!ils || ils.querySelector('#kfc-theme-box')) return;

		var box = document.createElement('div');
		box.id = 'kfc-theme-box';
		box.className = 'rightboxa kfc-theme-box';

		box.innerHTML =
			'<div class="kfc-theme-title">' +
				'<span class="k_f18">自定义背景</span>' +
				'<span class="kfc-theme-actions">' +
					'<button type="button" class="kfc-mini-btn" id="kfc-toggle-custom">展开设置</button>' +
					'<button type="button" class="kfc-mini-btn" id="kfc-reset-bg">恢复默认</button>' +
				'</span>' +
			'</div>' +
			'<div class="kfc-custom-panel" id="kfc-custom-panel">' +
				'<div class="kfc-custom-row">' +
					'<label for="kfc-bg-url">图片链接</label>' +
					'<input type="text" id="kfc-bg-url" placeholder="输入 https://... 图片地址">' +
					'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-apply-url">应用</button>' +
				'</div>' +
				'<div class="kfc-custom-row">' +
					'<label>本地图片</label>' +
					'<input type="file" id="kfc-bg-file" accept="image/*" style="display:none;">' +
					'<button type="button" class="kfc-mini-btn" id="kfc-pick-file">选择本地图片…</button>' +
					'<button type="button" class="kfc-mini-btn" id="kfc-clear-img">清除图片</button>' +
				'</div>' +
				'<div class="kfc-custom-row">' +
					'<label for="kfc-bg-color">背景底色</label>' +
					'<input type="color" id="kfc-bg-color" value="#FFFBF4">' +
					'<select id="kfc-bg-mode" title="背景图铺放方式">' +
						'<option value="cover">铺满固定</option>' +
						'<option value="contain">完整居中</option>' +
						'<option value="repeat">平铺重复</option>' +
						'<option value="top">顶部居中</option>' +
					'</select>' +
				'</div>' +
				'<div class="kfc-custom-row">' +
					'<label for="kfc-bg-dim">背景柔化</label>' +
					'<input type="range" id="kfc-bg-dim" min="0" max="80" step="5">' +
					'<span class="kfc-custom-val" id="kfc-bg-dim-val">15%</span>' +
				'</div>' +
				'<div class="kfc-custom-row">' +
					'<label for="kfc-panel-op">主体不透</label>' +
					'<input type="range" id="kfc-panel-op" min="80" max="100" step="1">' +
					'<span class="kfc-custom-val" id="kfc-panel-op-val">96%</span>' +
				'</div>' +
				'<div class="kfc-custom-tip" id="kfc-custom-tip">支持图片 URL 或本地上传，自动保存并在全站生效。</div>' +
			'</div>';

		ils.appendChild(box);

		var customPanel = box.querySelector('#kfc-custom-panel');
		var toggleCustomBtn = box.querySelector('#kfc-toggle-custom');
		var resetBgBtn = box.querySelector('#kfc-reset-bg');
		var urlInput = box.querySelector('#kfc-bg-url');
		var applyUrlBtn = box.querySelector('#kfc-apply-url');
		var fileInput = box.querySelector('#kfc-bg-file');
		var pickFileBtn = box.querySelector('#kfc-pick-file');
		var clearImgBtn = box.querySelector('#kfc-clear-img');
		var colorInput = box.querySelector('#kfc-bg-color');
		var modeSelect = box.querySelector('#kfc-bg-mode');
		var dimRange = box.querySelector('#kfc-bg-dim');
		var dimVal = box.querySelector('#kfc-bg-dim-val');
		var opRange = box.querySelector('#kfc-panel-op');
		var opVal = box.querySelector('#kfc-panel-op-val');
		var tipEl = box.querySelector('#kfc-custom-tip');

		function syncUI() {
			var opened = customPanel.classList.contains('kfc-open');
			toggleCustomBtn.textContent = opened ? '收起' : '展开设置';
			urlInput.value = (CURRENT_THEME.customUrl && CURRENT_THEME.customUrl.indexOf('data:') !== 0)
				? CURRENT_THEME.customUrl
				: '';
			urlInput.placeholder = (CURRENT_THEME.customUrl && CURRENT_THEME.customUrl.indexOf('data:') === 0)
				? '当前已使用本地上传背景图'
				: '输入 https://... 图片地址';
			colorInput.value = CURRENT_THEME.customColor || '#FFFBF4';
			modeSelect.value = CURRENT_THEME.bgMode || 'cover';
			dimRange.value = String(CURRENT_THEME.bgDim != null ? CURRENT_THEME.bgDim : 10);
			dimVal.textContent = dimRange.value + '%';
			opRange.value = String(CURRENT_THEME.panelOpacity != null ? CURRENT_THEME.panelOpacity : 96);
			opVal.textContent = opRange.value + '%';
		}

		function updateAndSave(patch, msg) {
			var next = Object.assign({}, CURRENT_THEME, patch);
			applyTheme(next);
			saveTheme(CURRENT_THEME);
			syncUI();
			if (msg && tipEl) tipEl.textContent = msg;
		}

		toggleCustomBtn.addEventListener('click', function () {
			customPanel.classList.toggle('kfc-open');
			syncUI();
		});

		resetBgBtn.addEventListener('click', function () {
			updateAndSave(Object.assign({}, DEFAULT_THEME), '已恢复原版默认背景（#FFFBF4）。');
		});

		applyUrlBtn.addEventListener('click', function () {
			var val = (urlInput.value || '').trim();
			if (!val) {
				updateAndSave({ customUrl: '' }, '已清除背景图，当前使用纯色背景。');
				return;
			}
			if (!/^(https?:\/\/|data:image\/)/i.test(val)) {
				tipEl.textContent = '请输入以 http:// 或 https:// 开头的有效图片地址。';
				return;
			}
			updateAndSave({ customUrl: val }, '已应用自定义背景图并保存。');
		});

		urlInput.addEventListener('keydown', function (e) {
			if (e.key === 'Enter') {
				e.preventDefault();
				applyUrlBtn.click();
			}
		});

		pickFileBtn.addEventListener('click', function () {
			fileInput.click();
		});

		fileInput.addEventListener('change', function () {
			var file = fileInput.files && fileInput.files[0];
			if (!file) return;
			tipEl.textContent = '正在处理本地图片…';
			compressLocalImage(file, function (dataUrl, err) {
				if (err || !dataUrl) {
					tipEl.textContent = err || '图片处理失败';
					return;
				}
				updateAndSave({ customUrl: dataUrl }, '已应用本地背景图（' + file.name + '）并保存。');
			});
			fileInput.value = '';
		});

		clearImgBtn.addEventListener('click', function () {
			updateAndSave({ customUrl: '' }, '已清除自定义背景图。');
		});

		colorInput.addEventListener('input', function () {
			updateAndSave({ customColor: colorInput.value });
		});

		modeSelect.addEventListener('change', function () {
			updateAndSave({ bgMode: modeSelect.value });
		});

		dimRange.addEventListener('input', function () {
			dimVal.textContent = dimRange.value + '%';
			updateAndSave({ bgDim: Number(dimRange.value) });
		});

		opRange.addEventListener('input', function () {
			opVal.textContent = opRange.value + '%';
			updateAndSave({ panelOpacity: Number(opRange.value) });
		});

		syncUI();
	}

	/* =========================================================================
	 * 二点五、帖子页楼层自选等级色提取与还原
	 *   新版把发帖人的自选等级色放在 .k_flooruser 的 inline style="border-right:1px #XXXXXX solid;"
	 *   这里直接读取该精确颜色，写入 --kfc-floor-color，还原原版“纯白底 + 环绕自选色阴影”与彩字ID/Lv/Fight。
	 * ========================================================================= */
	function restoreFloorColor(floor) {
		if (!floor) return;
		if (floor.style && floor.style.opacity !== '') {
			floor.style.opacity = '1';
		}
		if (floor.dataset.kfcColored === '1') return;
		var userCol = floor.querySelector('.k_flooruser');
		if (!userCol) return;
		var rawStyle = userCol.getAttribute('style') || '';
		var match = rawStyle.match(/border-right\s*:\s*[^;]*?(#[0-9a-fA-F]{3,8}|rgb\([^)]+\))/i);
		var color = match ? match[1] : (userCol.style.borderRightColor || '');
		if (color && color !== 'initial' && color !== 'transparent') {
			floor.style.setProperty('--kfc-floor-color', color);
		}
		floor.dataset.kfcColored = '1';
	}

	/* =========================================================================
	 * 三、首页小游戏（#k_g26）原版 UI 增强与自动折叠控制
	 * ========================================================================= */
	function enhanceGame2026(card) {
		if (!card || card.dataset.kfcEnhanced === '1') return;
		card.dataset.kfcEnhanced = '1';

		var head = card.querySelector('#k_g26_head');
		var headRight = card.querySelector('.k_g26_head_r');
		if (!head || !headRight) return;

		// 添加 [档案] 直达链接 与 [展开]/[折叠] 原版风格按钮
		var ctrl = document.createElement('span');
		ctrl.className = 'kfc-g26-ctrl';

		var profileLink = document.createElement('a');
		profileLink.className = 'kfc-g26-link';
		profileLink.href = 'game2026_me.php';
		profileLink.textContent = '档案';
		profileLink.title = '打开迎新对战我的档案';

		var toggleBtn = document.createElement('button');
		toggleBtn.type = 'button';
		toggleBtn.className = 'kfc-g26-btn';

		function isExpanded() {
			return AUTO_COLLAPSE_GAME
				? card.classList.contains('kfc-g26-open')
				: !card.classList.contains('kfc-g26-closed');
		}

		function syncToggleLabel() {
			var open = isExpanded();
			toggleBtn.textContent = open ? '折叠' : '展开';
			toggleBtn.title = open ? '折叠隐藏小游戏画面（后台继续挂机）' : '展开查看小游戏对战画面';
			head.title = open ? '点击折叠隐藏小游戏（后台继续挂机）' : '点击展开小游戏（当前已自动折叠，后台挂机中）';
		}

		function toggleGame() {
			if (AUTO_COLLAPSE_GAME) {
				card.classList.toggle('kfc-g26-open');
			} else {
				card.classList.toggle('kfc-g26-closed');
			}
			syncToggleLabel();
		}

		ctrl.appendChild(profileLink);
		ctrl.appendChild(toggleBtn);
		headRight.appendChild(ctrl);
		syncToggleLabel();

		// 在捕获阶段拦截标题栏点击，避免触发 game2026.js 绑定在 card 上的跳转事件
		head.addEventListener('click', function (e) {
			if (e.target && e.target.closest && e.target.closest('a.kfc-g26-link')) {
				return; // 点击“档案”正常跳转 game2026_me.php
			}
			e.preventDefault();
			e.stopPropagation();
			toggleGame();
		}, true);
	}

	/* =========================================================================
	 * 四、集成 KFOnline 助手核心功能（已适配 2026-11 新版 DOM；可在油猴菜单一键关闭以避让原版插件）
	 * ========================================================================= */
	var kfolInitialized = false;

	function showToast(text, duration) {
		var old = document.getElementById('kfc-kfol-toast');
		if (old) old.remove();
		var div = document.createElement('div');
		div.id = 'kfc-kfol-toast';
		div.className = 'kfc-kfol-toast';
		div.textContent = text;
		document.body.appendChild(div);
		setTimeout(function () {
			if (div.parentNode) div.parentNode.removeChild(div);
		}, duration || 3200);
	}

	function parseList(str) {
		return String(str || '')
			.split(/[\n,，]+/)
			.map(function (s) { return s.trim(); })
			.filter(Boolean);
	}

	function parseMemoMap(str) {
		var map = {};
		String(str || '').split('\n').forEach(function (line) {
			var idx = line.indexOf('=');
			if (idx <= 0) idx = line.indexOf('：');
			if (idx <= 0) idx = line.indexOf(':');
			if (idx > 0) {
				var k = line.slice(0, idx).trim();
				var v = line.slice(idx + 1).trim();
				if (k && v) map[k] = v;
			}
		});
		return map;
	}

	function getTodayStr() {
		var d = new Date();
		return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
	}

	function getCurrentUserInfo() {
		var nameEl = document.querySelector('#kf_topuser a');
		var profEl = document.querySelector('#kf_information a[href*="profile.php?action=show&uid="]');
		var name = nameEl ? nameEl.textContent.trim() : '';
		var uid = '';
		if (profEl) {
			var m = (profEl.getAttribute('href') || '').match(/uid=(\d+)/);
			if (m) uid = m[1];
		}
		return { name: name, uid: uid, loggedIn: !!uid };
	}

	function runDailyBonus(manual) {
		var today = getTodayStr();
		var lastKey = 'kf_classic_kfol_bonus_date';
		if (!manual) {
			try {
				if (localStorage.getItem(lastKey) === today) return;
			} catch (e) {}
		}
		fetch('kf_growup.php?t=' + Date.now(), { credentials: 'include' })
			.then(function (r) { return r.text(); })
			.then(function (html) {
				var m = html.match(/href="(kf_growup\.php\?ok=3&(?:amp;)?safeid=[^"]+)"/i);
				if (m) {
					var claimUrl = m[1].replace(/&amp;/g, '&');
					return fetch(claimUrl, { credentials: 'include' }).then(function () {
						try { localStorage.setItem(lastKey, today); } catch (e) {}
						var rewardMatch = html.match(/你可以领取\s*([^<]+)/);
						showToast('KFOnline 助手：已自动领取今日神秘奖励' + (rewardMatch ? '（' + rewardMatch[1].replace(/请点击这里/g, '').trim() + '）' : '！'), 5000);
					});
				} else {
					try { localStorage.setItem(lastKey, today); } catch (e) {}
					if (manual) showToast('KFOnline 助手：今日神秘奖励已领取或暂无可领奖励。');
				}
			})
			.catch(function () {
				if (manual) showToast('KFOnline 助手：领取每日奖励请求失败，请稍后重试。');
			});
	}

	function openKfolDialog() {
		var existing = document.getElementById('kfc-kfol-mask');
		if (existing) existing.remove();

		var mask = document.createElement('div');
		mask.id = 'kfc-kfol-mask';
		mask.className = 'kfc-kfol-mask';
		mask.innerHTML =
			'<div class="kfc-kfol-dlg">' +
				'<div class="kfc-kfol-dlg-h">' +
					'<span>KFOnline 助手设置（内建新版适配版）</span>' +
					'<button type="button" class="kfc-mini-btn" id="kfc-kfol-close">关闭</button>' +
				'</div>' +
				'<div class="kfc-kfol-dlg-b">' +
					'<fieldset><legend>全站与导航</legend>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="navBarAlwaysTop"> 顶部导航栏滚动吸顶</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="fastNavMenu"> 顶部添加「快捷导航」菜单</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="autoDailyBonus"> 自动领取每日神秘奖励（每日一次）</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="turnPageViaKeyboard"> 左右方向键快捷翻页</label>' +
						'<div style="margin-top:4px;"><button type="button" class="kfc-mini-btn kfc-primary" id="kfc-kfol-bonus-now">立即检测并领取今日神秘奖励</button></div>' +
					'</fieldset>' +
					'<fieldset><legend>首页与版块列表</legend>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="homeFastGotoEnd"> 首页帖子旁显示「末」直达末页</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="highlightNewPost"> 版块页高亮今日新帖时间</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="fastGotoThreadPage"> 版块页长帖显示快捷页码</label>' +
					'</fieldset>' +
					'<fieldset><legend>帖子阅读与发帖（适配 2026-11 新版 DOM）</legend>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="fastGotoFloor"> 电梯直达指定楼层</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="floorGotoLink"> 点击楼层号复制直达链接</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="multiQuote"> 多重引用勾选与批量回复</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="buyThreadNoJump"> 购买帖子不跳转页面</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="autoReplaceManualImg"> 自动展开手动点击图片链接</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="modifyOtherDomain"> 统一站内其它绯月域名链接</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="copyCodeLink"> 代码块一键复制按钮</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="preventCloseWhenEdit"> 撰写回复时防误关页面</label>' +
						'<div class="kfc-kfol-inp-row"><label>每页楼层数</label><input type="number" data-n="perPageFloorNum" min="5" max="100" style="max-width:90px;"> <span style="color:#888;">（与个人资料每页回复数一致，默认 20）</span></div>' +
						'<div class="kfc-kfol-inp-row"><label>正文自定义字号</label><input type="number" data-n="threadFontSize" min="0" max="28" style="max-width:90px;"> <span style="color:#888;">px（0 为默认 14px）</span></div>' +
						'<div class="kfc-kfol-inp-row"><label>自定义本人等级色</label><input type="text" data-s="customMySmColor" placeholder="留空不改，例如 #009CFF（仅自己可见）"></div>' +
					'</fieldset>' +
					'<fieldset><legend>屏蔽 / 关注 / 用户备注</legend>' +
						'<div class="kfc-kfol-inp-row"><label>屏蔽用户名</label><input type="text" data-s="blockUsers" placeholder="多个用逗号分隔，例如 用户名1, 用户名2"></div>' +
						'<div class="kfc-kfol-inp-row"><label>屏蔽标题关键词</label><input type="text" data-s="blockKeywords" placeholder="多个用逗号分隔"></div>' +
						'<div class="kfc-kfol-inp-row"><label>关注高亮用户</label><input type="text" data-s="followUsers" placeholder="多个用逗号分隔，帖子页高亮其楼层"></div>' +
						'<div class="kfc-kfol-inp-row"><label>用户备注</label><textarea rows="2" data-s="userMemos" placeholder="每行一条：用户名=备注"></textarea></div>' +
					'</fieldset>' +
					'<div style="color:#777;font-size:11px;">提示：如需使用独立的原版 KF Online 助手扩展脚本，请在油猴菜单关闭「KFOnline 助手功能」即可完全避让。</div>' +
				'</div>' +
				'<div class="kfc-kfol-dlg-f">' +
					'<button type="button" class="kfc-mini-btn" id="kfc-kfol-disable">关闭内建助手以避让原插件</button>' +
					'<span>' +
						'<button type="button" class="kfc-mini-btn" id="kfc-kfol-reset">重置默认</button> ' +
						'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-kfol-save">保存并刷新</button>' +
					'</span>' +
				'</div>' +
			'</div>';

		document.body.appendChild(mask);

		// 回填当前配置
		mask.querySelectorAll('input[data-k]').forEach(function (el) {
			el.checked = !!KFOL_CFG[el.dataset.k];
		});
		mask.querySelectorAll('input[data-n]').forEach(function (el) {
			el.value = String(KFOL_CFG[el.dataset.n] != null ? KFOL_CFG[el.dataset.n] : 0);
		});
		mask.querySelectorAll('[data-s]').forEach(function (el) {
			el.value = KFOL_CFG[el.dataset.s] || '';
		});

		mask.querySelector('#kfc-kfol-close').addEventListener('click', function () { mask.remove(); });
		mask.addEventListener('click', function (e) { if (e.target === mask) mask.remove(); });
		mask.querySelector('#kfc-kfol-bonus-now').addEventListener('click', function () { runDailyBonus(true); });
		mask.querySelector('#kfc-kfol-disable').addEventListener('click', function () {
			setCfg('kf_classic_kfol_enabled', false);
			location.reload();
		});
		mask.querySelector('#kfc-kfol-reset').addEventListener('click', function () {
			KFOL_CFG = Object.assign({}, DEFAULT_KFOL_CFG);
			saveKfolCfg(KFOL_CFG);
			location.reload();
		});
		mask.querySelector('#kfc-kfol-save').addEventListener('click', function () {
			var next = Object.assign({}, KFOL_CFG);
			mask.querySelectorAll('input[data-k]').forEach(function (el) { next[el.dataset.k] = el.checked; });
			mask.querySelectorAll('input[data-n]').forEach(function (el) { next[el.dataset.n] = parseInt(el.value, 10) || 0; });
			mask.querySelectorAll('[data-s]').forEach(function (el) { next[el.dataset.s] = el.value.trim(); });
			if (next.perPageFloorNum < 5) next.perPageFloorNum = 20;
			KFOL_CFG = next;
			saveKfolCfg(KFOL_CFG);
			location.reload();
		});
	}
	openKfolDialogRef = openKfolDialog;

	var kfolBlockedUsers = parseList(KFOL_CFG.blockUsers).map(function (s) { return s.toLowerCase(); });
	var kfolBlockedKws = parseList(KFOL_CFG.blockKeywords).map(function (s) { return s.toLowerCase(); });

	function mountFastNavMenu(navUl) {
		if (!KFOL_ENABLED || !KFOL_CFG.fastNavMenu || !navUl || document.getElementById('kfc-kfol-fastnav')) return;
		var fnLi = document.createElement('li');
		fnLi.id = 'kfc-kfol-fastnav';
		fnLi.className = 'topmenuo3';
		fnLi.innerHTML =
			'<a href="javascript:;" style="width:90px;">快捷导航</a>' +
			'<ul class="topmenuo2">' +
				'<li><a href="kf_growup.php">神秘奖励/升级</a></li>' +
				'<li><a href="kf_lv200.php">每日进度分</a></li>' +
				'<li><a href="kf_fw_1wkfb.php">自助评分</a></li>' +
				'<li><a href="fyg_sjcdwj.php?go=play&amp;xl=2" target="_blank">咕咕镇</a></li>' +
				'<li><a href="game2026_me.php">迎新对战档案</a></li>' +
				'<li><a href="profile.php?action=favor">我的收藏夹</a></li>' +
				'<li><a href="message.php">我的短消息</a></li>' +
				'<li><a href="hack.php?H_name=bank">贡献转账</a></li>' +
				'<li><a href="javascript:;" id="kfc-kfol-fastnav-cfg">助手设置…</a></li>' +
			'</ul>';
		fnLi.querySelector('#kfc-kfol-fastnav-cfg').addEventListener('click', function (e) {
			e.preventDefault();
			openKfolDialog();
		});
		navUl.appendChild(fnLi);
	}

	function enhanceIndexRow(row) {
		if (!KFOL_ENABLED || !row || row.dataset.kfcIdxDone === '1') return;
		var a = row.querySelector('a[href^="read.php"]');
		if (!a) return;
		row.dataset.kfcIdxDone = '1';
		var uname = (a.getAttribute('uname') || '').trim().toLowerCase();
		var title = (a.getAttribute('title') || a.textContent || '').toLowerCase();
		if (uname && kfolBlockedUsers.indexOf(uname) !== -1) {
			row.classList.add('kfc-kfol-blocked');
			return;
		}
		for (var k = 0; k < kfolBlockedKws.length; k++) {
			if (title.indexOf(kfolBlockedKws[k]) !== -1) {
				row.classList.add('kfc-kfol-blocked');
				return;
			}
		}
		if (KFOL_CFG.homeFastGotoEnd && !row.querySelector('.kfc-kfol-end')) {
			var href = a.getAttribute('href');
			var endA = document.createElement('a');
			endA.className = 'kfc-kfol-end';
			endA.href = href + '&page=e#a';
			endA.textContent = '末';
			endA.title = '直达该帖最后一页';
			row.appendChild(endA);
		}
	}

	function enhanceThreadRow(tr) {
		if (!KFOL_ENABLED || !tr || tr.dataset.kfcTrDone === '1') return;
		// 需等待 4 列都已解析完毕（标题、回复、作者、时间）
		if (tr.children.length < 4) return;
		var titDiv = tr.querySelector('.threadtit1');
		if (!titDiv) return;
		var a = titDiv.querySelector('a[href^="read.php"]');
		if (!a) return;
		tr.dataset.kfcTrDone = '1';
		var authorEl = tr.querySelector('td:nth-child(3) a');
		var author = authorEl ? authorEl.textContent.trim().toLowerCase() : '';
		var title = (a.textContent || '').toLowerCase();
		if (author && kfolBlockedUsers.indexOf(author) !== -1) {
			tr.classList.add('kfc-kfol-blocked');
			return;
		}
		for (var k = 0; k < kfolBlockedKws.length; k++) {
			if (title.indexOf(kfolBlockedKws[k]) !== -1) {
				tr.classList.add('kfc-kfol-blocked');
				return;
			}
		}
		if (KFOL_CFG.highlightNewPost) {
			var timeTd = tr.querySelector('td:nth-child(4)');
			if (timeTd && /(分钟|小时|秒|今天|今日)/.test(timeTd.textContent)) {
				timeTd.classList.add('kfc-kfol-today');
			}
		}
		if (KFOL_CFG.fastGotoThreadPage && !titDiv.querySelector('.kfc-kfol-tpages')) {
			var perPage = KFOL_CFG.perPageFloorNum || 20;
			var repA = tr.querySelector('td:nth-child(2) a');
			var repNum = repA ? parseInt(repA.textContent.replace(/[^\d]/g, ''), 10) : 0;
			var totalPages = Math.floor(repNum / perPage) + 1;
			if (totalPages > 1) {
				var baseHref = a.getAttribute('href');
				var span = document.createElement('span');
				span.className = 'kfc-kfol-tpages';
				var html = '[';
				var maxShow = Math.min(totalPages, 5);
				for (var p = 2; p <= maxShow; p++) {
					html += '<a href="' + baseHref + '&page=' + p + '">' + p + '</a>';
				}
				if (totalPages > 5) {
					html += '..<a href="' + baseHref + '&page=' + totalPages + '">' + totalPages + '</a>';
				}
				html += ']';
				span.innerHTML = html;
				titDiv.appendChild(span);
			}
		}
	}

	function mountGotoFloorBox(btnsHost) {
		if (!KFOL_ENABLED || !KFOL_CFG.fastGotoFloor || !btnsHost || document.getElementById('kfc-kfol-goto')) return;
		var urlParams = new URLSearchParams(location.search);
		var tid = urlParams.get('tid') || '';
		var sf = urlParams.get('sf') || '';
		var perPageFloor = KFOL_CFG.perPageFloorNum || 20;
		var gotoBox = document.createElement('span');
		gotoBox.id = 'kfc-kfol-goto';
		gotoBox.className = 'kfc-kfol-goto';
		gotoBox.innerHTML = '直达 <input type="text" id="kfc-kfol-goto-inp" placeholder="楼层"> <button type="button" id="kfc-kfol-goto-btn">GO</button>';
		btnsHost.insertBefore(gotoBox, btnsHost.firstChild);
		var doGoto = function () {
			var fl = parseInt(gotoBox.querySelector('#kfc-kfol-goto-inp').value, 10);
			if (isNaN(fl) || fl < 0) return;
			var targetPage = Math.floor(fl / perPageFloor) + 1;
			location.href = 'read.php?tid=' + tid + '&page=' + targetPage + '&kfcfloor=' + fl + (sf ? '&sf=' + sf : '');
		};
		gotoBox.querySelector('#kfc-kfol-goto-btn').addEventListener('click', doGoto);
		gotoBox.querySelector('#kfc-kfol-goto-inp').addEventListener('keydown', function (e) {
			if (e.key === 'Enter') { e.preventDefault(); doGoto(); }
		});
	}

	function initKFOnline() {
		if (!KFOL_ENABLED || kfolInitialized) return;
		kfolInitialized = true;

		var user = getCurrentUserInfo();
		var path = location.pathname;

		// 1. 用户菜单加入「助手设置」入口 & 退出登录二次确认
		var userMenuUl = document.querySelector('#kf_information ul');
		if (userMenuUl && !document.getElementById('kfc-kfol-menu-cfg')) {
			var li = document.createElement('li');
			li.id = 'kfc-kfol-menu-cfg';
			li.innerHTML = '<a href="javascript:;" title="配置内建 KFOnline 助手功能">助手设置</a>';
			li.querySelector('a').addEventListener('click', function (e) {
				e.preventDefault();
				openKfolDialog();
			});
			userMenuUl.appendChild(li);

			var quitLink = userMenuUl.querySelector('a[href^="login.php?action=quit"]');
			if (quitLink) {
				quitLink.addEventListener('click', function (e) {
					if (!confirm('是否退出账号？')) e.preventDefault();
				});
			}
		}

		// 2. 顶部导航栏滚动吸顶
		if (KFOL_CFG.navBarAlwaysTop) {
			var topmenu = document.querySelector('.topmenuo');
			var navRow = topmenu ? topmenu.closest('#alldiv > .drow') : null;
			if (navRow && !document.getElementById('kfc-nav-spacer')) {
				var spacer = document.createElement('div');
				spacer.id = 'kfc-nav-spacer';
				spacer.className = 'kfc-nav-spacer';
				spacer.style.display = 'none';
				navRow.parentNode.insertBefore(spacer, navRow.nextSibling);
				var navTop = 0;
				var updateSticky = function () {
					if (!navRow.classList.contains('kfc-nav-fixed')) {
						navTop = navRow.getBoundingClientRect().top + window.scrollY;
					}
					if (window.scrollY > navTop && navTop > 40) {
						navRow.classList.add('kfc-nav-fixed');
						spacer.style.display = 'block';
					} else {
						navRow.classList.remove('kfc-nav-fixed');
						spacer.style.display = 'none';
					}
				};
				window.addEventListener('scroll', updateSticky, { passive: true });
			}
		}

		// 3. 顶部「快捷导航」菜单（兜底补齐，正常已在流式解析阶段提前注入）
		if (KFOL_CFG.fastNavMenu) {
			mountFastNavMenu(document.querySelector('.topmenuo1'));
		}

		// 4. 解除少于2字搜索限制（支持单字/短词搜索）
		document.querySelectorAll('form[action^="search.php"]').forEach(function (form) {
			form.addEventListener('submit', function () {
				var kw = form.querySelector('input[name="keyword"]');
				if (kw && kw.value.trim().length === 1) {
					kw.value = kw.value.trim() + ' ';
				}
			});
		});

		// 5. 左右方向键翻页（read.php / thread.php / search.php）
		if (KFOL_CFG.turnPageViaKeyboard && (path === '/read.php' || path === '/thread.php' || path === '/search.php')) {
			document.addEventListener('keydown', function (e) {
				var tag = e.target && e.target.tagName;
				if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
				if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
				var targetText = e.key === 'ArrowLeft' ? '上一页' : (e.key === 'ArrowRight' ? '下一页' : '');
				if (!targetText) return;
				var links = document.querySelectorAll('.pages a');
				for (var i = 0; i < links.length; i++) {
					if (links[i].textContent.trim() === targetText) {
						var href = links[i].getAttribute('href');
						if (href && href.indexOf('javascript:') !== 0) {
							window.location.href = href;
						}
						break;
					}
				}
			});
		}

		var blockedUsers = parseList(KFOL_CFG.blockUsers).map(function (s) { return s.toLowerCase(); });
		var blockedKws = parseList(KFOL_CFG.blockKeywords).map(function (s) { return s.toLowerCase(); });
		var followUsers = parseList(KFOL_CFG.followUsers).map(function (s) { return s.toLowerCase(); });
		var memoMap = parseMemoMap(KFOL_CFG.userMemos);

		// 6. 首页专属功能（直达末页 + 屏蔽，兜底补齐）
		if (path === '/' || path === '/index.php') {
			document.querySelectorAll('.indexlbtc').forEach(enhanceIndexRow);
		}

		// 7. 版块列表页功能（thread.php：今日新帖高亮 + 快捷页码 + 屏蔽，兜底补齐）
		if (path === '/thread.php') {
			document.querySelectorAll('.thread1 tr').forEach(enhanceThreadRow);
		}

		// 8. 帖子阅读页功能（read.php 2026-11 新版 DOM 完整适配）
		if (path === '/read.php') {
			var urlParams = new URLSearchParams(location.search);
			var tid = urlParams.get('tid') || '';
			var sf = urlParams.get('sf') || '';
			var perPageFloor = KFOL_CFG.perPageFloorNum || 20;

			// 8.1 正文自定义字号已在 document-start 同步写入主题样式表，此处无需延迟追加

			// 8.2 电梯直达指定楼层（兜底补齐）
			if (KFOL_CFG.fastGotoFloor) {
				mountGotoFloorBox(document.querySelector('.k_rdhead_btns'));
				// 如果 URL 带 kfcfloor=N，自动滚动定位到目标楼层
				var targetFloorParam = urlParams.get('kfcfloor');
				if (targetFloorParam !== null) {
					var wantLabel = targetFloorParam === '0' ? '楼主' : (targetFloorParam + '楼');
					document.querySelectorAll('.k_rdfloor').forEach(function (flEl) {
						var headSpan = flEl.querySelector('.k_floorhead > span:first-child');
						if (headSpan && headSpan.textContent.trim().indexOf(wantLabel) === 0) {
							flEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
							flEl.classList.add('kfc-kfol-follow');
						}
					});
				}
			}

			// 8.3 多重引用浮动条
			var mqList = [];
			var mqBar = null;
			if (KFOL_CFG.multiQuote) {
				mqBar = document.createElement('div');
				mqBar.className = 'kfc-kfol-mqbar';
				mqBar.innerHTML = '<span id="kfc-mq-cnt">已选 0 楼</span>' +
					'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-mq-insert">插入引用到回复框</button>' +
					'<button type="button" class="kfc-mini-btn" id="kfc-mq-clear">清空</button>';
				document.body.appendChild(mqBar);
				mqBar.querySelector('#kfc-mq-clear').addEventListener('click', function () {
					mqList = [];
					document.querySelectorAll('.kfc-kfol-mq-chk input').forEach(function (c) { c.checked = false; });
					mqBar.classList.remove('kfc-show');
				});
				mqBar.querySelector('#kfc-mq-insert').addEventListener('click', function () {
					var ta = document.querySelector('textarea[name="atc_content"]');
					var quotes = mqList.map(function (item) {
						return '[quote]引用 ' + item.floor + ' (' + item.author + '):\n' + item.snippet + '[/quote]\n';
					}).join('\n');
					if (ta) {
						ta.value = (ta.value ? ta.value + '\n' : '') + quotes;
						ta.focus();
						ta.scrollIntoView({ behavior: 'smooth', block: 'center' });
						showToast('已插入 ' + mqList.length + ' 条楼层引用到回复框。');
					} else if (navigator.clipboard) {
						navigator.clipboard.writeText(quotes).then(function () {
							showToast('当前页无快速回复框，已将 ' + mqList.length + ' 条引用复制到剪贴板。');
						});
					}
				});
			}

			// 8.4 遍历所有楼层
			document.querySelectorAll('.k_rdfloor').forEach(function (floorEl) {
				var uidLink = floorEl.querySelector('.k_uidlink');
				var authorName = uidLink ? uidLink.textContent.trim() : '';
				var authorLower = authorName.toLowerCase();

				// 屏蔽用户楼层
				if (authorLower && blockedUsers.indexOf(authorLower) !== -1) {
					floorEl.classList.add('kfc-kfol-blocked');
					return;
				}
				// 关注用户高亮
				if (authorLower && followUsers.indexOf(authorLower) !== -1) {
					floorEl.classList.add('kfc-kfol-follow');
				}
				// 自定义本人神秘颜色（仅自己可见）
				if (KFOL_CFG.customMySmColor && user.uid && uidLink && (uidLink.getAttribute('href') || '').indexOf('uid=' + user.uid) !== -1) {
					floorEl.style.setProperty('--kfc-floor-color', KFOL_CFG.customMySmColor);
				}
				// 用户备注
				if (authorName && memoMap[authorName] && uidLink && !floorEl.querySelector('.kfc-kfol-memo')) {
					var memoEl = document.createElement('span');
					memoEl.className = 'kfc-kfol-memo';
					memoEl.textContent = memoMap[authorName];
					memoEl.title = '用户备注：' + memoMap[authorName];
					uidLink.parentNode.appendChild(memoEl);
				}

				var floorHead = floorEl.querySelector('.k_floorhead');
				var floorSpan = floorHead ? floorHead.querySelector('span:first-child') : null;
				var floorLabel = floorSpan ? floorSpan.textContent.trim() : '';

				// 点击楼层号复制直达链接
				if (KFOL_CFG.floorGotoLink && floorSpan && !floorSpan.querySelector('.kfc-kfol-floorlink')) {
					var pidAttr = (floorEl.id || '').replace(/^pid/, '');
					if (pidAttr && pidAttr !== 'tpc' && /^\d+$/.test(pidAttr)) {
						var directUrl = location.origin + '/read.php?tid=' + tid + '&spid=' + pidAttr + (sf ? '&sf=' + sf : '');
						var linkA = document.createElement('a');
						linkA.className = 'kfc-kfol-floorlink';
						linkA.href = directUrl;
						linkA.title = '点击复制本楼直达链接';
						linkA.textContent = floorLabel;
						linkA.addEventListener('click', function (e) {
							e.preventDefault();
							if (navigator.clipboard) {
								navigator.clipboard.writeText(directUrl).then(function () {
									showToast('已复制 ' + floorLabel + ' 直达链接');
								});
							} else {
								prompt('本楼直达链接：', directUrl);
							}
						});
						floorSpan.textContent = '';
						floorSpan.appendChild(linkA);
					}
				}

				// 多重引用勾选框
				if (KFOL_CFG.multiQuote && floorHead && !floorHead.querySelector('.kfc-kfol-mq-chk')) {
					var mqLbl = document.createElement('label');
					mqLbl.className = 'kfc-kfol-mq-chk';
					mqLbl.title = '勾选后可批量引用多楼层回复';
					mqLbl.innerHTML = '<input type="checkbox">多引';
					var chk = mqLbl.querySelector('input');
					chk.addEventListener('change', function () {
						var fid = floorEl.id || floorLabel;
						if (chk.checked) {
							var contentEl = floorEl.querySelector('.k_content');
							var snippet = contentEl ? contentEl.innerText.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
							mqList.push({ id: fid, floor: floorLabel, author: authorName, snippet: snippet });
						} else {
							mqList = mqList.filter(function (x) { return x.id !== fid; });
						}
						if (mqBar) {
							mqBar.querySelector('#kfc-mq-cnt').textContent = '已选 ' + mqList.length + ' 楼';
							mqBar.classList.toggle('kfc-show', mqList.length > 0);
						}
					});
					floorHead.appendChild(mqLbl);
				}

				// 代码块一键复制
				if (KFOL_CFG.copyCodeLink) {
					floorEl.querySelectorAll('fieldset > legend').forEach(function (lg) {
						if (/copy code/i.test(lg.textContent) && !lg.querySelector('.kfc-kfol-copycode')) {
							var cpBtn = document.createElement('a');
							cpBtn.className = 'kfc-kfol-copycode';
							cpBtn.href = 'javascript:;';
							cpBtn.textContent = '[复制代码]';
							cpBtn.addEventListener('click', function (e) {
								e.preventDefault();
								var fs = lg.parentNode;
								var codeText = fs.innerText.replace(lg.innerText, '').trim();
								if (navigator.clipboard) {
									navigator.clipboard.writeText(codeText).then(function () {
										showToast('代码已复制到剪贴板');
									});
								}
							});
							lg.appendChild(cpBtn);
						}
					});
				}

				// 自动展开“请手动点击打开本图片”链接
				if (KFOL_CFG.autoReplaceManualImg) {
					floorEl.querySelectorAll('.k_content a[href]').forEach(function (a) {
						if (a.textContent.indexOf('请手动点击打开本图片') !== -1) {
							var img = document.createElement('img');
							img.src = a.href;
							img.style.maxWidth = '100%';
							img.style.cursor = 'pointer';
							img.title = '由 KFOnline 助手自动展开，点击新窗口查看原图';
							img.addEventListener('click', function () { window.open(a.href, '_blank'); });
							a.parentNode.replaceChild(img, a);
						}
					});
				}

				// 统一站内其它绯月域名链接
				if (KFOL_CFG.modifyOtherDomain) {
					var domainRe = /https?:\/\/(bbs\.|www\.)?(2dkf|9moe|kfgal|ddgal|9gal|99gal|2dgal|kfacg|ikfol|fygal|bakabbs|365gal|365galgame|kforz|kfmax|9shenmi|kfpromax|9dkf)\.com/gi;
					floorEl.querySelectorAll('.k_content a[href]').forEach(function (a) {
						var href = a.getAttribute('href') || '';
						if (domainRe.test(href)) {
							a.setAttribute('href', href.replace(domainRe, location.origin));
						}
					});
				}

				// 购买帖子不跳转页面
				if (KFOL_CFG.buyThreadNoJump) {
					floorEl.querySelectorAll('input[type="button"][value*="愿意购买"]').forEach(function (btn) {
						var oc = btn.getAttribute('onclick') || '';
						var m = oc.match(/location(?:\.href)?\s*=\s*['"]([^'"]+)['"]/i);
						if (!m) return;
						var buyUrl = m[1];
						btn.removeAttribute('onclick');
						btn.addEventListener('click', function (e) {
							e.preventDefault();
							if (!confirm('确认购买本楼隐藏内容？（不跳转页面）')) return;
							btn.disabled = true;
							btn.value = '正在购买…';
							fetch(buyUrl, { credentials: 'include' })
								.then(function () { return fetch(location.href, { credentials: 'include' }); })
								.then(function (r) { return r.text(); })
								.then(function (html) {
									var doc = new DOMParser().parseFromString(html, 'text/html');
									var fresh = floorEl.id ? doc.getElementById(floorEl.id) : null;
									var freshContent = fresh ? fresh.querySelector('.k_content') : null;
									var curContent = floorEl.querySelector('.k_content');
									if (freshContent && curContent) {
										curContent.innerHTML = freshContent.innerHTML;
										showToast('购买成功，已原地刷新本楼内容！');
									} else {
										location.reload();
									}
								})
								.catch(function () {
									btn.disabled = false;
									btn.value = '愿意购买,支付KFB';
									showToast('购买请求失败，请重试。');
								});
						});
					});
				}
			});
		}

		// 9. 撰写回复/发帖时防误关页面
		if (KFOL_CFG.preventCloseWhenEdit && (path === '/read.php' || path === '/post.php')) {
			var dirty = false;
			var ta = document.querySelector('textarea[name="atc_content"]');
			if (ta) {
				ta.addEventListener('input', function () { dirty = ta.value.trim().length > 0; });
				var form = ta.closest('form');
				if (form) form.addEventListener('submit', function () { dirty = false; });
				window.addEventListener('beforeunload', function (e) {
					if (dirty) {
						e.preventDefault();
						e.returnValue = '您还有未提交的发帖/回复内容，确定离开吗？';
					}
				});
			}
		}

		// 10. 自动领取每日神秘奖励（如用户在助手设置中手动开启）
		if (KFOL_CFG.autoDailyBonus && user.loggedIn && (path === '/' || path === '/index.php')) {
			runDailyBonus(false);
		}
	}

	/* =========================================================================
	 * 五、启动样式注入与 DOM 观察器（document-start 同步注入 + 立即清扫已解析 kfbeautify.css）
	 * ========================================================================= */
	injectStyle();
	disableBeautifyStyleSheets();
	if (document.documentElement) {
		cleanBeautifyEffects(document.documentElement);
	}

	var observer = new MutationObserver(function (mutations) {
		if (!baseStyleInjected) injectStyle();
		for (var i = 0; i < mutations.length; i++) {
			var t = mutations[i].target;
			if (t && (t.id === 'kf-classic-restore-css' || t.id === 'kf-classic-theme-css')) continue;
			var added = mutations[i].addedNodes;
			for (var j = 0; j < added.length; j++) {
				var node = added[j];
				if (node.nodeType !== 1) continue;
				if (
					node.id === 'kf-classic-restore-css' ||
					node.id === 'kf-classic-theme-css' ||
					node.id === 'kf-classic-bg-preload' ||
					node.id === 'kfc-theme-box' ||
					node.id === 'kfc-kfol-fastnav' ||
					node.id === 'kfc-kfol-goto' ||
					(node.classList && (node.classList.contains('kfc-kfol-end') || node.classList.contains('kfc-kfol-tpages')))
				) continue;
				cleanBeautifyEffects(node);
			}
		}
	});
	observer.observe(document, { childList: true, subtree: true });

	function onReady() {
		injectStyle();
		disableBeautifyStyleSheets();
		if (document.documentElement) {
			cleanBeautifyEffects(document.documentElement);
		}
		var g26 = document.getElementById('k_g26');
		if (g26) enhanceGame2026(g26);
		var ils = document.querySelector('.kf_ils');
		if (ils) mountThemePanel(ils);
		if (KFOL_ENABLED) initKFOnline();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', onReady);
	} else {
		onReady();
	}
	// 页面加载完成后兜底检查一次（绝不重复迁移 <style> 节点）
	window.addEventListener('load', function () {
		disableBeautifyStyleSheets();
		var g26 = document.getElementById('k_g26');
		if (g26) enhanceGame2026(g26);
		if (KFOL_ENABLED) initKFOnline();
	});
})();
