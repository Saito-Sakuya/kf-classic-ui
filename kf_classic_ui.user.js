// ==UserScript==
// @name         KF 绯月论坛经典旧版界面（融合 KFOnline 助手）
// @namespace    https://bbs.kfpromax.com/
// @version      2.2.19
// @description  还原绯月论坛电脑版与手机版经典旧版界面，支持自定义背景（兼容护眼扩展）与小游戏自动折叠；融合 KFOnline 助手常用功能，可在油猴菜单一键开关避让原版插件。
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
	var CUSTOM_BGS_STORAGE_KEY = 'kf_classic_custom_bgs_v1';
	var PRESET_BACKGROUNDS = [
		{
			id: 'classic-cream',
			type: 'color',
			color: '#FFFBF4',
			darkMode: false
		},
		{
			id: 'dark',
			type: 'dark',
			color: '#16181D',
			darkMode: true
		},
		{
			id: 'cangxue',
			type: 'image',
			url: 'https://cdn.jsdelivr.net/gh/Saito-Sakuya/kf-classic-ui@main/assets/bg-cangxue.jpg',
			thumb: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAcFBgYGBQcGBgYICAcJCxIMCwoKCxcQEQ0SGxccHBoXGhkdISokHR8oIBkaJTIlKCwtLzAvHSM0ODQuNyouLy7/2wBDAQgICAsKCxYMDBYuHhoeLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi4uLi7/wAARCABaAKADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDzQk5pQT/kUHrSiuk4hwJ/yKeCfb8qaKcKBDwT7flTwT7flTBTwKBDgT7flVmwt57+9hsbSPzbiVtqIo6/4CqUrlRgdTXqvwQ0mB7uS/mQNLJuVCf4Y1xuP4sQPoDR0uOMbuxr6H8M7GG3hl1V5bmeTny4vkUD1z1x796s33w30m5SRLZprSbJ2MRuUfUdx7g16gjwOPMDD5ziqlvcxSX15Dx+5ZCp9QQM/rWfOdPsVY+ZNd0i+0LU5dOv4wsqYII5V1PRge4NURn2/KvbfjVpMdxo1rq0KDzbOXy3IHPlv6/Rsfma8VRapO6OWpHllYFz7flUyZ9vypuParmnxCW6hjZGYM4BVep5oMxsefb8qtRKSe35Vev7ONG32kQ+zrx5iybtx9fb8qLaDJHFQ2OxLZwEnOB+VdLptozlflH/AHyKi0qwaVlVVya9A0jSEgRXlUbuy1yVatjopU76sh0rTW2KWAC/7orpbZBHsVVUDI/hFIigAYFTxrhh9a5NW7s6kfGR60ooPWlFe4cI4U8CmrUqCkAAU9RT9vFI3Ck0CKzAvLgd+BXt3wjlCS3sSjCQQLCD6sSS38q8XtP9cJCMhfmI+nP+Fe2eBETT9EsGJPm3jPOSRgkHpmqteLHB2kjpdB1G7ur6XSn06+t57dPN8yZAI3BHGGBIJ56VJqM2qWut2lhb6MZLYws02otOFQHrgjGc5FTaP4gtHhNu0ojux8iiXOwn0OOlSapq8O62sXVZLudhzHnYBnjnvXFyz5+Xqem5R5Oa+g7xBaSatpt3puRsurXB5wUccq3vg44rwnWdJfTxDISB5mQ0ZPKMOo+noa9ziud189wDuhWTy2/3cY/oa838faVK+qziPLXMC5MXXzYeqyJ64HDD2z646tErHl1oyk1JM4NRV2yMiMxjOCylc+x61WQZNa2mWzTTRovViAM1DZmjaupI7xFQK7kABSxOE4GevUnH0qa0sSpGRXTaN4cWaGGaQoi9yhLbvz/pV3VLOGG4iiiTAC1zTqK9kdMab3Za8KWyKsjFRuGMH0rqEWsXw7HtWX8K3SyoOevpXDLWVzpitB4woyaELPIuOFBpqI0h3PwPSrCAAgD1ppF7HxeetOFNPWnCvbPPHrU6VAtTJSAnUUrADGaRaZLlm2j05oEafhrSn1fUPsiDajbfMb+4mcsfyFdXqXju3hvZLbTrRWht2VEdnwMJwAB6dabp1sNEtk00ttvr0+bfsvJt7dV3FPqV6/WvMIplu7q4uVPyPIWUD3Oa6KUU9y0j0jUdcb7R/aWnwTyxzyD7IyDBU7fnVs9COh9eoqbTvFM631xd6jbyvqdlG/lQn5go7MW7gdyfT8a57wxqNvFqVpLeqn2SFkSdBlVCZ/1oUcFux+oNUtR1GS4i8goon3O0s6ucuGYtsI6cZwT9aXsnzHrRxOH+r8kt7Pp16f8ADno3hbx9p1o5ttUhkW3mPzyK2/aT1JHXGcV33jDQW1rTEktGP9q2A3wOhwZU6jB/l7/Wvl6YyRXJj3KVZMn5s4xX1B4I1VdZ8MacbacLfWkCKrN/EAo4YehFTiaaXvRPKp7crPIWJupsTwBbnOGZUxuPuvY/T8q7jw14dMey5vIwMEFUGf1rs5dD0y9vm1FbdINRcfvEP3Wb1HvSLG8UjIwwy8EV5GIqyWi2KhSs7svQ7RCqhQoA4ArJ1RM3YPfaK1oUDDis67KS3O5OQBjNc6b3N7FnSj5asFXLN0rXii53Pyap6WoAY45rTApblgKcv3h9aSgfeH1poD4vPWnCmd6eK9s4R61OlQrUyUhEpIVc9SegrX0YR6Zbya5dIsjo2yzibkSTdSxH91OD7nArHhUyOMcknataPiFw+opYQHMFkgt4wO7D77fixNCA6fw4/maJrWr3YMsrRSlmfqxZcN+ZFeQK5s3AV+COD2Ne2a9CmieAr2EYBCiFj6tgZ/8AHia8YuIvO2yRBeDyW4D+tdVPY0irEo1HLY8ssxGPkOMipV1RNuEQA+pNR2cMkNxFIIMIuThSOSQR3+tSaZoV7q/7qygSWdQoKlwp5YJ39CwrS7WoNJi2KtfX0Rk5jkkWMn1BIyBX0NZxfYdTtr/T28qCQBHUfdX+6fp2rza18B+INIksZ9QshawxzouG+ct1JPy5AHHUkc9K9P0gH+zCJFyYuSD3HX+WaxqzUl7rJcWpK6Ox8wXCiQrtPSRe6H1+n8qS4nWFQ1382z7p/i+me9VGuYrW4jieQCRuB7j1NWrqzF2iSMuWjPC5+8PSvHn7y5lo+p0oI0e4mV4ZQIOo7H8aS6t0SYBRtGKt2xRo1wML27YqvfsRKM8nHX1rmumtCkW9NAw+OlXyeKztMbh6vE0k9Chc0qn5h9abTlGCM+tTcm58W70z99fzp6un99fzr1qSbxHu5m0QcDpbv6VH53iHvdaN/wCA717POc/szy5XT++v51MrJj76/nXpKXHiBpHT7Vo/y458h+c5/wAKmV9f/wCfvR/+/D/4Uc4ez8zzeJkRQyuoK8jmtHRUiuNetGlkXa86lxn1Iz/Ou5Ya86Mv2rSOR2genRxa6J2cXOlZZeohalzh7Ig8QGPW/C8Uckm1Ly/nVmXHHzsR/SvINU0yWwv2htZJZ4kwFn2YUtjkDtx06171aW+uGyuGEVrdGFGlWOKNsn5TkY9TxXh9kt2sQjd3jjb5jFkjPcEjvXVQlzXsNpx3Kca6g2Yz12luwOACT/Kuh8H31no8st1K8lwzhYxDGNjgMwLtzwflUj6kVNpNtulmO0fNEY8n1chR/M1XgsQ18G24AUEr6mtZPoTc90vPGmka7p8LWTSo91KIWimXa8XGckA9DjAPI59qv2kKi3cKQSbYbh6HLD+WK8bt7eQSAIW3AA/L1PNfQ1pazusM4ijRVjXCupBPfke1efUUaS0NlJ1Hr0M+W0hW4gupdpnEKA5PcDFakZQRHDDnGOas+Ve5yq2mD/fUk07yr4ZwLTnk5U158n7zZoolRGQOxDLgnPWs7VJlFwBuH3fWt0R33pZ/98msjVl1FbqNVNoAynHyntWSgx8o/SZVIk+YfnWl5if3l/OqWlR6jsk3G0PP901am+3RKWP2P2G00cjHy+Y/zo1Us0iAe5rF1LxDBCwSGVM55YsKq6nPr0mRE1gq+hU1zssPid5V2y6X1HVW/wAK0hRvqyJRt1Odmb5vwH8qgLVoSKuF+UfdHb2qNUTP3F/KvQMihGf3szf7g/Q1YQ1cijj3zfu1/g7exqdI48/6tfypMZVhBY8V0eiaPNfODt2xD7zmpNMhhJXMUZ/4CK9DgjjjhRUjVVwOFGBXPVm0tDWEUcb47u4fDXgfUHtP3c0qfZ42HUs/GfwGT+FfPWmQsYFhWVhGnARgHUfQHp+GK9r+On/IB0xexu+R/wAANeS6Mq+a/wAo6+lduCjy0r9zlxEnzFi2tXUlflwcfcXH+NW7XTLqS5lnEHHqqkr+nStewRN7/KvUdq6/TYo4tHilijRJHuHVnUYLDjgnuK0qzsTSXM3c4w6ZJGzR3ImRiA2w/LxjjivbvC98dQ0O1ndsyhdkh/2hx/8AX/GvNLhVN1KSoJ3sOR713PgAAaZcAAAed0/CuWuuaJpSfv2OpozTqK5EmdQlYetOq3kAbP3G6Vu4rK1ZENzbkopOG6imxrc5vW/GcHhl4FfSru5glQs88XIQ5xg8Y9+tUYviV4Yv8YvTbue1wpT9eR+tdKyJgjYuD1GK8X+K1rbW/im1WC3iiV7UMwRAoY7m5OOpqWn3NFyvSx61b3UGpJ5lpcQyxn+KJw4/Q1Zi0rzGVvtiAg9Nn/16+d4gLfEtuBFJn76fKfzFeh6VqOofZbc/brnO0c+a3+NZynUj9oHTif/Z'
		}
	];
	var DEFAULT_THEME = {
		customUrl: '',             // 自定义背景图 URL 或 DataURL
		customColor: '#FFFBF4',    // 自定义纯色背景（默认原版 #FFFBF4）
		darkMode: false,           // 暗黑模式预设
		bgMode: 'cover',           // cover | contain | repeat | top
		bgDim: 10,                 // 背景图柔化遮罩透明度 (0-80)
		panelOpacity: 96,          // 有背景图时 #alldiv 主体区域不透明度 (40-100)
		postOpacity: 96,           // 有背景图时帖子内楼层与回帖区不透明度 (40-100)
		homeFontColor: '',         // 主页字体颜色（留空使用默认）
		followColor: '',           // 关注高亮颜色（留空使用默认 #ff8f45）
		darkImgBrightness: 85,     // 暗色模式下图片亮度 (40-100)
		darkTextBrightness: 88,    // 暗色模式下文字亮度 (55-100)
		darkImgHoverRestore: true, // 暗色模式下悬停图片恢复原亮度
		allowExtBg: false          // 允许其它浏览器插件覆盖背景（如「保护眼睛」、Dark Reader 等）
	};

	function loadCustomBgs() {
		var list = null;
		try {
			var raw = hasGM ? GM_getValue(CUSTOM_BGS_STORAGE_KEY, null) : null;
			if (!raw && typeof localStorage !== 'undefined') {
				raw = localStorage.getItem(CUSTOM_BGS_STORAGE_KEY);
			}
			if (typeof raw === 'string' && raw) list = JSON.parse(raw);
			else if (Array.isArray(raw)) list = raw;
		} catch (e) {}
		if (!Array.isArray(list)) return [];
		return list.filter(function (x) { return x && typeof x.url === 'string' && x.url; });
	}

	function saveCustomBgs(list) {
		var str = JSON.stringify(list || []);
		try {
			if (hasGM) GM_setValue(CUSTOM_BGS_STORAGE_KEY, str);
		} catch (e) {}
		try {
			if (typeof localStorage !== 'undefined') localStorage.setItem(CUSTOM_BGS_STORAGE_KEY, str);
		} catch (e) {}
	}

	var USER_CUSTOM_BGS = loadCustomBgs();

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
		batchOpenBox: true,            // 争夺奖励「我的物品」盒子批量打开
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
	var openThemeDialogRef = null;

	/* 自动检测当前是否为手机版页面（document-start 按 UA 预判，<head> 解析时按样式表自动纠偏，零闪烁） */
	var IS_MOBILE_UA = /Android|iPhone|iPod|Mobile|Windows Phone|HarmonyOS|Opera Mini|BlackBerry|webOS/i.test(navigator.userAgent || '');
	var isMobilePage = IS_MOBILE_UA;
	var pageModeLocked = false;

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
		GM_registerMenuCommand('🎨 自定义背景设置', function () {
			if (typeof openThemeDialogRef === 'function') {
				openThemeDialogRef();
			} else {
				alert('请等待页面加载完成后再打开背景设置。');
			}
		});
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
/* ==================== 1. 全局基础（仅在 body 设默认 #FFFBF4，用 html body 压过 kfbeautify.css 且不加 !important 兼容护眼扩展） ==================== */
html { height: 100%; overflow-y: scroll; }
html body {
	height: 100%;
	background-color: #FFFBF4;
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
	background: #FFFFFF;
}
html .topmenuo {
	position: relative !important;
	height: 40px !important;
	line-height: 40px !important;
	clear: both !important;
	background: #FFFFFF;
	box-shadow: none !important;
}
html .topmenuo3 {
	float: left !important;
	border-right: none !important;
}
html .topmenuo1 > li.topmenuo3:first-child {
	border-right: none !important;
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
	background: #FFFFFF;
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
	background-color: #FFFFFF;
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
	background: #FFFFFF;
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
	background: #FFFFFF;
	border: 1px #DDDDDD solid !important;
	transition: none !important;
}
.topmenuo7 a:hover {
	text-decoration: none !important;
	color: #ff8f45 !important;
	background: #FFFFFF;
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
	background-color: #FFFFFF;
	border-color: #999999 !important;
	text-decoration: none !important;
}
.k_butt_green {
	color: #009900 !important;
	border: 2px #99CC00 solid !important;
	background-color: #EEFFEE !important;
}
.k_butt_green:hover {
	background-color: #FFFFFF;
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
	background: transparent;
	border: none !important;
	border-radius: 0 !important;
	margin-bottom: 10px !important;
	overflow: visible !important;
	box-shadow: none !important;
}

/* 6.1 原版神秘等级/系数块：整块 #8899FF (.k_ale_blue)，上行左对齐「数字 神秘[?]」+ 细白横线 + 下行右对齐「数字 系数（排行 ...）」 */
.ind_smcard {
	background: #8899FF !important;
	border: none !important;
	border-radius: 0 !important;
	padding: 8px 12px 7px !important;
	text-align: left !important;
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
	text-align: left !important;
}
.ind_sm_badge {
	display: block !important;
	width: auto !important;
	height: auto !important;
	line-height: 36px !important;
	padding: 0 0 6px !important;
	margin: 0 !important;
	border-radius: 0 !important;
	border: none !important;
	border-bottom: 1px solid rgba(255, 255, 255, 0.85) !important;
	background: transparent !important;
	box-shadow: none !important;
	font-size: 32px !important;
	font-weight: bolder !important;
	color: #FFFFFF !important;
	text-align: left !important;
}
.ind_sm_badge::before {
	content: none !important;
}
.ind_sm_badge::after {
	content: " 神秘[?]";
	font-size: 12px;
	font-weight: normal;
	color: #FFFFFF;
	margin-left: 2px;
	vertical-align: 2px;
}
.ind_sm_right {
	display: flex !important;
	flex-direction: row !important;
	align-items: baseline !important;
	justify-content: flex-end !important;
	flex-wrap: wrap !important;
	gap: 3px !important;
	margin: 0 !important;
	padding-top: 6px !important;
}
.ind_sm_num {
	font-size: 24px !important;
	font-weight: bolder !important;
	color: #FFFFFF !important;
	line-height: 28px !important;
}
.ind_sm_num::before {
	content: none !important;
}
.ind_sm_num small {
	display: inline !important;
	font-size: 12px !important;
	font-weight: normal !important;
	color: #FFFFFF !important;
	margin-left: 3px !important;
}
.ind_sm_rank {
	font-size: 12px !important;
	color: #FFFFFF !important;
	margin-top: 0 !important;
	line-height: 24px !important;
}
.ind_sm_rank::before {
	content: "（";
}
.ind_sm_rank::after {
	content: "）";
}
.ind_sm_rank .k_f24 {
	font-size: 14px !important;
	color: #FFFFFF !important;
	font-weight: bolder !important;
}
.ind_sm_foot {
	position: absolute !important;
	inset: 0 !important;
	display: block !important;
	margin: 0 !important;
	padding: 0 !important;
	font-size: 0 !important;
	color: transparent !important;
	background: transparent !important;
	border: none !important;
	opacity: 0 !important;
	text-decoration: none !important;
	transition: none !important;
}
.ind_sm_foot:hover {
	background: transparent !important;
}
.ind_sm_foot i {
	display: none !important;
}

/* 6.2 原版 KFB / 贡献 与 自助评分 / 物品争夺：#CCCCCC 5px 粗灰外框 + #F2F2F2 柔和灰底按钮 */
html .ind_ops {
	padding: 5px !important;
	margin-bottom: 10px !important;
	background: #CCCCCC !important;
	border: none !important;
	border-radius: 0 !important;
}
html .ind_op {
	display: block !important;
	box-sizing: border-box !important;
	width: 100% !important;
	padding: 7px 8px !important;
	margin-bottom: 0 !important;
	border: 1px solid #DFDFDF !important;
	border-radius: 0 !important;
	background: #F2F2F2 !important;
	color: #353535 !important;
	text-align: center !important;
	text-decoration: none !important;
	transition: none !important;
}
.ind_op + .ind_op {
	margin-top: 4px !important;
	border-top: 1px solid #DFDFDF !important;
}
.ind_op:hover {
	color: #000000 !important;
	background: #FFFFFF !important;
	border-color: #B8B8B8 !important;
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
	gap: 4px !important;
	line-height: 20px !important;
}
.ind_op_tx b {
	font-size: 13px !important;
	color: #353535 !important;
	font-weight: normal !important;
}
.ind_op[href*="kf_growup"] .ind_op_tx b,
.ind_op[href*="kf_growup"] .ind_op_tx i {
	color: #0000CC !important;
	font-size: 13px !important;
	font-weight: normal !important;
}
.ind_op:hover .ind_op_tx b {
	color: #000000 !important;
}
.ind_op[href*="kf_growup"]:hover .ind_op_tx b,
.ind_op[href*="kf_growup"]:hover .ind_op_tx i {
	color: #ff8f45 !important;
}
.ind_op_tx i {
	font-style: normal !important;
	font-size: 12px !important;
	color: #666666 !important;
}
/* 自助评分与物品争夺按钮仅保留简洁标题，隐藏新版营销副文案 */
.ind_op[href*="kf_fw_1wkfb"] .ind_op_tx i,
.ind_op[href*="kf_fw_ig_index"] .ind_op_tx i {
	display: none !important;
}
/* KFB 与贡献之间用经典竖线分隔 */
.ind_op[href*="kf_growup"] .ind_op_tx i::before {
	content: "| ";
	color: #999999;
	margin-right: 2px;
}

/* 6.3 原版每日进度：#99CC33 5px 亮绿外框 + 统一 #EEFFEE 浅绿底，右对齐「进度分: N」与「登录奖励（进度分&搜索次数）」 */
html .ind_prog {
	padding: 5px !important;
	border: none !important;
	border-radius: 0 !important;
	background: #99CC33 !important;
	margin-bottom: 10px !important;
}
.ind_prog:has(+ .k_g26) {
	margin-bottom: 10px !important;
	border-bottom: none !important;
	padding-bottom: 5px !important;
}
.ind_prog_head {
	display: none !important;
}
.ind_prog_link {
	display: block !important;
	box-sizing: border-box !important;
	width: 100% !important;
	text-align: right !important;
	padding: 12px 12px 4px !important;
	margin-bottom: 0 !important;
	font-size: 18px !important;
	font-weight: bold !important;
	color: #008800 !important;
	border: none !important;
	border-radius: 0 !important;
	background: #EEFFEE !important;
	text-decoration: none !important;
	line-height: 28px !important;
}
.ind_prog_link b {
	font-size: 20px !important;
	font-weight: bolder !important;
	color: #008800 !important;
	margin-left: 0 !important;
	vertical-align: baseline !important;
}
.ind_prog_link b::before {
	content: ": ";
	font-weight: bold;
}
.ind_prog_link:hover {
	background: #F6FFF6 !important;
	color: #006600 !important;
	text-decoration: none !important;
}
.ind_prog_warn {
	margin: 0 !important;
	padding: 6px 10px !important;
	background: #FFF5F5 !important;
	border: none !important;
	border-top: 1px solid #FFCCCC !important;
	border-radius: 0 !important;
	color: #ff0000 !important;
	font-size: 12px;
	line-height: 1.7;
}
.ind_prog_warn a { color: #ff0000 !important; font-weight: bold; }
.ind_reward {
	border: none !important;
	border-radius: 0 !important;
	padding: 2px 12px 12px !important;
	background: #EEFFEE !important;
	color: #009900 !important;
	text-align: right !important;
}
.ind_reward_item {
	font-size: 12px !important;
	color: #009900 !important;
	line-height: 20px !important;
	background: transparent !important;
}
.ind_reward_item span {
	display: none !important;
}
.ind_reward_item i { font-style: normal; color: #009900 !important; }
.ind_reward_none { font-size: 12px; color: #009900 !important; padding: 2px 0; }

/* ==================== 7. 新版首页小游戏（#k_g26）：纯白底直角风格 + 与进度分区合并 + 默认自动折叠 ==================== */
html .k_g26 {
	position: relative !important;
	margin-top: 0 !important;
	margin-bottom: 10px !important;
	padding: 0 !important;
	background: #FFFFFF;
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
	background: #FFFFFF;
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
	background: #FFFFFF;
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
	background: #FFFFFF;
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
	background: #FFFBF4;
	text-decoration: none !important;
}

/* 展开后的原版扁平竞技场 */
.k_g26_arena {
	position: relative !important;
	height: 188px !important;
	background: #FFFBF4;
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
	background: #FFFFFF;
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
	background: transparent;
	border: none !important;
	border-radius: 0 !important;
	padding: 2px 0 6px !important;
	box-shadow: none !important;
}
.k_thhead_row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.k_thhead_name { flex: 0 0 auto; }
.k_thhead_search { flex: 0 0 auto; overflow: hidden; }
.k_thhead_desc {
	line-height: 22px;
	margin-top: 5px;
	padding: 2px 2px 0;
	border-top: none !important;
	font-size: 12px;
}
.k_thhead .b_tit5,
.k_thfoot_guide .b_tit5 {
	position: relative;
	display: inline-block !important;
	font-size: 16px !important;
	font-weight: bold !important;
	color: #3399FF !important;
	line-height: 28px !important;
	letter-spacing: 0 !important;
	padding: 0 10px !important;
	border: 1px solid #DDDDFF !important;
	background: transparent;
}
.k_thfoot_guide .b_tit5 {
	font-size: 14px !important;
	line-height: 26px !important;
}
.k_thhead .b_tit5::before,
.k_thhead .b_tit5::after { display: none !important; content: none !important; }
.k_thhead input[type="text"] {
	height: 28px !important;
	line-height: 26px !important;
	padding: 0 6px !important;
	border: 1px solid #CCCCCC !important;
	background: #FFFFFF;
	color: #151515 !important;
	box-sizing: border-box !important;
	margin-right: -1px !important;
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
	background: transparent;
	border: 1px solid #DDDDFF !important;
	border-radius: 0 !important;
	box-shadow: none !important;
	margin-bottom: 0 !important;
}
.k_thchild table { background: transparent; }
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
	background: transparent;
	border: 1px solid #DDDDFF !important;
	border-radius: 0 !important;
	box-shadow: none !important;
}
.thread1 { background: transparent; border-collapse: collapse; }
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
.thread1 td.kfc-thr-open {
	width: 36px;
	padding: 0 4px !important;
	text-align: center !important;
	white-space: nowrap;
}
.thread1 td.kfc-thr-open a.kfc-thr-open-a {
	display: inline-block;
	padding: 2px 4px;
	font-size: 12px;
	line-height: 20px;
	color: #0000CC;
	text-decoration: none !important;
}
.thread1 td.kfc-thr-open a.kfc-thr-open-a:hover {
	color: #ff8f45 !important;
	text-decoration: underline !important;
}
.thread1 td.kfc-thr-open a.kfc-thr-open-a.is-lock {
	color: #666666 !important;
}
.thread1 td.kfc-thr-open a.kfc-thr-open-a.is-top {
	color: #FF0000 !important;
	font-weight: bold;
}
.thread1 td.kfc-thr-title {
	padding: 0 8px 0 4px !important;
	text-align: left !important;
	white-space: normal;
}
.thread1 .threadtit1 { font-size: 13px !important; width: 580px; max-width: 100%; letter-spacing: 0 !important; }
.thread1 .threadtit1 a { color: #0000CC; }
.thread1 .threadtit1 a:hover { color: #0000CC; text-decoration: underline !important; }
.thread1 .kfc-thr-moved-mark { display: none !important; }
.thread1 ul.pages[style*="float:right"],
.thread1 ul.pages[style*="float: right"] {
	flex-wrap: nowrap !important;
	justify-content: flex-end !important;
}
.thread1 ul.pages[style*="float:right"] li a,
.thread1 ul.pages[style*="float: right"] li a {
	padding: 0 8px !important;
}
.thread1 td.kfc-thr-stat {
	width: 70px;
	padding: 0 !important;
	text-align: center !important;
	white-space: nowrap;
}
.thread1 td.kfc-thr-stat .b_tit6 {
	margin: 0 !important;
	padding: 0 !important;
	list-style: none !important;
}
.thread1 td.kfc-thr-stat .b_tit6 a {
	display: flex !important;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	min-height: 36px;
	padding: 2px 6px;
	border-left: 1px solid #DDDDFF !important;
	border-right: 1px solid #DDDDFF !important;
	text-decoration: none !important;
	line-height: 1.2;
}
.thread1 .kfc-thr-rep {
	display: block;
	font-size: 12px;
	line-height: 17px;
	color: #0000CC;
}
.thread1 td.kfc-thr-stat .b_tit6 a:hover .kfc-thr-rep {
	color: #ff8f45;
}
.thread1 .kfc-thr-views {
	display: block;
	font-size: 11px;
	line-height: 15px;
	color: #BBBBBB;
}
.thread1 td.kfc-thr-meta {
	width: 185px;
	padding: 2px 10px 2px 8px !important;
	text-align: right !important;
	white-space: nowrap;
	line-height: 1.25;
}
.thread1 .kfc-thr-author {
	display: block;
	font-size: 12px;
	line-height: 17px;
	max-width: 168px;
	margin-left: auto;
	overflow: hidden;
	text-overflow: ellipsis;
}
.thread1 .kfc-thr-author a {
	color: #0000CC;
}
.thread1 .kfc-thr-time {
	display: block;
	font-size: 12px;
	line-height: 16px;
	color: #555555;
}
.thread1 .kfc-thr-time.kfc-kfol-today {
	color: #FF0080 !important;
	font-weight: bold !important;
}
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
	background: #FFFFFF;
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
	background: #FFFFFF;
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
	background: #FFFBF4;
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
	background: #FFFFFF;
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
html .k_rdfloor {
	box-sizing: border-box !important;
	width: 100% !important;
	float: none !important;
	background: #FFFFFF;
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
html .k_floormain {
	flex: 1 1 auto !important;
	min-width: 0 !important;
	box-sizing: border-box !important;
	margin-left: 12px !important;
	padding: 10px 14px !important;
	background: #FFFFFF;
	border-radius: 5px !important;
	box-shadow: inset 1px 1px 2px 1px var(--kfc-floor-color, #CCCCCC) !important;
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
	background: #FFFFFF;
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
	background: #FFFBF4;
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
	background: #FFFFFF;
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
html .kshs_nav { background: #FFFFFF; border: 1px solid #CCCCFF !important; border-top: none !important; padding: 8px !important; }
.kshs_item:hover { background: #F3F3FF !important; }
.kshs_item.kshs_cur { background: #9191FF !important; box-shadow: none !important; }
html .kshs_main { border: 1px solid #CCCCFF !important; border-left: 3px solid #3399FF !important; border-radius: 3px !important; color: #3399FF !important; background: #FFFFFF; }
.kshs_item.kshs_cur .kshs_main { border-color: #FFFFFF !important; color: #3399FF !important; }
.kshs_sub a { color: #0000CC !important; }
.kshs_item.kshs_cur .kshs_sub, .kshs_item.kshs_cur .kshs_sub a { color: #FFFFFF !important; }
html .kshs_body { background: #FFFBF4; border: 1px solid #CCCCFF !important; border-top: none !important; padding: 8px 12px !important; }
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
	background: #FFFBF4;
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
.k_prf_btn { display: block; box-sizing: border-box; width: 100%; padding: 0 6px; text-align: center; line-height: 28px; height: 28px; font-size: 13px; color: #0000CC; background: #FFFFFF; border: 1px solid #DDDDFF; cursor: pointer; font-family: inherit; }
.k_prf_btn:hover { color: #ff8f45; background: #EEEEFF; border-color: #CCCCFF; text-decoration: none; }
.k_prf_btn.kfc-prf-blocked { color: #CC3333; background: #FFF5F5; border-color: #FFCCCC; font-weight: bold; }
.k_prf_btn.kfc-prf-blocked:hover { color: #FF0000; background: #FFEAEA; border-color: #FFAAAA; }
.k_prf_btn.kfc-prf-followed { color: #2E7D32; background: #F0FFF0; border-color: #A8D8A8; font-weight: bold; }
.k_prf_btn.kfc-prf-followed:hover { color: #1B5E20; background: #E4FCE4; border-color: #88C888; }
.kfc-prf-tag-blocked { display: inline-block; font-size: 11px; font-weight: bold; color: #CC3333; background: #FFF5F5; border: 1px solid #FFCCCC; padding: 0 6px; line-height: 18px; vertical-align: middle; }
.kfc-prf-tag-followed { display: inline-block; font-size: 11px; font-weight: bold; color: #2E7D32; background: #F0FFF0; border: 1px solid #A8D8A8; padding: 0 6px; line-height: 18px; vertical-align: middle; }
.k_prf_sec { margin: 14px 0 8px; font-size: 14px; font-weight: bold; color: #3399FF; padding-left: 8px; border-left: 3px solid #9191FF; }
.k_prf_grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2px 24px; }
.k_prf_item { display: flex; align-items: center; font-size: 13px; line-height: 28px; border-bottom: 1px dashed #DDDDFF; min-width: 0; }
.k_prf_item span { flex: 0 0 92px; color: #999999; }
.k_prf_item b { flex: 1 1 auto; color: #151515; font-weight: normal; word-break: break-all; }
.k_prf_sign { font-size: 13px; color: #353535; line-height: 22px; background: #FFFFFF; border: 1px solid #DDDDFF; padding: 10px 14px; word-break: break-all; }
/* 经典三栏用户资料页（1:1 还原「用户名 详细信息」原版布局） */
html body .k_prf.kfc-classic-prf {
	background: transparent !important;
	border: none !important;
	box-shadow: none !important;
	padding: 8px 6px 14px !important;
	margin: 0 auto 18px !important;
}
.kfc-classic-prf .kfc-prf-title {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
	padding: 0 0 8px 2px;
	margin: 0;
	border-bottom: 1px solid #9191FF;
	font-size: 18px;
	font-weight: bold;
	color: #3399FF;
	line-height: 28px;
}
.kfc-classic-prf .kfc-prf-title .k_prf_name {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	font-size: 18px;
	font-weight: bold;
	color: #3399FF;
}
.kfc-classic-prf .kfc-prf-cols {
	display: grid;
	grid-template-columns: 186px 270px minmax(0, 1fr);
	gap: 18px;
	padding: 16px 6px 18px;
	border-bottom: 1px solid #9191FF;
	align-items: start;
}
.kfc-classic-prf .kfc-prf-col1 {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 10px;
	padding-top: 8px;
}
.kfc-classic-prf .kfc-prf-avatar {
	max-width: 150px;
	max-height: 200px;
	border: none;
	background: transparent;
}
.kfc-classic-prf .kfc-prf-avatar img {
	max-width: 150px;
	max-height: 200px;
	display: block;
}
.kfc-classic-prf .k_prf_ops {
	width: 100%;
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: 4px 6px;
}
.kfc-classic-prf .k_prf_btn {
	display: inline-block;
	width: auto;
	height: auto;
	line-height: 22px;
	padding: 0 2px;
	margin: 0;
	font-size: 12px;
	color: #0000CC;
	background: transparent !important;
	border: none !important;
	cursor: pointer;
	text-decoration: none;
}
.kfc-classic-prf .k_prf_btn::before { content: "["; }
.kfc-classic-prf .k_prf_btn::after { content: "]"; }
.kfc-classic-prf .k_prf_btn:hover {
	color: #ff8f45 !important;
	background: transparent !important;
	text-decoration: underline;
}
.kfc-classic-prf .k_prf_btn.kfc-prf-blocked { color: #CC3333 !important; font-weight: bold; }
.kfc-classic-prf .k_prf_btn.kfc-prf-followed { color: #2E7D32 !important; font-weight: bold; }
.kfc-classic-prf .kfc-prf-col2 {
	font-size: 13px;
	line-height: 24px;
	color: #333333;
}
.kfc-classic-prf .kfc-prf-row {
	display: flex;
	align-items: baseline;
	gap: 4px;
	white-space: nowrap;
}
.kfc-classic-prf .kfc-prf-row-k {
	color: #333333;
	flex: 0 0 auto;
}
.kfc-classic-prf .kfc-prf-row-v {
	color: #151515;
	word-break: break-all;
	white-space: normal;
}
.kfc-classic-prf .kfc-prf-row-v.kfc-prf-red {
	color: #FF3333;
}
.kfc-classic-prf .kfc-prf-col3 {
	font-size: 13px;
	line-height: 24px;
	color: #333333;
	min-width: 0;
}
.kfc-classic-prf .kfc-prf-sign-lbl {
	color: #333333;
	margin-bottom: 4px;
}
.kfc-classic-prf .k_prf_sign {
	background: transparent !important;
	border: none !important;
	padding: 0 !important;
	color: #333333;
	line-height: 22px;
	word-break: break-word;
}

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
.k_gme .card { background: #FFFBF4; border: 1px solid #CCCCFF !important; box-shadow: none !important; }
.k_gme .card_h { background: #F5F5FF !important; border-bottom: 1px solid #DDDDFF !important; }
.k_gme .card_h b { color: #3399FF !important; letter-spacing: 0 !important; }
.k_gme .card_h .sub { color: #999999 !important; }
.k_gme .k_self img { border-radius: 3px !important; border: 1px solid #CCCCFF !important; }
.k_gme .k_selfname { color: #FF60AF !important; }
.k_gme .k_selfsub { color: #666666 !important; }
.k_gme .k_rank { color: #ff8f45 !important; }
.k_gme .k_stat { background: #FFFFFF; border: 1px solid #DDDDFF !important; }
.k_gme .k_stat .v { color: #3399FF !important; }
.k_gme .k_stat .t { color: #999999 !important; }
.k_gme .k_tf { border: 1px solid #CCCCCC !important; border-radius: 3px !important; background: #FFFFFF; }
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
html .drow.kf_auth_row,
.kf_auth_row { display: grid !important; grid-template-columns: 300px minmax(0, 1fr) !important; align-items: start !important; gap: 8px !important; }
html .drow.kf_auth_row > .kf_ils,
.kf_auth_row > .kf_ils { grid-column: 1 !important; grid-row: 1 !important; float: none !important; width: 300px !important; }
html .drow.kf_auth_row > .dcol:not(.kf_ils),
.kf_auth_row > .dcol:not(.kf_ils) { grid-column: 2 !important; grid-row: 1 !important; float: none !important; width: auto !important; }
.kf_auth_box { width: 100%; padding: 14px 12px 18px; box-sizing: border-box; }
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
	color: #666666 !important;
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
	flex: 0 0 58px;
	font-size: 11px;
	color: #555555;
	white-space: nowrap;
}
.kfc-preset-grid {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: 6px;
	margin: 0 0 8px;
}
.kfc-preset-wrap {
	position: relative;
}
.kfc-preset-btn {
	display: block;
	width: 100%;
	aspect-ratio: 16 / 9;
	padding: 0;
	margin: 0;
	border: 1px solid #CCCCFF;
	background: #FFFFFF;
	overflow: hidden;
	cursor: pointer;
	box-sizing: border-box;
}
.kfc-preset-btn:hover {
	border-color: #9191FF;
}
.kfc-preset-btn.kfc-active {
	border: 2px solid #3399FF;
	box-shadow: 0 0 0 1px rgba(51, 153, 255, 0.35);
}
.kfc-preset-btn img {
	display: block;
	width: 100%;
	height: 100%;
	object-fit: cover;
	pointer-events: none;
}
.kfc-preset-swatch {
	display: block;
	width: 100%;
	height: 100%;
	box-sizing: border-box;
	pointer-events: none;
}
.kfc-preset-swatch-cream {
	background: linear-gradient(135deg, #FFFBF4 0%, #FFFBF4 62%, #F5ECDC 62%, #F5ECDC 100%);
}
.kfc-preset-swatch-dark {
	background: linear-gradient(135deg, #16181D 0%, #16181D 62%, #2B303B 62%, #2B303B 100%);
}
.kfc-preset-del {
	position: absolute;
	top: -4px;
	right: -4px;
	width: 16px;
	height: 16px;
	padding: 0;
	margin: 0;
	border: 1px solid #FFAAAA;
	border-radius: 50%;
	background: #FFF5F5;
	color: #CC3333;
	font-size: 11px;
	font-weight: bold;
	line-height: 14px;
	text-align: center;
	cursor: pointer;
	z-index: 2;
}
.kfc-preset-del:hover {
	background: #FF5555;
	border-color: #DD3333;
	color: #FFFFFF;
}
.kfc-preset-add {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	aspect-ratio: 16 / 9;
	padding: 0;
	margin: 0;
	border: 1px dashed #B0B0EE;
	background: #FAFAFF;
	color: #6688CC;
	font-size: 18px;
	font-weight: bold;
	line-height: 1;
	cursor: pointer;
	box-sizing: border-box;
}
.kfc-preset-add:hover {
	border-color: #3399FF;
	background: #F0F5FF;
	color: #3399FF;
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
.kfc-color-hex {
	flex: 1 1 auto;
	min-width: 0;
	font-size: 11px;
	color: #666666;
	font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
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
.kfc-custom-chk {
	display: inline-flex !important;
	align-items: center;
	gap: 5px;
	width: auto !important;
	flex: 1 1 auto !important;
	font-size: 12px;
	color: #353535;
	cursor: pointer;
	user-select: none;
}
.kfc-custom-chk input[type="checkbox"] {
	margin: 0;
	flex: 0 0 auto;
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
	background: #FFFFFF;
	border: 1px solid #DDDDFF !important;
	border-radius: 2px !important;
	box-shadow: none !important;
	opacity: 0.78;
}
html .kf_idx .indexlbtc a.kfc-kfol-end:hover,
html .indexlbtc a.kfc-kfol-end:hover {
	color: #ff8f45 !important;
	border-color: #ff8f45 !important;
	background: #FFFBF4;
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
.kfc-kfol-follow-tag {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	height: 18px;
	margin: 0 4px 0 6px;
	padding: 0 5px;
	font-size: 11px;
	font-weight: bold;
	line-height: 1;
	letter-spacing: 0 !important;
	color: #D95B00;
	background: #FFF3E0;
	border: 1px solid #FFBD7A;
	border-radius: 3px;
	vertical-align: middle;
	position: relative;
	top: -1px;
}
.indexlbtc_t .kfc-kfol-follow-tag {
	margin: 0 7px 0 -3px;
	top: -2px;
}
.readidmsbottom .kfc-kfol-follow-tag {
	margin: 0 0 0 6px;
}
html body .k_rdfloor.kfc-kfol-follow {
	border: 2px solid #ff8f45 !important;
	box-shadow: 0 0 6px 2px rgba(255, 143, 69, 0.55) !important;
	background: #FFFAF3 !important;
}
html body .k_rdfloor.kfc-kfol-follow .k_floormain {
	box-shadow: inset 1px 1px 2px 1px #ff8f45 !important;
}
html body .k_rdfloor.kfc-kfol-follow .k_floorhead {
	background: #FFF3E0 !important;
	border-bottom-color: #FFD2A8 !important;
}
html body .kf_idx .indexlbtc.kfc-kfol-follow a:not(.kfc-kfol-end),
html body .indexlbtc.kfc-kfol-follow a:not(.kfc-kfol-end) {
	background: #FFF6E8 !important;
	box-shadow: inset 3px 0 0 0 #ff8f45, inset 1px 1px 2px 1px #FFD2A8 !important;
	color: #D95B00 !important;
}
html body .kf_idx .indexlbtc.kfc-kfol-follow a:not(.kfc-kfol-end):hover,
html body .indexlbtc.kfc-kfol-follow a:not(.kfc-kfol-end):hover {
	background: #FFEDD5 !important;
	color: #B84A00 !important;
}
html body .thread1 tr.kfc-kfol-follow td {
	background-color: #FFF6E8 !important;
}
html body .thread1 tr.kfc-kfol-follow td:first-child {
	box-shadow: inset 3px 0 0 0 #ff8f45 !important;
}
html body .thread1 tr.kfc-kfol-follow .kfc-thr-author a,
html body .thread1 tr.kfc-kfol-follow td a.bl {
	color: #D95B00 !important;
	font-weight: bold !important;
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
/* 争夺奖励「我的物品」盒子批量打开 */
.kfc-box-sep {
	color: #AAAAAA;
	margin: 0 3px;
	user-select: none;
}
.kfc-box-act {
	color: #0000CC !important;
	cursor: pointer;
	text-decoration: none;
}
.kfc-box-act:hover {
	color: #ff8f45 !important;
	text-decoration: underline;
}
.kfc-box-act.kfc-box-all {
	color: #D95B00 !important;
	font-weight: bold;
}
.kfc-box-act.kfc-disabled {
	opacity: 0.45;
	pointer-events: none;
	cursor: not-allowed;
}
.kfc-mybp-bar {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
	padding: 6px 10px;
	background: #F6F6FF;
	border-bottom: 1px dashed #CCCCFF;
	font-size: 12px;
	line-height: 20px;
	text-align: left;
}
.kfc-mybp-bar label {
	color: #333333;
	display: inline-flex;
	align-items: center;
	gap: 4px;
}
.kfc-mybp-bar input[type="number"] {
	width: 58px;
	height: 22px;
	padding: 0 4px;
	border: 1px solid #9191FF;
	background: #FFFFFF;
	color: #151515;
	font-size: 12px;
	box-sizing: border-box;
}
.kfc-mybp-status {
	flex: 1;
	min-width: 160px;
	color: #336699;
}
.kfc-mybp-sum {
	margin: 4px 0 6px;
	padding: 5px 8px;
	background: #FFFBF4;
	border: 1px solid #DDDDF5;
	color: #222222;
	font-size: 12px;
	line-height: 19px;
	text-align: left;
}
.kfc-mybp-log {
	max-height: 190px;
	overflow-y: auto;
	padding: 4px 8px;
	background: #FFFFFF;
	border: 1px solid #E5E5F5;
	color: #333333;
	font-size: 12px;
	line-height: 19px;
	text-align: left;
}
.kfc-mybp-log-line {
	padding: 1px 0;
	border-bottom: 1px dotted #ECECF8;
}
.kfc-mybp-log-line:last-child {
	border-bottom: none;
}
.kfc-mybp-log-line.kfc-err {
	color: #CC3300;
	font-weight: bold;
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
	 * 一点二、完整原版手机风格 CSS（还原 ys/mobilestyle201228.css 经典直觉视觉）
	 *   说明：
	 *   1. 脚本在手机版页面禁用并移除 ys/phone_beautify.css，彻底摆脱绯红大圆角卡片风；
	 *   2. 全面覆盖 2026-11 手机版改写后的所有新模板类（.k_midx / .k_tl_* / .k_read_* /
	 *      .k_fp* / .k_sres* / .k_prof* / .k_msg_* / .k_post* / .k_ed_* / .k_att_* /
	 *      .k_pf* / .k_msgs* / .k_ft*）与 phpwind8 遗留表格，统一还原经典蓝紫直边风格；
	 *   3. 中性页面与卡片底色不加 !important，保持与手机端护眼/暗色模式扩展的良好兼容。
	 * ========================================================================= */
	var MOBILE_CLASSIC_CSS = `
/* ==================== M1. 全局基础与重置（还原经典手机版直觉视觉） ==================== */
*, *::before, *::after { box-sizing: border-box; }
html {
	height: 100%;
	font-size: 16px !important;
	-webkit-text-size-adjust: 100%;
}
html body {
	min-height: 100%;
	margin: 0 !important;
	padding: 0 !important;
	color: #151515;
	background-color: #FFFBF4;
	font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
	font-size: 15px;
	line-height: 1.55;
	overflow-x: hidden;
	-webkit-tap-highlight-color: rgba(51, 153, 255, 0.16);
}
form { margin: 0; padding: 0; }
img { border: none; max-width: 100%; height: auto; }
ul, ol { margin: 0; padding: 0; }
li { list-style-type: none; }
fieldset { border: 1px solid #CCCCCC; margin: 8px 0; padding: 8px 10px; }
a, a:visited { text-decoration: none; color: #5511dd; }
a:hover, a:active { color: #ff8f45; text-decoration: none; }
.clear, .c { clear: both; height: 0; font: 0/0 Arial; }
h1, h2, h3, h4 { margin: 0; font-weight: bold; }
p { margin: 0.4em 0; }
hr { border: none; border-top: 1px solid #DDDDFF; }
.red, font[color="red"] { color: #ff0000 !important; }
font[color="blue"] { color: #0000CC; }
font[color="green"] { color: #009900; }
.gray, .tips, .tiptop { color: #888888; }
.black { color: #151515; }
.tal { text-align: left; } .tar { text-align: right; } .tac { text-align: center; }
.fl { float: left; } .fr { float: right; }
.a2 { color: #FF60AF; }
.bderall { border: 1px solid #CCCCFF; }
.bderlr { border-left: 1px solid #CCCCFF; border-right: 1px solid #CCCCFF; }

#alldiv {
	margin: 0 auto !important;
	width: 100% !important;
	max-width: 720px;
	padding: 0 4px 2.5em;
}
#top80 { text-align: center; clear: both; }
.line { height: 0; line-height: 0; border-top: 1px solid #DDDDFF; }

/* ==================== M2. 顶部吸顶栏（原版白底 #FFFFFE + #8080FF 蓝紫底线 + #3399FF 蓝字） ==================== */
.topmenu {
	clear: both;
	position: fixed;
	top: 0; left: 0; right: 0;
	z-index: 1000;
	width: 100%;
	background-color: #FFFFFE;
	border-bottom: 1px solid #8080FF;
	box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
	backdrop-filter: none;
	-webkit-backdrop-filter: none;
}
.topleft {
	width: 100%;
	max-width: 720px;
	margin: 0 auto;
	float: none;
	white-space: nowrap;
}
.topmenuo {
	position: relative;
	display: flex;
	align-items: center;
	height: 44px;
	line-height: 44px;
	clear: both;
	background-color: #FFFFFE;
}
.topmenuo1 {
	display: flex;
	flex: 1 1 auto;
	width: 100%;
	height: 44px;
}
.topmenuo1 > li {
	font-weight: bold;
	position: relative;
}
.topmenuo3 {
	flex: 1 1 0 !important;
	width: auto !important;
	float: none !important;
	border-right: 1px solid #EEEEEE !important;
	display: flex;
	align-items: center;
	justify-content: center;
}
.topmenuo3:last-child { border-right: none !important; }
.topmenuo3 a {
	display: block;
	width: 100%;
	height: 44px;
	line-height: 44px;
	text-align: center;
	font-size: 15px;
	font-weight: bold;
	color: #3399FF !important;
	text-decoration: none;
}
.topmenuo3 a:active,
.topmenuo3 a.kfc-m-navon {
	background-color: #F3F3FF;
	color: #6666FF !important;
}
.topmenuo2 { display: none !important; }
#topmenu + .line + div,
div[style="height:50px;"] {
	height: 50px !important;
}

/* 版块菜单抽屉（.topthread）与内建快捷助手抽屉（.kfc-m-drawer） */
.topthread,
.kfc-m-drawer {
	display: none;
	position: fixed;
	top: 45px;
	left: 0;
	right: 0;
	max-width: 720px;
	margin: 0 auto;
	z-index: 999;
	background-color: #FFFFFE;
	border-bottom: 2px solid #8080FF;
	box-shadow: 0 3px 10px rgba(0, 0, 0, 0.16);
	padding: 10px 8px 12px;
	max-height: calc(100vh - 50px);
	overflow-y: auto;
	-webkit-overflow-scrolling: touch;
	text-align: left;
	white-space: normal;
}
.topthread[style*="block"],
.kfc-m-drawer.kfc-open {
	display: grid !important;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: 6px;
}
.topthread br { display: none; }
.topthread a,
.kfc-m-drawer a,
.kfc-m-drawer button {
	display: block;
	width: 100%;
	min-height: 36px;
	line-height: 34px;
	padding: 0 6px;
	margin: 0;
	background-color: #FFFFFF;
	color: #5511dd;
	border: 1px solid #DDDDFF;
	border-radius: 0;
	font-size: 13px;
	font-weight: normal;
	font-family: inherit;
	text-align: center;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	cursor: pointer;
}
.topthread a:active,
.kfc-m-drawer a:active,
.kfc-m-drawer button:active {
	background-color: #EEEEFF;
	border-color: #9191FF;
	color: #ff8f45;
}
.topthread a[style*="FF6666" i] {
	background-color: #FFFBF4;
	border-color: #FFCCCC;
	color: #FF6666 !important;
	font-weight: bold;
}
.topthread a[style*="ff0000" i] {
	background-color: #FFEEFF;
	border-color: #FF60AF;
	color: #FF0000 !important;
	font-weight: bold;
}
.topthread a[style*="999999"] {
	background-color: #F7F7F7;
	border-color: #DDDDDD;
	color: #999999 !important;
}
.topthread .k_bkmclose,
.kfc-m-drawer .kfc-m-close {
	grid-column: 1 / -1;
	background-color: #F5F5FF;
	border-color: #CCCCFF;
	color: #3399FF !important;
	font-weight: bold;
}
.kfc-m-drawer-hd {
	grid-column: 1 / -1;
	font-size: 12px;
	font-weight: bold;
	color: #3399FF;
	padding: 2px 4px 4px;
	border-bottom: 1px solid #DDDDFF;
}
.kfc-m-drawer .kfc-m-accent {
	background-color: #EEFFEE;
	border-color: #99CC00;
	color: #009900 !important;
	font-weight: bold;
}

/* ==================== M3. 窄屏定宽压制 & phpwind 遗留面板 ==================== */
div[style*="width:860px"],
div[style*="width:840px"],
div[style*="width:98%"],
div[style*="width:99%"],
div[style*="width:100%"] {
	width: 100% !important;
	max-width: 720px;
	margin-left: auto !important;
	margin-right: auto !important;
}
table[width="840"], table[width="860"], table[width="98%"],
table[width="99%"], table[width="100%"] {
	width: 100% !important;
	max-width: 720px;
}
.t, .t1, .t2, .t3, .b_div {
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF !important;
	border-radius: 0 !important;
	box-shadow: none !important;
	margin: 8px 0 !important;
	padding: 0;
	overflow: hidden;
	width: 100% !important;
}
.t3 { padding: 8px 10px; font-size: 13px; color: #666666; }
tr.h, td.h, .h {
	background-color: #F5F5FF !important;
	color: #3399FF !important;
	font-weight: bold;
	border-bottom: 1px solid #CCCCFF !important;
}
tr.h td, td.h { padding: 7px 10px; }
tr.tr1 td, tr.tr2 td, tr.tr3 td, tr.tr4 td,
td.y-style, .f_one, .f_two {
	border-bottom: 1px solid #DDDDFF !important;
	padding: 8px 10px;
}
tr.f_one td, .f_one { background-color: #FAF9FF; }

/* ==================== M4. 表单与经典直角按钮 ==================== */
input[type="text"], input[type="password"], input[type="email"],
input.input, input[type="tel"], input[type="number"], textarea, select {
	font-size: 16px;
	padding: 6px 8px;
	border: 1px solid #CCCCCC;
	border-radius: 0;
	background-color: #FFFFFF;
	color: #151515;
	outline: none;
	max-width: 100%;
	vertical-align: middle;
	font-family: inherit;
}
input[type="text"]:focus, input[type="password"]:focus, input.input:focus,
textarea:focus, select:focus {
	border-color: #9191FF;
}
textarea { width: 100% !important; line-height: 1.55; resize: vertical; }
input[type="text"], input[type="password"], input.input {
	width: 100% !important;
	min-height: 36px;
}
input[type="checkbox"], input[type="radio"] {
	width: 16px;
	height: 16px;
	accent-color: #3399FF;
	vertical-align: -3px;
}
input[type="text"][style*="float"], input[type="password"][style*="float"] {
	float: none !important;
	width: 100% !important;
	margin-bottom: 6px;
}
input[type="submit"], input[type="button"], input.btn,
.indlogin, .indloginm, .indregister, a.abtn, span.button {
	-webkit-appearance: none;
	appearance: none;
	display: inline-block;
	min-height: 36px;
	padding: 6px 16px;
	border-radius: 0;
	font-size: 14px;
	font-weight: bold;
	line-height: 22px;
	cursor: pointer;
	text-decoration: none;
	vertical-align: middle;
	font-family: inherit;
}
input[type="submit"], input.btn, .indlogin {
	background-color: #87c387;
	border: 1px solid #6ba559;
	color: #FFFFFF !important;
}
input[type="submit"]:active, input.btn:active, .indlogin:active {
	background-color: #94D5B7;
}
.indloginm {
	background-color: #87c3CF;
	border: 1px solid #6ba5CF;
	color: #FFFFFF !important;
}
.indloginm:active { background-color: #94D5CF; }
.indregister {
	background-color: #ff8f45;
	border: 1px solid #de691c;
	color: #FFFFFF !important;
}
.indregister:active { background-color: #FFB330; }
input[type="button"] {
	background-color: #f2f2f2;
	border: 1px solid #CCCCCC;
	color: #353535 !important;
}
a.abtn {
	min-height: 28px;
	padding: 2px 10px;
	font-size: 13px;
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF;
	color: #0000CC !important;
}

/* ==================== M5. 手机版首页（index.php） ==================== */
table.index1 {
	width: 100% !important;
	table-layout: fixed;
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF;
	border-collapse: collapse;
	margin: 0 0 8px;
}
.index1 td { padding: 0; }
.indfield td {
	padding: 8px;
	background-color: #FFFBF4;
	border-bottom: 1px solid #CCCCFF;
}
.indfield li { font-size: 13px; }
.indfield form {
	display: flex;
	align-items: stretch;
	gap: 4px;
}
.indfield form input[type="text"] {
	flex: 1 1 auto;
	width: auto !important;
	min-width: 0;
	margin: 0 !important;
	float: none;
}
.indfield form .indloginm {
	flex: 0 0 auto;
	width: auto !important;
	min-height: 36px;
	padding: 0 14px;
	margin: 0 !important;
	background-color: #87c3CF;
	border: 1px solid #6ba5CF;
	color: #FFFFFF !important;
}
/* 原版 mobilestyle201228 首页信息块色彩还原 */
.indbox0, .indbox2, .indbox4 {
	background-color: #FFFFFF;
	border-top: 1px solid #B0B0FF;
	border-bottom: 1px solid #B0B0FF;
	height: auto;
	line-height: 2.2;
	color: #151515;
}
.indbox0_1, .indbox0_2, .indbox0_3 {
	background-color: #FFEEFF;
	color: #FF60AF !important;
	border: 1px solid #FFFFFF;
	height: auto;
	line-height: 2;
	padding: 1px 8px;
	font-weight: bold;
	width: auto !important;
}
.indbox1 {
	background-color: #9191FF;
	color: #FFFFFF !important;
	border: 1px solid #FFFFFF;
	height: auto;
	line-height: 2.3;
	font-weight: bold;
}
.indbox3, .indbox6 {
	background-color: #FFFFFF;
	border: 1px solid #B0B0FF;
	color: #666699;
	height: auto;
	line-height: 2.2;
}
.indbox5 {
	background-color: #FFFFFF;
	border: 1px solid #FF60AF;
	color: #FF0080 !important;
	height: auto;
	line-height: 2.2;
	font-weight: bold;
}
/* 首页帖子列表（登录态 .k_midx & 游客态 .indexlbtit / .indexlbtit2） */
.k_midx,
.index1 .indexlbtit,
.index1 li.indexlbtit2 {
	display: block;
	width: auto !important;
	padding: 9px 10px !important;
	border-bottom: 1px solid #DDDDFF;
	background-color: #FFFFFF;
	cursor: pointer;
}
.k_midx:last-child,
.index1 .indexlbtit:last-child,
.index1 li.indexlbtit2:last-child {
	border-bottom: none;
}
.k_midx:active,
.index1 .indexlbtit:active,
.index1 li.indexlbtit2:active {
	background-color: #F5F5FF;
}
.k_midx_t,
.index1 .indexlbtit a,
.index1 li.indexlbtit2 a {
	display: block;
	font-size: 15px;
	font-weight: bold;
	color: #5511dd;
	line-height: 1.45;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}
.k_midx_t:visited,
.index1 .indexlbtit a:visited,
.index1 li.indexlbtit2 a:visited {
	color: #5511dd;
}
.k_midx_m,
.index1 .indexlbtit2_s {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 3px;
	margin-top: 4px;
	font-size: 12px;
	color: #888888;
	line-height: 1.4;
}
.k_midx_m i {
	font-style: normal;
	margin: 0 3px;
	color: #CCCCFF;
}

/* ==================== M6. 手机版板块帖子列表（thread.php） ==================== */
.k_tl_head {
	background-color: #FFFBF4;
	border: 1px solid #CCCCFF;
	padding: 10px 10px 12px;
	margin: 0 0 8px;
}
.k_tl_name {
	padding-left: 8px;
	border-left: 3px solid #9191FF;
	font-size: 17px;
	font-weight: bold;
	color: #3399FF;
	line-height: 1.4;
	word-break: break-word;
}
.k_tl_guide {
	margin-top: 6px;
	padding-top: 5px;
	border-top: 1px solid #DDDDFF;
	font-size: 12px;
	color: #666666;
	line-height: 1.55;
	word-break: break-word;
}
.k_tl_search { margin-top: 8px; }
.k_tl_srow { display: flex; align-items: stretch; gap: 4px; }
.k_tl_srow input[type="text"] {
	flex: 1 1 auto;
	width: auto !important;
	min-width: 0;
}
.k_tl_sbtn {
	flex: 0 0 auto;
	min-height: 36px;
	padding: 0 14px;
	background-color: #87c3CF;
	border: 1px solid #6ba5CF;
	color: #FFFFFF !important;
	font-size: 14px;
	font-weight: bold;
}
.k_tl_acts {
	display: flex;
	gap: 6px;
	margin-top: 8px;
	flex-wrap: wrap;
}
.k_tl_act {
	flex: 1 1 0;
	min-width: 0;
	padding: 6px 6px;
	text-align: center;
	background-color: #FFFFFF;
	border: 1px solid #DDDDFF;
	color: #3399FF !important;
	font-size: 13px;
	font-weight: bold;
	white-space: nowrap;
}
.k_tl_actmain {
	background-color: #9191FF;
	border-color: #8080FF;
	color: #FFFFFF !important;
}
.k_tl_act:active { background-color: #EEEEFF; }
.k_tl_pager { margin: 0 0 8px; }
.k_tl_pager:empty { display: none; }

/* 子版块卡片 */
.k_tl_sub {
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF;
	margin: 0 0 8px;
}
.k_tl_subhd {
	display: flex;
	align-items: center;
	padding: 7px 10px;
	background-color: #F5F5FF;
	border-bottom: 1px solid #CCCCFF;
	font-size: 13px;
	font-weight: bold;
	color: #3399FF;
}
.k_tl_subrow {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 9px 10px;
	border-top: 1px solid #DDDDFF;
	color: #5511dd;
}
.k_tl_subrow:first-of-type { border-top: none; }
.k_tl_subrow:active { background-color: #F5F5FF; }
.k_tl_subname {
	flex: 1 1 auto;
	min-width: 0;
	font-size: 14px;
	font-weight: bold;
	color: #5511dd;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}
.k_tl_subtag {
	flex: 0 0 auto;
	padding: 1px 6px;
	background-color: #F5F5FF;
	border: 1px solid #CCCCFF;
	color: #3399FF;
	font-size: 11px;
	font-style: normal;
	font-weight: bold;
}
.k_tl_subarrow {
	flex: 0 0 auto;
	width: 7px; height: 7px;
	border-top: 2px solid #9191FF;
	border-right: 2px solid #9191FF;
	transform: rotate(45deg);
}

/* 帖子列表 */
.k_tl_list {
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF;
	margin: 0 0 8px;
}
.k_tl_row {
	padding: 9px 10px;
	border-bottom: 1px solid #DDDDFF;
	cursor: pointer;
}
.k_tl_row:last-child { border-bottom: none; }
.k_tl_row:active { background-color: #F5F5FF; }
.k_tl_top { background-color: #F5F5FF; }
.k_tl_tit {
	font-size: 15px;
	font-weight: normal;
	color: #5511dd;
	line-height: 1.45;
	word-break: break-word;
}
.k_tl_tit a { color: #5511dd; }
.k_tl_new {
	display: inline-block;
	margin-right: 4px;
	padding: 0 4px;
	background-color: #FF60AF;
	color: #FFFFFF;
	font-size: 11px;
	font-weight: bold;
	vertical-align: 1px;
}
.k_tl_meta {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 6px 10px;
	margin-top: 4px;
	font-size: 12px;
	color: #888888;
}
.k_tl_author {
	flex: 0 1 auto;
	min-width: 0;
	max-width: 45%;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}
.k_tl_rp { flex: 0 0 auto; }
.k_tl_time { flex: 0 0 auto; margin-left: auto; color: #888888; }
.k_tl_gap { height: 6px; background-color: #F5F5FF; border-top: 1px solid #CCCCFF; border-bottom: 1px solid #CCCCFF; }

/* 遗留 thread1 / b_tit5 / 分页 */
.b_tit5 { padding: 6px 0; overflow: hidden; }
.b_tit5 li { float: left; margin: 0 4px 4px 0; }
.b_tit5 a {
	display: block;
	padding: 2px 9px;
	font-size: 13px;
	font-weight: bold;
	line-height: 24px;
	color: #3399FF;
	background-color: #FFFFFF;
	border: 1px solid #DDDDFF;
}
.b_tit5 a:active { background-color: #CCCCFF; color: #FFFFFF; }
table.thread1 {
	width: 100% !important;
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF !important;
	border-collapse: collapse;
}
.thread1 td {
	height: auto !important;
	padding: 8px 10px !important;
	border-bottom: 1px solid #DDDDFF !important;
	vertical-align: middle;
}
.thread1 tr:last-child td { border-bottom: none !important; }
.threadtit1 { line-height: 1.45; }
.threadtit1 a { font-size: 14px; color: #5511dd; display: block; }
.threadtit1 span, .thread1 span { color: #888888; font-size: 12px; }

ul.pages, .pages {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 4px;
	padding: 4px 0;
	line-height: 28px;
}
.pages li { float: none; margin: 0; }
.pages a, .pages b {
	display: inline-block;
	min-width: 30px;
	padding: 0 8px;
	text-align: center;
	line-height: 28px;
	border: 1px solid #DDDDFF;
	background-color: #FFFFFF;
	color: #0000CC;
	font-size: 13px;
	font-weight: normal;
}
.pages b {
	background-color: #9191FF;
	border-color: #8080FF;
	color: #FFFFFF;
	font-weight: bold;
}
.pages a:active { background-color: #DDDDFF; color: #FFCC33; }

/* ==================== M7. 手机版帖子阅读页（read.php：纯白发言框 + 发帖人自选等级色环绕） ==================== */
/* 预置官方 23 种自选等级色纯 CSS 规则，首帧零闪烁 */
.k_read_floor:has(.k_read_user[style*="#009966" i]), .k_read_floor:has(.k_read_uname[style*="#009966" i]) { --kfc-floor-color: #009966; }
.k_read_floor:has(.k_read_user[style*="#009999" i]), .k_read_floor:has(.k_read_uname[style*="#009999" i]) { --kfc-floor-color: #009999; }
.k_read_floor:has(.k_read_user[style*="#009CFF" i]), .k_read_floor:has(.k_read_uname[style*="#009CFF" i]) { --kfc-floor-color: #009CFF; }
.k_read_floor:has(.k_read_user[style*="#00DDC6" i]), .k_read_floor:has(.k_read_uname[style*="#00DDC6" i]) { --kfc-floor-color: #00DDC6; }
.k_read_floor:has(.k_read_user[style*="#00FF80" i]), .k_read_floor:has(.k_read_uname[style*="#00FF80" i]) { --kfc-floor-color: #00FF80; }
.k_read_floor:has(.k_read_user[style*="#5252CC" i]), .k_read_floor:has(.k_read_uname[style*="#5252CC" i]) { --kfc-floor-color: #5252CC; }
.k_read_floor:has(.k_read_user[style*="#5AD465" i]), .k_read_floor:has(.k_read_uname[style*="#5AD465" i]) { --kfc-floor-color: #5AD465; }
.k_read_floor:has(.k_read_user[style*="#6161FD" i]), .k_read_floor:has(.k_read_uname[style*="#6161FD" i]) { --kfc-floor-color: #6161FD; }
.k_read_floor:has(.k_read_user[style*="#808080" i]), .k_read_floor:has(.k_read_uname[style*="#808080" i]) { --kfc-floor-color: #808080; }
.k_read_floor:has(.k_read_user[style*="#9966CC" i]), .k_read_floor:has(.k_read_uname[style*="#9966CC" i]) { --kfc-floor-color: #9966CC; }
.k_read_floor:has(.k_read_user[style*="#B11CCC" i]), .k_read_floor:has(.k_read_uname[style*="#B11CCC" i]) { --kfc-floor-color: #B11CCC; }
.k_read_floor:has(.k_read_user[style*="#C68BF9" i]), .k_read_floor:has(.k_read_uname[style*="#C68BF9" i]) { --kfc-floor-color: #C68BF9; }
.k_read_floor:has(.k_read_user[style*="#CED83C" i]), .k_read_floor:has(.k_read_uname[style*="#CED83C" i]) { --kfc-floor-color: #CED83C; }
.k_read_floor:has(.k_read_user[style*="#FBAC8A" i]), .k_read_floor:has(.k_read_uname[style*="#FBAC8A" i]) { --kfc-floor-color: #FBAC8A; }
.k_read_floor:has(.k_read_user[style*="#FF6600" i]), .k_read_floor:has(.k_read_uname[style*="#FF6600" i]) { --kfc-floor-color: #FF6600; }
.k_read_floor:has(.k_read_user[style*="#FF696C" i]), .k_read_floor:has(.k_read_uname[style*="#FF696C" i]) { --kfc-floor-color: #FF696C; }
.k_read_floor:has(.k_read_user[style*="#FF69FA" i]), .k_read_floor:has(.k_read_uname[style*="#FF69FA" i]) { --kfc-floor-color: #FF69FA; }
.k_read_floor:has(.k_read_user[style*="#FF8000" i]), .k_read_floor:has(.k_read_uname[style*="#FF8000" i]) { --kfc-floor-color: #FF8000; }
.k_read_floor:has(.k_read_user[style*="#FF9999" i]), .k_read_floor:has(.k_read_uname[style*="#FF9999" i]) { --kfc-floor-color: #FF9999; }
.k_read_floor:has(.k_read_user[style*="#FF99CC" i]), .k_read_floor:has(.k_read_uname[style*="#FF99CC" i]) { --kfc-floor-color: #FF99CC; }
.k_read_floor:has(.k_read_user[style*="#FFCC00" i]), .k_read_floor:has(.k_read_uname[style*="#FFCC00" i]) { --kfc-floor-color: #FFCC00; }
.k_read_floor:has(.k_read_user[style*="#FFCC99" i]), .k_read_floor:has(.k_read_uname[style*="#FFCC99" i]) { --kfc-floor-color: #FFCC99; }
.k_read_floor:has(.k_read_user[style*="#FFF000" i]), .k_read_floor:has(.k_read_uname[style*="#FFF000" i]) { --kfc-floor-color: #FFF000; }

.k_read_head {
	background-color: #FFFBF4;
	border: 1px solid #CCCCFF;
	padding: 10px 12px;
	margin: 0 0 8px;
}
.k_read_tit {
	font-size: 17px;
	font-weight: bold;
	color: #151515;
	line-height: 1.45;
	word-break: break-word;
}
.k_read_meta {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 6px 10px;
	margin-top: 6px;
	padding-top: 6px;
	border-top: 1px solid #DDDDFF;
	font-size: 12px;
	color: #666666;
}
.k_read_fname {
	display: inline-block;
	max-width: 60%;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	padding: 1px 7px;
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF;
	color: #3399FF !important;
	font-weight: bold;
}
.k_read_cnt { white-space: nowrap; }
.k_read_cnt b { color: #151515; font-weight: bold; }
.k_read_pager { margin: 0 0 8px; }
.k_read_pager:empty { display: none; }
.k_read_forums { margin: 0 0 8px; font-size: 13px; }
.k_read_forums table { width: 100% !important; table-layout: fixed; }

.k_read_floor {
	background-color: #FFFFFF;
	border: 1px solid var(--kfc-floor-color, #CCCCFF);
	box-shadow: 1px 1px 2px 1px var(--kfc-floor-color, #CCCCCC);
	margin: 0 2px 10px;
	overflow: hidden;
}
.k_read_bar {
	display: flex;
	align-items: center;
	gap: 6px;
	padding: 6px 10px;
	background-color: #F5F5FF;
	border-bottom: 1px solid #DDDDFF;
	font-size: 12px;
	color: #666666;
}
.k_read_lou {
	flex: 0 0 auto;
	color: var(--kfc-floor-color, #3399FF);
	font-weight: bold;
}
.k_read_date {
	flex: 1 1 auto;
	min-width: 0;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}
.k_read_opbtn {
	flex: 0 0 auto;
	padding: 2px 8px;
	background-color: #DDDDDD;
	border: none;
	color: #000000 !important;
	font-size: 12px;
	line-height: 20px;
}
.k_read_opbtn:active { background-color: #EEEEEE; color: #ff6666 !important; }
.k_read_floormenu {
	display: flex;
	flex-wrap: wrap;
	gap: 5px;
	padding: 7px 10px;
	background-color: #FFFFFF;
	border-bottom: 1px solid #CCCCFF;
}
.k_read_floormenu a {
	display: inline-block;
	padding: 3px 10px;
	background-color: #DDDDDD;
	color: #000000;
	font-size: 12px;
}
.k_read_floormenu a:active { background-color: #EEEEEE; color: #ff6666; }
.k_read_danger { color: #ff0000 !important; }
.k_read_main { padding: 10px 12px 12px; }
.k_read_user {
	display: flex;
	align-items: center;
	gap: 10px;
	padding: 0 0 8px 8px;
	border-left: 3px solid var(--kfc-floor-color, #9191FF);
	border-bottom: 1px dashed #DDDDFF;
	margin-bottom: 8px;
	min-width: 0;
}
.k_read_face {
	flex: 0 0 auto;
	width: 52px;
	text-align: center;
	font-size: 11px;
	color: #888888;
	line-height: 1.2;
}
.k_read_face img {
	max-width: 52px !important;
	max-height: 70px;
	height: auto !important;
	border: 1px solid #CCCCFF;
	vertical-align: middle;
}
.k_read_uinfo { flex: 1 1 auto; min-width: 0; }
.k_read_uname {
	display: inline-block;
	font-size: 15px;
	font-weight: bold;
	color: var(--kfc-floor-color, #0000CC);
	word-break: break-all;
}
.k_read_lv { margin-top: 2px; font-size: 12px; color: #777777; }
.k_read_dw { color: #ff8f45; font-weight: bold; margin-right: 4px; }
.k_read_content {
	max-width: 100%;
	font-size: 15px;
	line-height: 1.7;
	color: #151515;
	overflow-x: auto;
	overflow-wrap: anywhere;
	word-break: break-word;
}
html body .k_read_content img,
html body .tpc_content img {
	width: auto !important;
	height: auto !important;
	min-width: 0 !important;
	max-width: 100% !important;
}
.k_read_content table { max-width: 100% !important; table-layout: fixed; }
.k_read_content blockquote,
blockquote {
	margin: 8px 0;
	padding: 8px 10px;
	background-color: #FFFBF4;
	border: 1px solid #CCCCCC;
	border-left: 3px solid #9191FF;
	color: #444444;
	font-size: 13px;
}
.k_read_extra { margin-top: 8px; }
.k_read_marks { margin: 0; padding-left: 1.2em; }
.k_read_marks li { list-style: disc; font-size: 12px; color: #666666; line-height: 1.7; }
.k_read_hidden {
	padding: 8px 10px;
	background-color: #FFF5F5;
	border: 1px solid #FFCCCC;
	color: #ff0000;
	font-size: 13px;
}

/* 遗留阅读页结构兼容 */
.readlou {
	width: 100% !important;
	background-color: #F5F5FF;
	border: 1px solid #CCCCFF;
	border-bottom: none;
	line-height: 2;
	margin: 8px 0 0 !important;
	padding: 2px 10px;
	font-size: 12px;
	color: #666666;
}
.readtext {
	width: 100% !important;
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF;
	margin: 0 0 8px !important;
	padding: 8px 10px;
	overflow-x: hidden;
	table-layout: fixed;
	word-wrap: break-word;
}
.readidms { float: none; width: auto !important; border-right: none !important; text-align: left; padding: 0 0 6px; border-bottom: 1px dashed #DDDDFF; margin-bottom: 6px; }
.readidmstop { display: inline-block; vertical-align: middle; }
.readidmstop img { max-width: 54px !important; max-height: 72px; border: 1px solid #CCCCFF; }
.readidmsbottom { display: inline-block; vertical-align: middle; margin-left: 8px; font-weight: bold; }
.read_fds {
	border: 1px solid #CCCCCC !important;
	background-color: #FFFBF4;
	color: #353535 !important;
	margin: 8px 0 !important;
	padding: 8px 10px;
	font-size: 13px;
}
.read_fds legend { color: #3399FF; font-weight: bold; padding: 0 4px; }
.readcza { color: #000000; background-color: #DDDDDD; padding: 2px 6px; font-size: 12px; }
.tpc_content { font-size: 15px !important; line-height: 1.7 !important; padding: 4px 0 !important; color: #151515; overflow-x: hidden; word-wrap: break-word; }
img.pic { width: auto !important; height: auto !important; max-width: 100% !important; max-height: 160px; }

/* 快速回帖（.k_fp） */
.k_fp {
	width: 100%;
	background-color: #FFFBF4;
	border: 1px solid #CCCCFF;
	margin: 0 0 10px;
	padding: 10px 12px 14px;
}
.k_fp_tit {
	margin: 0 0 8px;
	padding-left: 8px;
	border-left: 3px solid #9191FF;
	font-size: 15px;
	font-weight: bold;
	color: #3399FF;
}
.k_fp textarea { width: 100% !important; min-height: 92px; }
.k_fp_submit { margin-top: 10px; text-align: center; }
.k_fp_btn {
	width: 60% !important;
	max-width: 280px;
	min-width: 140px;
	min-height: 40px;
	background-color: #87c387 !important;
	border: 1px solid #6ba559 !important;
	color: #FFFFFF !important;
	font-size: 15px !important;
	font-weight: bold;
	letter-spacing: 2px;
}

/* ==================== M8. 搜索 / 个人资料 / 短消息 / 发帖 / 自助评分 / 登录 / 提示 / 页脚 ==================== */
/* 搜索结果（search.php） */
.k_sres {
	width: 100%;
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF;
	margin-bottom: 8px;
}
.k_sres_top {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	padding: 8px 10px;
	background-color: #F5F5FF;
	border-bottom: 1px solid #CCCCFF;
	font-size: 13px;
	color: #666666;
}
.k_sres_top b { color: #3399FF; font-weight: bold; }
.k_sres_row {
	display: flex;
	align-items: center;
	gap: 8px;
	width: 100%;
	padding: 10px;
	border-bottom: 1px solid #DDDDFF;
	cursor: pointer;
}
.k_sres_row:last-child { border-bottom: none; }
.k_sres_row:active { background-color: #F5F5FF; }
.k_sres_t {
	flex: 1 1 0%;
	width: 0;
	min-width: 0;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	color: #5511dd;
	font-size: 14px;
}
.k_sres_t:visited { color: #5511dd; }
.k_sres_f {
	flex: 0 0 auto;
	max-width: 8em;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	padding: 1px 6px;
	background-color: #F5F5FF;
	border: 1px solid #CCCCFF;
	color: #3399FF;
	font-size: 11px;
}
.k_sres_pager { padding: 8px 10px; }
.k_sres_pager:empty { display: none; }

/* 用户信息页（profile.php） */
.k_prof {
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF;
	margin: 0 0 8px;
	padding: 12px;
}
.k_prof_top { display: flex; align-items: flex-start; gap: 10px; }
.k_prof_ava { flex: 0 0 auto; }
.k_prof_ava img { display: block; max-width: 72px; max-height: 92px; border: 1px solid #CCCCFF; background-color: #FFFFFF; }
.k_prof_main { flex: 1 1 auto; min-width: 0; }
.k_prof_name { font-size: 17px; font-weight: bold; color: #151515; line-height: 1.3; word-break: break-word; }
.k_prof_marks { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 5px; }
.k_prof_mark { padding: 1px 7px; background-color: #F5F5FF; border: 1px solid #CCCCFF; color: #3399FF; font-size: 11px; font-weight: bold; }
.k_prof_mark_lv { background-color: #9191FF; border-color: #8080FF; color: #FFFFFF; }
.k_prof_sub { margin-top: 5px; font-size: 12px; color: #666666; word-break: break-word; }
.k_prof_ban { margin-top: 8px; padding: 6px 8px; background-color: #FFF5F5; border: 1px solid #FFCCCC; color: #ff0000; font-size: 12px; }
.k_prof_acts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
.k_prof_act { flex: 1 1 30%; box-sizing: border-box; padding: 7px 6px; text-align: center; background-color: #FFFFFF; border: 1px solid #DDDDFF; color: #0000CC; font-size: 13px; font-family: inherit; white-space: nowrap; cursor: pointer; }
.k_prof_act_main { background-color: #9191FF; border-color: #8080FF; color: #FFFFFF !important; font-weight: bold; }
.k_prof_act.kfc-prf-blocked { color: #CC3333; background-color: #FFF5F5; border-color: #FFCCCC; font-weight: bold; }
.k_prof_act.kfc-prf-followed { color: #2E7D32; background-color: #F0FFF0; border-color: #A8D8A8; font-weight: bold; }
.kfc-prf-tag-blocked { display: inline-block; margin-left: 4px; padding: 0 5px; font-size: 11px; font-weight: bold; color: #CC3333; background-color: #FFF5F5; border: 1px solid #FFCCCC; vertical-align: middle; }
.kfc-prf-tag-followed { display: inline-block; margin-left: 4px; padding: 0 5px; font-size: 11px; font-weight: bold; color: #2E7D32; background-color: #F0FFF0; border: 1px solid #A8D8A8; vertical-align: middle; }
.k_prof_hd { padding: 0 0 6px 8px; margin-bottom: 8px; border-left: 3px solid #9191FF; font-size: 13px; font-weight: bold; color: #3399FF; }
.k_prof_grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1px; background-color: #DDDDFF; border: 1px solid #DDDDFF; }
.k_prof_cell { background-color: #FFFFFF; padding: 8px 10px; min-width: 0; }
.k_prof_k { display: block; font-size: 12px; color: #888888; }
.k_prof_v { display: block; margin-top: 2px; font-size: 14px; font-style: normal; font-weight: bold; color: #3399FF; word-break: break-word; }
.k_prof_extra { margin-top: 8px; font-size: 12px; color: #666666; }
.k_prof_sig { font-size: 13px; color: #353535; line-height: 1.65; word-break: break-word; }

/* 短消息（message.php） */
.k_msg_hd, .k_msg_list, .k_msg_read, .k_msg_card {
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF;
	margin: 0 0 8px;
}
.k_msg_hd, .k_msg_read, .k_msg_card { padding: 10px 12px; }
.k_msg_use { display: flex; align-items: baseline; gap: 6px; font-size: 13px; color: #666666; }
.k_msg_use_v b, .k_msg_use_p { color: #3399FF; font-weight: bold; }
.k_msg_use_p { margin-left: auto; }
.k_msg_bar { height: 7px; margin-top: 6px; background-color: #EEEEEE; border: 1px solid #CCCCCC; overflow: hidden; }
.k_msg_bar i { display: block; height: 100%; background-color: #87c387; }
.k_msg_full { margin-top: 6px; padding: 5px 8px; background-color: #FFF5F5; border: 1px solid #FFCCCC; color: #ff0000; font-size: 12px; }
.k_msg_tabs { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 10px; }
.k_msg_tab { padding: 5px 10px; background-color: #FFFFFF; border: 1px solid #DDDDFF; color: #0000CC; font-size: 13px; }
.k_msg_tab_write { background-color: #F5F5FF; border-color: #CCCCFF; color: #3399FF; font-weight: bold; }
.k_msg_tab_clear { margin-left: auto; color: #ff0000; border-color: #FFCCCC; background-color: #FFF5F5; }
.k_msg_tab_on, .k_msg_tab_on:visited { background-color: #9191FF; border-color: #8080FF; color: #FFFFFF !important; font-weight: bold; }
.k_msg_row { display: flex; align-items: flex-start; gap: 8px; padding: 10px; border-bottom: 1px solid #DDDDFF; }
.k_msg_row:last-child { border-bottom: none; }
.k_msg_chk { flex: 0 0 auto; padding-top: 2px; }
.k_msg_body { flex: 1 1 auto; min-width: 0; }
.k_msg_tit { display: block; font-size: 14px; font-weight: bold; color: #5511dd; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k_msg_dot { display: inline-block; width: 7px; height: 7px; margin-right: 4px; background-color: #ff0000; vertical-align: 1px; }
.k_msg_meta { display: flex; align-items: center; gap: 8px; margin-top: 4px; font-size: 12px; color: #888888; }
.k_msg_from { max-width: 45%; color: #3399FF; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k_msg_time { margin-left: auto; white-space: nowrap; }
.k_msg_edit { flex: 0 0 auto; font-size: 12px; color: #0000CC; }
.k_msg_empty { padding: 20px 10px; text-align: center; font-size: 13px; color: #999999; }
.k_msg_ops { padding: 10px; background-color: #F5F5FF; border-top: 1px solid #DDDDFF; }
.k_msg_btns { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 6px; }
.k_msg_radio { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; color: #555555; }
.k_msg_read_top { display: flex; align-items: center; gap: 8px; }
.k_msg_read_who { display: flex; align-items: center; gap: 6px; min-width: 0; }
.k_msg_read_k { padding: 1px 6px; background-color: #F5F5FF; border: 1px solid #CCCCFF; color: #3399FF; font-size: 11px; }
.k_msg_read_name { font-size: 14px; font-weight: bold; color: #151515; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k_msg_read_time { margin-left: auto; font-size: 12px; color: #888888; white-space: nowrap; }
.k_msg_read_tit { margin-top: 8px; padding-bottom: 8px; border-bottom: 1px solid #DDDDFF; font-size: 16px; font-weight: bold; color: #151515; }
.k_msg_read_body { margin-top: 8px; font-size: 14px; line-height: 1.7; word-break: break-word; }
.k_msg_read_ops { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.k_msg_act { flex: 1 1 0; padding: 7px 6px; text-align: center; background-color: #FFFFFF; border: 1px solid #DDDDFF; color: #0000CC; font-size: 13px; white-space: nowrap; }
.k_msg_act_main { background-color: #9191FF; border-color: #8080FF; color: #FFFFFF !important; font-weight: bold; }
.k_msg_card_hd { padding: 0 0 6px 8px; margin-bottom: 8px; border-left: 3px solid #9191FF; font-size: 13px; font-weight: bold; color: #3399FF; }
.k_msg_field { margin-bottom: 8px; }
.k_msg_label { display: block; margin-bottom: 4px; font-size: 12px; color: #666666; }
.k_msg_ta { min-height: 170px; }
.k_msg_save { display: flex; align-items: center; gap: 6px; margin: 4px 0 10px; font-size: 13px; color: #555555; }
.k_msg_submit { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.k_msg_hint { font-size: 12px; color: #888888; }
.k_msg_tip { margin-bottom: 8px; padding: 8px 10px; background-color: #FFFBF4; border: 1px solid #DDDDFF; font-size: 12px; color: #666666; }

/* 发帖页与编辑器（post.php） */
.k_post { background-color: #FFFFFF; border: 1px solid #CCCCFF; margin: 0 0 8px; padding: 12px; }
.k_post_hd { display: flex; align-items: center; gap: 8px; }
.k_post_title { padding-left: 8px; border-left: 3px solid #9191FF; font-size: 15px; font-weight: bold; color: #3399FF; }
.k_post_forum, .k_post_hint { margin-left: auto; font-size: 12px; color: #666666; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k_post_pad, .k_post_field { margin-top: 10px; }
.k_post_field:first-child { margin-top: 0; }
.k_post_label { display: block; margin-bottom: 4px; font-size: 12px; color: #666666; }
.k_post_inp, .k_post_sel { width: 100% !important; }
.k_post_tip, .k_ed_tip { margin-top: 6px; font-size: 12px; color: #777777; line-height: 1.55; word-break: break-word; }
.k_post_check { display: flex; align-items: flex-start; gap: 6px; margin-top: 10px; font-size: 13px; }
.k_post_submit { margin: 4px 0 12px; }
.k_post_btn { width: 100%; min-height: 42px; font-size: 15px; }
.k_ed_bar { display: flex; flex-wrap: wrap; gap: 5px; padding-bottom: 8px; margin-bottom: 8px; border-bottom: 1px solid #DDDDFF; }
.k_ed_btn { min-width: 38px; min-height: 30px; padding: 0 8px; background-color: #f2f2f2; border: 1px solid #CCCCCC; color: #353535; font-size: 13px; font-weight: bold; }
.k_ed_ta { width: 100% !important; min-height: 200px; }
.k_att_list { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
.k_att_row, .katt_row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 7px 8px; background-color: #FFFBF4; border: 1px solid #DDDDFF; font-size: 12px; color: #555555; }
.k_att_name, .katt_name { color: #ff0000; font-weight: bold; }
.k_att_ops, .katt_btns { display: inline-flex; gap: 6px; margin-left: auto; }
.k_att_row input.k_att_num { width: 58px !important; min-height: 30px !important; }
.k_att_row input.k_att_inp { width: 136px !important; min-height: 30px !important; }
.katt_lab { padding: 1px 6px; background-color: #F5F5FF; border: 1px solid #CCCCFF; color: #3399FF; }
.katt_btns a, .k_att_ops a { display: inline-block; padding: 2px 8px; border: 1px solid #CCCCFF; background-color: #FFFFFF; color: #0000CC !important; font-size: 12px; }
#smiliebox { border: 1px solid #CCCCFF !important; padding: 6px !important; background-color: #FFFBF4; }
#smiliebox img { width: 28px; height: 28px; margin: 2px; cursor: pointer; }
#pw_box.menu, #menu_face.menu { max-width: calc(100vw - 16px) !important; box-sizing: border-box !important; }
#pw_box #showface, #menu_face #showface { width: auto !important; max-width: 100% !important; }
.kfc-m-emoji-box { margin: 6px 0 8px; padding: 6px 8px; background-color: #FFFBF4; border: 1px solid #CCCCFF; }
.kfc-m-emoji-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
.kfc-m-emoji-lbl { font-size: 12px; color: #666666; margin-right: 2px; }
.kfc-m-emoji-btn { display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; padding: 2px; margin: 0; background-color: #FFFFFF; border: 1px solid #DDDDFF; color: #353535; font-size: 11px; line-height: 1; cursor: pointer; -webkit-tap-highlight-color: rgba(51, 153, 255, 0.2); }
.kfc-m-emoji-btn:active { background-color: #EEEEFF; border-color: #9191FF; }
.kfc-m-emoji-btn img { width: 28px !important; height: 28px !important; max-width: none !important; object-fit: contain; display: block; pointer-events: none; }
.kfc-m-emoji-more { margin-left: auto; padding: 0 8px; height: 28px; line-height: 26px; background-color: #F5F5FF; border: 1px solid #CCCCFF; color: #3399FF; font-size: 12px; font-weight: bold; font-family: inherit; cursor: pointer; }
.kfc-m-emoji-more:active { background-color: #EEEEFF; color: #ff8f45; }
.kfc-m-emoji-grid { display: none; grid-template-columns: repeat(auto-fill, minmax(38px, 1fr)); gap: 4px; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #DDDDFF; }
.kfc-m-emoji-grid.kfc-open { display: grid; }
.kfc-m-emoji-grid .kfc-m-emoji-btn { width: 100%; height: 36px; }

/* 自助评分页（kf_fw_1wkfb.php） */
.k_pf { background-color: #FFFFFF; border: 1px solid #CCCCFF; margin: 0 0 8px; padding: 12px; }
.k_pf_tit { padding-left: 8px; border-left: 3px solid #9191FF; font-size: 15px; font-weight: bold; color: #3399FF; }
.k_pf_tabs { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 10px; }
.k_pf_tab { padding: 5px 10px; background-color: #FFFFFF; border: 1px solid #DDDDFF; color: #0000CC; font-size: 12px; }
.k_pf_tab_on, .k_pf_tab_on:visited { background-color: #9191FF; border-color: #8080FF; color: #FFFFFF !important; font-weight: bold; }
.k_pf_gap { height: 8px; }
.k_pf_tbl { display: block; width: 100%; margin-top: 8px; border-collapse: collapse; }
.k_pf_tbl tbody { display: block; }
.k_pf_tbl tr { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; padding: 9px 0; border-bottom: 1px solid #DDDDFF; }
.k_pf_tbl tr:last-child { border-bottom: none; }
.k_pf_tbl th, .k_pf_tbl tr:has(th) { display: none; }
.k_pf_tbl td { display: block; padding: 0; border: none; font-size: 13px; color: #151515; word-break: break-word; }
.k_pf_tbl td:nth-child(1) { flex: 1 1 100%; order: 2; font-size: 12px; color: #777777; }
.k_pf_tbl td:nth-child(2) { flex: 1 1 100%; order: 1; line-height: 1.5; }
.k_pf_tbl td:nth-child(3) { order: 3; font-size: 12px; color: #666666; }
.k_pf_tbl td:nth-child(4) { order: 4; margin-left: auto; }
.k_pf_tbl td a { color: #5511dd; }
.k_pf_tbl td span[style*="#00ff00"], .k_pf_tbl td font[color="green"] { color: #009900 !important; }
.k_pf_tbl td.k_pf_td_l { flex: 1 1 100%; order: 1 !important; font-size: 12px; color: #666666; }
.k_pf_tbl td.k_pf_td_l + td { flex: 1 1 100%; order: 2 !important; }
.k_pf_tbl td input[type="submit"], .k_pf_tbl td input.indloginm { width: 100% !important; margin: 6px 0 0 !important; }
.k_pf_tbl tr.k_pf_pg { display: block; }
.k_pf_tbl tr.k_pf_pg td { text-align: center; padding: 6px; background-color: #F5F5FF; font-size: 12px; }
.k_pf_st_done { padding: 1px 6px; background-color: #EEFFEE; border: 1px solid #99CC00; color: #009900; font-size: 12px; }
.k_pf_st_new { padding: 1px 6px; background-color: #FFEEFF; border: 1px solid #FF60AF; color: #FF0080; font-size: 12px; font-weight: bold; }
.k_pf_act, .k_pf_act_red { display: inline-block; padding: 2px 8px; border: 1px solid #CCCCFF; background-color: #F5F5FF; color: #0000CC !important; font-size: 12px; font-weight: bold; }
.k_pf_act_red { border-color: #FFCCCC; background-color: #FFF5F5; color: #ff0000 !important; }

/* 登录 / 注册 / 资料表单（窄屏垂直堆叠不溢出） */
table.log1, table.reg1 {
	width: 100% !important;
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF !important;
	border-collapse: collapse;
}
.log1 td, .reg1 td {
	border: none !important;
	border-bottom: 1px solid #DDDDFF !important;
	padding: 9px 12px !important;
}
.log1 tr:last-child td, .reg1 tr:last-child td { border-bottom: none !important; }
table.log1 td, table.reg1 td, table.ping1 td {
	display: block;
	width: auto !important;
	white-space: normal !important;
}
table.log1 td:first-child, table.reg1 td:first-child {
	padding-bottom: 2px !important;
	color: #3399FF;
	font-weight: bold;
	font-size: 13px;
}
.log1 img[name="useravatars"] { max-width: 96px; max-height: 128px; border: 1px solid #CCCCFF; }
table.thread2, table[width="100%"][cellspacing="0"] {
	background-color: transparent;
}
.thread2 td { padding: 8px 10px; border-bottom: 1px solid #DDDDFF; }

/* 提示页（showmsg）与页脚（footer.php） */
.k_msgs {
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF;
	margin: 12px 0;
	padding: 20px 14px;
	text-align: center;
}
.k_msgs_hd {
	display: inline-block;
	padding-left: 8px;
	border-left: 3px solid #9191FF;
	font-size: 16px;
	font-weight: bold;
	color: #3399FF;
}
.k_msgs_body { margin-top: 10px; font-size: 14px; color: #ff0000; font-weight: bold; line-height: 1.65; }
.k_msgs_btn {
	display: block;
	margin-top: 14px;
	min-height: 40px;
	line-height: 38px;
	background-color: #87c3CF;
	border: 1px solid #6ba5CF;
	color: #FFFFFF !important;
	font-weight: bold;
}
.k_ft {
	margin: 10px 0 0;
	padding: 12px 10px 18px;
	border-top: 1px solid #CCCCCC;
	text-align: center;
	font-size: 12px;
	color: #666666;
	line-height: 1.8;
}
.k_ft_mail { color: #0000CC; }
.menu { position: absolute; background-color: #FFFFFF !important; border: 1px solid #9191FF !important; z-index: 1500; }
.menu a { display: block; padding: 6px 12px; color: #5511dd; }
.menu a:active { background-color: #EEEEFF; color: #ff8f45; }
.code {
	background-color: #F7F7FF;
	border: 1px solid #CCCCFF;
	color: #151515;
	padding: 8px 10px;
	overflow-x: auto;
	font-family: Consolas, Menlo, monospace;
	font-size: 13px;
}

/* 物品争夺页（kf_fw_ig_*.php）手机端响应式修复 */
div[style*="width:860px"],
div[style*="width: 860px"] {
	width: 100% !important;
	max-width: 100% !important;
}
table.kf_fw_ig1, table.kf_fw_ig2, table.kf_fw_ig3, table.kf_fw_ig4, table.kf_fw_ig5 {
	width: 100% !important;
	max-width: 100% !important;
	border-collapse: collapse;
}
.kf_fw_ig1 td, .kf_fw_ig3 td {
	height: auto !important;
	line-height: 1.55 !important;
	padding: 6px 6px !important;
}
.kf_fw_ig3 td {
	padding: 3px 2px !important;
}
.kf_fw_ig3 td input[type="text"] {
	width: 100% !important;
	min-height: 26px !important;
	height: auto !important;
	font-size: 11px !important;
	line-height: 1.3 !important;
	padding: 4px 4px !important;
}
.kf_fw_ig3 .indregister {
	display: block !important;
	float: none !important;
	width: 100% !important;
	height: auto !important;
	line-height: 1.35 !important;
	padding: 5px 4px !important;
	font-size: 11px !important;
	text-align: center !important;
	white-space: normal !important;
}
.kf_fw_ig1 td > div:has(> a.ind01),
.kf_fw_ig1 div[style*="height:60px"],
.kf_fw_ig1 div[style*="height: 60px"] {
	display: flex !important;
	flex-wrap: wrap !important;
	align-items: center !important;
	justify-content: center !important;
	gap: 4px !important;
	height: auto !important;
	line-height: normal !important;
	padding: 6px 2px !important;
}
a.ind01 {
	display: inline-flex !important;
	align-items: center !important;
	justify-content: center !important;
	flex: 1 1 auto !important;
	min-width: 0 !important;
	height: auto !important;
	min-height: 36px !important;
	line-height: 1.3 !important;
	padding: 6px 4px !important;
	font-size: 11.5px !important;
	text-align: center !important;
	white-space: nowrap !important;
	box-sizing: border-box !important;
}

/* ==================== M9. 手机版 KFOnline 助手组件 & 触控友好弹窗 ==================== */
.kfc-kfol-end {
	margin-left: auto;
	padding: 0 7px;
	line-height: 20px;
	font-size: 11px;
	color: #3399FF !important;
	background-color: #F5F5FF;
	border: 1px solid #CCCCFF;
	white-space: nowrap;
}
.kfc-kfol-today { color: #FF0080 !important; font-weight: bold !important; }
.kfc-kfol-tpages {
	display: inline-flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 3px;
	font-size: 11px;
	color: #888888;
}
.kfc-kfol-tpages a {
	display: inline-block;
	padding: 0 5px;
	line-height: 18px;
	background-color: #F5F5FF;
	border: 1px solid #DDDDFF;
	color: #0000CC !important;
}
.kfc-m-goto {
	display: flex;
	align-items: center;
	gap: 6px;
	margin-top: 8px;
	padding-top: 8px;
	border-top: 1px dashed #DDDDFF;
	font-size: 12px;
	color: #555555;
}
.kfc-m-goto input {
	width: 72px !important;
	min-height: 30px !important;
	height: 30px;
	padding: 2px 6px;
	font-size: 14px;
	text-align: center;
}
.kfc-m-goto button {
	min-height: 30px;
	height: 30px;
	padding: 0 12px;
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF;
	color: #3399FF;
	font-size: 12px;
	font-weight: bold;
	cursor: pointer;
}
.kfc-kfol-floorlink { color: inherit !important; text-decoration: none !important; }
.kfc-kfol-mq-chk {
	flex: 0 0 auto;
	display: inline-flex;
	align-items: center;
	gap: 3px;
	padding: 1px 6px;
	background-color: #FFFFFF;
	border: 1px solid #CCCCFF;
	font-size: 11px;
	color: #3399FF;
	user-select: none;
}
.kfc-kfol-mq-chk input { width: 14px; height: 14px; margin: 0; }
.kfc-kfol-mqbar {
	position: fixed;
	left: 8px;
	right: 8px;
	bottom: 10px;
	max-width: 704px;
	margin: 0 auto;
	z-index: 9998;
	background-color: #FFFFFE;
	border: 2px solid #9191FF;
	padding: 8px 10px;
	box-shadow: 0 2px 10px rgba(0, 0, 0, 0.22);
	font-size: 13px;
	color: #151515;
	display: none;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	flex-wrap: wrap;
}
.kfc-kfol-mqbar.kfc-show { display: flex; }
.kfc-kfol-copycode {
	display: inline-block;
	margin-left: 8px;
	padding: 0 6px;
	font-size: 12px;
	font-weight: normal;
	background-color: #F5F5FF;
	border: 1px solid #CCCCFF;
	color: #0000CC !important;
	cursor: pointer;
}
.kfc-kfol-memo {
	display: inline-block;
	margin-left: 5px;
	padding: 0 5px;
	font-size: 11px;
	font-weight: normal;
	color: #666666;
	background-color: #FFFBF4;
	border: 1px solid #CCCCCC;
	vertical-align: middle;
}
.kfc-kfol-follow-tag {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	height: 18px;
	margin: 0 5px 0 0;
	padding: 0 5px;
	font-size: 11px;
	font-weight: bold;
	line-height: 1;
	color: #D95B00;
	background-color: #FFF3E0;
	border: 1px solid #FFBD7A;
	border-radius: 3px;
	vertical-align: middle;
	position: relative;
	top: -1px;
}
.k_read_user .kfc-kfol-follow-tag {
	margin: 0 0 0 5px;
}
html body .k_read_floor.kfc-kfol-follow {
	border: 2px solid #ff8f45 !important;
	box-shadow: 0 0 6px 2px rgba(255, 143, 69, 0.5) !important;
	background-color: #FFFAF3 !important;
}
html body .k_read_floor.kfc-kfol-follow .k_read_bar {
	background-color: #FFF3E0 !important;
	border-bottom-color: #FFD2A8 !important;
}
html body .k_midx.kfc-kfol-follow,
html body .k_tl_row.kfc-kfol-follow {
	background-color: #FFF6E8 !important;
	border-left: 3px solid #ff8f45 !important;
}
.kfc-kfol-blocked { display: none !important; }
.kfc-kfol-toast {
	position: fixed;
	top: 52px;
	left: 10px;
	right: 10px;
	max-width: 420px;
	margin: 0 auto;
	z-index: 10002;
	padding: 9px 12px;
	background-color: #FFFBF4;
	border: 2px solid #9191FF;
	color: #151515;
	font-size: 13px;
	line-height: 1.5;
	box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
}
.kfc-mini-btn {
	min-height: 30px;
	line-height: 28px;
	padding: 0 10px;
	font-size: 12px;
	border: 1px solid #CCCCCC;
	background-color: #FFFFFF;
	color: #353535;
	cursor: pointer;
	white-space: nowrap;
	font-family: inherit;
}
.kfc-mini-btn.kfc-primary {
	border-color: #6ba5CF;
	background-color: #87c3CF;
	color: #FFFFFF;
	font-weight: bold;
}
/* 手机端弹窗（助手设置 & 自定义背景） */
.kfc-kfol-mask {
	position: fixed;
	inset: 0;
	z-index: 10000;
	background: rgba(0, 0, 0, 0.42);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 10px;
}
.kfc-kfol-dlg {
	width: 96vw;
	max-width: 520px;
	max-height: 88vh;
	background-color: #FFFBF4;
	border: 2px solid #9191FF;
	box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
	display: flex;
	flex-direction: column;
	color: #151515;
	font-size: 13px;
}
.kfc-kfol-dlg-h {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	padding: 9px 12px;
	background-color: #F5F5FF;
	border-bottom: 1px solid #CCCCFF;
	font-size: 14px;
	font-weight: bold;
	color: #3399FF;
}
.kfc-kfol-dlg-b {
	padding: 10px 12px;
	overflow-y: auto;
	-webkit-overflow-scrolling: touch;
	line-height: 1.7;
}
.kfc-kfol-dlg-b fieldset {
	border: 1px solid #CCCCFF;
	padding: 8px 10px;
	margin: 0 0 10px;
	background-color: #FFFFFF;
}
.kfc-kfol-dlg-b legend {
	font-weight: bold;
	color: #3399FF;
	padding: 0 5px;
	font-size: 13px;
}
.kfc-kfol-opt {
	display: flex;
	align-items: center;
	gap: 6px;
	width: 100%;
	padding: 3px 0;
	cursor: pointer;
}
.kfc-kfol-opt input[type="checkbox"] { margin: 0; flex: 0 0 auto; }
.kfc-kfol-inp-row {
	display: flex;
	flex-direction: column;
	align-items: stretch;
	gap: 3px;
	margin: 6px 0;
}
.kfc-kfol-inp-row label { color: #353535; font-size: 12px; font-weight: bold; }
.kfc-kfol-inp-row input[type="text"],
.kfc-kfol-inp-row input[type="number"],
.kfc-kfol-inp-row textarea {
	width: 100% !important;
	max-width: none !important;
	min-height: 34px;
	padding: 4px 8px;
	border: 1px solid #CCCCCC;
	background-color: #FFFFFF;
	font-size: 14px;
}
.kfc-kfol-dlg-f {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 6px;
	padding: 8px 12px;
	background-color: #F5F5FF;
	border-top: 1px solid #CCCCFF;
}
.kfc-custom-row {
	display: flex;
	align-items: center;
	gap: 6px;
	margin-bottom: 8px;
}
.kfc-custom-row:last-child { margin-bottom: 0; }
.kfc-custom-row label { flex: 0 0 64px; font-size: 12px; color: #555555; }
.kfc-custom-row input[type="text"],
.kfc-custom-row select {
	flex: 1 1 auto;
	min-width: 0;
	min-height: 32px;
	height: 32px;
	padding: 0 6px;
	font-size: 13px;
	border: 1px solid #CCCCCC;
	background-color: #FFFFFF;
}
.kfc-custom-row input[type="color"] {
	width: 40px;
	height: 32px;
	padding: 1px;
	border: 1px solid #CCCCCC;
	background-color: #FFFFFF;
}
.kfc-custom-row input[type="range"] { flex: 1 1 auto; min-width: 0; margin: 0; }
.kfc-custom-val { flex: 0 0 36px; text-align: right; font-size: 12px; color: #666666; }
.kfc-color-hex { flex: 1 1 auto; min-width: 0; font-size: 12px; color: #666666; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; }
.kfc-custom-tip { font-size: 12px; color: #777777; line-height: 1.5; margin-top: 6px; }
.kfc-preset-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-bottom: 8px; }
.kfc-preset-wrap { position: relative; }
.kfc-preset-btn { display: block; width: 100%; aspect-ratio: 16 / 9; padding: 0; margin: 0; border: 1px solid #CCCCFF; background-color: #FFFFFF; overflow: hidden; cursor: pointer; box-sizing: border-box; }
.kfc-preset-btn.kfc-active { border: 2px solid #3399FF; box-shadow: 0 0 0 1px rgba(51, 153, 255, 0.35); }
.kfc-preset-btn img { display: block; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
.kfc-preset-swatch { display: block; width: 100%; height: 100%; box-sizing: border-box; pointer-events: none; }
.kfc-preset-swatch-cream { background: linear-gradient(135deg, #FFFBF4 0%, #FFFBF4 62%, #F5ECDC 62%, #F5ECDC 100%); }
.kfc-preset-swatch-dark { background: linear-gradient(135deg, #16181D 0%, #16181D 62%, #2B303B 62%, #2B303B 100%); }
.kfc-preset-del { position: absolute; top: -5px; right: -5px; width: 18px; height: 18px; padding: 0; margin: 0; border: 1px solid #FFAAAA; border-radius: 50%; background-color: #FFF5F5; color: #CC3333; font-size: 12px; font-weight: bold; line-height: 16px; text-align: center; cursor: pointer; z-index: 2; }
.kfc-preset-add { display: flex; align-items: center; justify-content: center; width: 100%; aspect-ratio: 16 / 9; padding: 0; margin: 0; border: 1px dashed #B0B0EE; background-color: #FAFAFF; color: #6688CC; font-size: 20px; font-weight: bold; line-height: 1; cursor: pointer; box-sizing: border-box; }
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

	function normalizeHexColor(val) {
		var s = String(val || '').trim();
		return /^#[0-9a-f]{6}$/i.test(s) ? s.toUpperCase() : '';
	}

	function hexToRgb(hex) {
		var h = normalizeHexColor(hex);
		if (!h) return null;
		return {
			r: parseInt(h.slice(1, 3), 16),
			g: parseInt(h.slice(3, 5), 16),
			b: parseInt(h.slice(5, 7), 16)
		};
	}

	function buildThemeCss(theme) {
		var allowExt = !!theme.allowExtBg;
		var hasCustomImg = !allowExt && !!theme.customUrl;
		var isDark = !allowExt && !hasCustomImg && !!theme.darkMode;
		var customColor = allowExt ? '#FFFBF4' : (isDark ? '#16181D' : (theme.customColor || '#FFFBF4'));
		var homeFc = normalizeHexColor(theme.homeFontColor);
		var followFc = normalizeHexColor(theme.followColor);
		var hasCustomFont = KFOL_ENABLED && KFOL_CFG.threadFontSize && KFOL_CFG.threadFontSize >= 10;
		if (!hasCustomImg && !isDark && customColor.toUpperCase() === '#FFFBF4' && !homeFc && !followFc && !hasCustomFont) {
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
		} else if (isDark) {
			var darkTxtPct = Math.max(50, Math.min(100, Number(theme.darkTextBrightness != null ? theme.darkTextBrightness : 88)));
			var darkTb = darkTxtPct / 100;
			var darkTxt = 'rgb(' + Math.round(242 * darkTb) + ', ' + Math.round(246 * darkTb) + ', ' + Math.round(252 * darkTb) + ')';
			var darkSb = Math.max(0.46, Math.min(0.78, darkTb * 0.72));
			var darkMuted = 'rgb(' + Math.round(218 * darkSb) + ', ' + Math.round(226 * darkSb) + ', ' + Math.round(240 * darkSb) + ')';
			var darkImgPct = Math.max(40, Math.min(100, Number(theme.darkImgBrightness != null ? theme.darkImgBrightness : 85)));
			var darkImgFilter = darkImgPct < 100 ? ('brightness(' + (darkImgPct / 100).toFixed(2) + ')') : 'none';
			var darkImgHover = theme.darkImgHoverRestore !== false;
			var darkImgSel =
				'html body .k_rdfloor .k_content img:not([src*="/smile/"]):not([src*="smilies"]),' +
				'html body .k_read_content img:not([src*="/smile/"]):not([src*="smilies"]),' +
				'html body .tpc_content img:not([src*="/smile/"]):not([src*="smilies"]),' +
				'html body .k_flooruser img, html body .k_read_user img, html body .k_prf_avatar img,' +
				'html body #top80 img';
			var darkImgCss = darkImgPct < 100
				? (
					darkImgSel + ' { filter: ' + darkImgFilter + ' !important; transition: filter 0.18s ease !important; }' +
					(darkImgHover ? (darkImgSel.replace(/,/g, ':hover,') + ':hover { filter: brightness(1) !important; }') : '')
				)
				: '';
			/* PHPWind refreshto 独立跳转提示页（如发帖完毕自动跳转页，无导航栏、带 meta refresh 或 #F4FBFF 浅蓝提示框） */
			var darkRefreshCss =
				'html:has(meta[http-equiv="refresh" i]) body div:not(#alldiv),' +
				'html:has(meta[http-equiv="refresh" i]) body table,' +
				'html:has(meta[http-equiv="refresh" i]) body td,' +
				'html:has(meta[http-equiv="refresh" i]) body th,' +
				'html body:not(:has(.topmenuo)):not(:has(#topmenu)):not(:has(.k_midx)):not(:has(.k_read_floor)) div:not(#alldiv),' +
				'html body:not(:has(.topmenuo)):not(:has(#topmenu)):not(:has(.k_midx)):not(:has(.k_read_floor)) table,' +
				'html body:not(:has(.topmenuo)):not(:has(#topmenu)):not(:has(.k_midx)):not(:has(.k_read_floor)) td,' +
				'html body:not(:has(.topmenuo)):not(:has(#topmenu)):not(:has(.k_midx)):not(:has(.k_read_floor)) th,' +
				'.tips, .d_m,' +
				'[style*="f4fbff" i], [style*="f7fbff" i], [style*="f2f8ff" i], [style*="eaf4ff" i],' +
				'[bgcolor="#f4fbff" i], [bgcolor="#f7fbff" i], [bgcolor="#ffffff" i], [bgcolor="#fff" i], [bgcolor="white" i] {' +
					'background: #20232A !important;' +
					'background-color: #20232A !important;' +
					'border-color: #3D4556 !important;' +
					'color: ' + darkTxt + ' !important;' +
				'}' +
				'html:has(meta[http-equiv="refresh" i]) body center,' +
				'html body:not(:has(.topmenuo)):not(:has(#topmenu)):not(:has(.k_midx)):not(:has(.k_read_floor)) center {' +
					'background: transparent !important;' +
					'background-color: transparent !important;' +
				'}' +
				'html:has(meta[http-equiv="refresh" i]) body a,' +
				'html body:not(:has(.topmenuo)):not(:has(#topmenu)):not(:has(.k_midx)):not(:has(.k_read_floor)) a {' +
					'color: #7BB8FF !important;' +
				'}' +
				'html:has(meta[http-equiv="refresh" i]) body a:hover,' +
				'html body:not(:has(.topmenuo)):not(:has(#topmenu)):not(:has(.k_midx)):not(:has(.k_read_floor)) a:hover {' +
					'color: #FFB366 !important;' +
				'}';

			if (isMobilePage) {
				css.push(
					':root { color-scheme: dark; }' +
					':root, html:root, html:root body, html #alldiv {' +
						'background: #16181D !important;' +
						'background-color: #16181D !important;' +
						'background-image: none !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'a, a:visited { color: #7BB8FF; }' +
					'a:hover, a:active { color: #FFB366; }' +
					'hr, .line, .bderall, .bderlr { border-color: #343A46 !important; }' +
					'.black { color: ' + darkTxt + ' !important; }' +
					'font[color="blue"] { color: #7BB8FF !important; }' +
					'.red, font[color="red"], .k_read_danger, .k_msgs_body { color: #FF7878 !important; }' +
					'fieldset { background-color: #1B1E25 !important; border-color: #3A4150 !important; color: ' + darkTxt + ' !important; }' +
					'fieldset legend { color: #7BB8FF !important; background-color: transparent !important; }' +
					/* 顶部吸顶导航与抽屉菜单 */
					'.topmenu, #topmenu, .topmenuo {' +
						'background-color: #1C1F26 !important;' +
						'border-color: #343A46 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'.topmenuo3 { border-right-color: #2E3440 !important; }' +
					'.topmenuo3 a, #topmenu .topmenuo3 a { color: #7BB8FF !important; background-color: transparent !important; }' +
					'.topmenuo3 a.kfc-m-navon { background-color: #282D38 !important; color: #FFB366 !important; }' +
					'.topthread, #top_thread, .kfc-m-drawer {' +
						'background-color: #1D2027 !important;' +
						'border-color: #3A4150 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'.topthread a, .kfc-m-drawer a, .kfc-m-drawer button {' +
						'background-color: #262A34 !important;' +
						'border-color: #3A4150 !important;' +
						'color: #7BB8FF !important;' +
					'}' +
					'.topthread a:active, .kfc-m-drawer a:active, .kfc-m-drawer button:active { background-color: #323846 !important; color: #FFB366 !important; }' +
					'.topthread a[style*="FF6666" i] { background-color: #2E2226 !important; border-color: #5C353E !important; color: #FF8899 !important; }' +
					'.topthread a[style*="ff0000" i] { background-color: #321F26 !important; border-color: #6B3242 !important; color: #FF7B7B !important; }' +
					'.topthread a[style*="999999"] { background-color: #22262E !important; border-color: #343A46 !important; color: ' + darkMuted + ' !important; }' +
					'.kfc-m-drawer .kfc-m-close { background-color: #282D38 !important; border-color: #3E4554 !important; color: #7BB8FF !important; }' +
					'.kfc-m-drawer .kfc-m-accent { background-color: #1E2E22 !important; border-color: #3D6B44 !important; color: #6EDB7C !important; }' +
					/* 主卡片与通用表格容器 */
					'.t, .t1, .t2, .t3, .b_div, table.index1, table.thread1, table.log1, table.reg1, .menu,' +
					'.indfield td, .indbox0, .indbox2, .indbox4, .indbox3, .indbox6,' +
					'.k_midx, .index1 .indexlbtit, .index1 li.indexlbtit2,' +
					'.k_tl_head, .k_tl_list, .k_tl_sub, .k_read_head, html body .k_read_floor, .readtext,' +
					'.k_fp, .k_post, #smiliebox, .kfc-m-emoji-box, .k_sres, .k_prof, .k_prof_cell,' +
					'.k_msg_hd, .k_msg_list, .k_msg_read, .k_msg_card, .k_pf, .k_msgs,' +
					'.kfc-kfol-dlg, .kfc-kfol-dlg-b, .kfc-kfol-dlg-f, .kfc-kfol-toast, .kfc-kfol-mqbar {' +
						'background-color: #20232A !important;' +
						'border-color: #343A46 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'html body .k_read_floor { border-color: var(--kfc-floor-color, #343A46) !important; box-shadow: none !important; }' +
					'tr.f_one td, .f_one, .f_two, td.y-style, .thread1 td, .log1 td, .reg1 td, .thread2 td,' +
					'.k_tl_row, .k_tl_subrow, .k_sres_row, .k_msg_row, .k_pf_tbl tr {' +
						'background-color: #20232A !important;' +
						'border-color: #2F3542 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					/* 首页信息块与顶条 */
					'.indbox0_1, .indbox0_2, .indbox0_3 { background-color: #2B2029 !important; border-color: #4D3248 !important; color: #FF82BF !important; }' +
					'.indbox1, .k_tl_actmain, .pages b, .k_prof_mark_lv, .k_prof_act_main, .k_msg_tab_on, .k_msg_act_main, .k_pf_tab_on {' +
						'background-color: #3B4268 !important; border-color: #4C5682 !important; color: #FFFFFF !important;' +
					'}' +
					'.indbox5 { background-color: #2B2029 !important; border-color: #6B3654 !important; color: #FF78B8 !important; }' +
					/* 次级表头 / 工具栏 / 分隔带 */
					'tr.h, td.h, .h, .k_read_bar, .readlou, .k_tl_subhd, .k_tl_top, .k_tl_gap,' +
					'.k_sres_top, .k_msg_ops, .k_msg_tip, .k_pf_tbl tr.k_pf_pg td,' +
					'.kfc-m-drawer-hd, .kfc-kfol-dlg-h, .k_mft {' +
						'background-color: #262A33 !important;' +
						'border-color: #343A46 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					/* 帖子阅读页标题、正文、引用、标签、多引与楼层细节 */
					'html body .k_read_tit, html body .k_read_cnt b, html body .k_read_content, html body .tpc_content,' +
					'.k_prof_name, .k_prof_v, .k_prof_sig, .k_msg_read_name, .k_msg_read_tit, .k_pf_tbl td {' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'.k_read_uname { color: var(--kfc-floor-color, #7BB8FF); }' +
					'.k_read_meta, .k_read_user, .readidms, .kfc-m-goto, .k_ed_bar, .kfc-m-emoji-grid, .k_msg_read_tit {' +
						'border-color: #343A46 !important;' +
					'}' +
					'.k_read_face img, .readidmstop img, .k_prof_ava img, .log1 img[name="useravatars"] { border-color: #3E4554 !important; background-color: #1B1E25 !important; }' +
					'.k_read_fname, .kfc-kfol-mq-chk, .k_tl_subtag, .k_sres_f, .k_prof_mark, .k_msg_read_k, .katt_lab,' +
					'.kfc-kfol-copycode, .kfc-kfol-memo, .kfc-kfol-end, .kfc-kfol-tpages a, .kfc-m-emoji-more,' +
					'.b_tit5 a, a.abtn, .pages a, .k_prof_act, .k_msg_tab, .k_msg_tab_write, .k_msg_act,' +
					'.k_pf_tab, .k_pf_act, .katt_btns a, .k_att_ops a {' +
						'background-color: #282D38 !important;' +
						'border-color: #3E4554 !important;' +
						'color: #7BB8FF !important;' +
					'}' +
					'.kfc-kfol-mq-chk { color: ' + darkTxt + ' !important; }' +
					'.k_read_floormenu { background-color: #22262F !important; border-bottom-color: #343A46 !important; }' +
					'.k_read_floormenu a, .readcza { background-color: #2B303C !important; color: ' + darkTxt + ' !important; }' +
					'.k_read_hidden, .k_prof_ban, .k_prof_act.kfc-prf-blocked, .kfc-prf-tag-blocked,' +
					'.k_msg_full, .k_msg_tab_clear, .k_pf_act_red {' +
						'background-color: #2E1F23 !important; border-color: #5C323B !important; color: #FF7B7B !important;' +
					'}' +
					'.k_prof_act.kfc-prf-followed, .kfc-prf-tag-followed, .k_pf_st_done {' +
						'background-color: #1E2E22 !important; border-color: #3D6B44 !important; color: #6EDB7C !important;' +
					'}' +
					'.k_pf_st_new { background-color: #2E202B !important; border-color: #6B3654 !important; color: #FF78B8 !important; }' +
					'.k_prof_grid { background-color: #343A46 !important; border-color: #343A46 !important; }' +
					'.k_msg_bar { background-color: #2B303B !important; border-color: #3E4554 !important; }' +
					'.k_att_row, .katt_row, .read_fds, .code, .kfc-kfol-dlg-b fieldset {' +
						'background-color: #1B1E25 !important;' +
						'border-color: #3A4150 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'.read_fds legend, .kfc-kfol-dlg-b legend { color: #7BB8FF !important; background-color: transparent !important; }' +
					/* 链接色与主按钮 */
					'.k_midx_t, .index1 .indexlbtit a, .index1 li.indexlbtit2 a, .k_tl_name, .k_tl_tit, .k_tl_tit a,' +
					'.k_tl_subname, .k_read_content a, .tpc_content a, .k_msg_edit, .k_ft_mail {' +
						'color: #7BB8FF !important;' +
					'}' +
					'.k_fp_btn { background-color: #2E6B47 !important; border-color: #3D885B !important; color: #FFFFFF !important; }' +
					/* 表单输入与按钮 */
					'input:not([type]), input[type="text"], input[type="search"], input[type="url"], input[type="email"],' +
					'input[type="password"], input[type="number"], input[type="tel"], input[type="color"], textarea, select,' +
					'[contenteditable="true"], .kfc-m-emoji-btn, .kfc-mini-btn, .k_read_opbtn, .k_tl_act, .k_ed_btn,' +
					'.kfc-m-goto button, input[type="submit"]:not(.k_fp_btn), input[type="button"],' +
					'button:not(.kfc-preset-btn):not(.kfc-preset-del):not(.kfc-preset-add) {' +
						'background-color: #282C36 !important;' +
						'border-color: #3E4554 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'.kfc-mini-btn.kfc-primary, .k_tl_sbtn, .indloginm { background-color: #2E5D75 !important; border-color: #3E7794 !important; color: #FFFFFF !important; }' +
					'blockquote, .blockquote, .k_read_content blockquote { background-color: #191C22 !important; border-color: #3E4554 !important; border-left-color: #6B78C4 !important; color: ' + darkTxt + ' !important; }' +
					'.k_msgs_btn { background-color: #2E5D75 !important; border-color: #3E7794 !important; color: #FFFFFF !important; }' +
					/* 辅助弱化文字 */
					'.t3, .k_midx_m, .k_midx_m i, .k_tl_guide, .k_tl_meta, .k_tl_time, .k_read_time, .k_read_lv,' +
					'.k_read_cnt, .k_read_marks li, .k_prof_sub, .k_prof_k, .k_prof_extra, .k_msg_use, .k_msg_radio,' +
					'.k_msg_label, .k_msg_save, .k_msg_tip, .k_post_forum, .k_post_hint, .k_post_label,' +
					'.kfc-m-emoji-lbl, .k_pf_tbl td:nth-child(3), .k_pf_tbl td.k_pf_td_l, .k_ft,' +
					'.kfc-m-goto, .kfc-custom-tip, .kfc-kfol-opt, .kfc-kfol-inp-row label, .kfc-custom-row label,' +
					'.kfc-custom-val, .kfc-color-hex, .kfc-kfol-dlg-b div[style*="color:#777"], .kfc-kfol-dlg-b span[style*="color:#888"], #kfc-kfol-import-msg {' +
						'color: ' + darkMuted + ' !important;' +
					'}' +
					'.k_ft { border-top-color: #343A46 !important; }' +
					/* 正文内写死黑字兜底反色 */
					'html body .k_read_content font[color="black"], html body .k_read_content [style*="color:#000"], html body .k_read_content [style*="color: #000"],' +
					'html body .k_read_content [style*="color:#111"], html body .k_read_content [style*="color:#222"], html body .k_read_content [style*="color:#333"],' +
					'html body .k_read_content [style*="rgb(0, 0, 0)"], html body .k_read_content [style*="rgb(0,0,0)"],' +
					'html body .tpc_content font[color="black"], html body .tpc_content [style*="color:#000"], html body .tpc_content [style*="color: #000"],' +
					'html body .tpc_content [style*="rgb(0, 0, 0)"], html body .tpc_content [style*="rgb(0,0,0)"] { color: ' + darkTxt + ' !important; }' +
					/* 关注高亮与今日新帖高亮 */
					'.kfc-kfol-today { color: #FF4DA6 !important; font-weight: bold !important; }' +
					'html body .kfc-kfol-follow-tag { background-color: rgba(255, 143, 69, 0.22) !important; border-color: rgba(255, 143, 69, 0.55) !important; color: #FFB366 !important; }' +
					'html body .k_read_floor.kfc-kfol-follow, html body .k_midx.kfc-kfol-follow, html body .k_tl_row.kfc-kfol-follow {' +
						'background-color: #2B241B !important;' +
					'}' +
					'html body .k_read_floor.kfc-kfol-follow .k_read_bar { background-color: #32281E !important; border-bottom-color: #5E452C !important; }' +
					/* 物品争夺页（kf_fw_ig_*.php）移动端暗黑适配 */
					'.kf_fw_ig1, .kf_fw_ig2, .kf_fw_ig3, .kf_fw_ig4, .kf_fw_ig5, .kf_fw_ig1 td, .kf_fw_ig2 td, .kf_fw_ig3 td, .kf_fw_ig4 td, .kf_fw_ig5 td, #boxtext {' +
						'background-color: #20232A !important; border-color: #343A46 !important; color: ' + darkTxt + ' !important;' +
					'}' +
					'.kf_fw_ig_title1, .kf_fw_ig_title4 { background-color: #2B3350 !important; color: #E2E8F8 !important; border-color: #3A4468 !important; }' +
					'.kf_fw_ig_title2, .kf_fw_ig_title3 { background-color: #1D2027 !important; border-color: #343A46 !important; color: ' + darkMuted + ' !important; }' +
					'.kf_fw_ig_title2 a, .kf_fw_ig_title3 a, .kf_fw_ig1 a:not(.indregister):not(.ind01):not(.kfc-box-all), .kf_fw_ig2 a, .kf_fw_ig4 a, a[href^="mailto:"] { color: #7BB8FF !important; }' +
					'.kf_fw_ig_title2 a[style*="ff0000" i], .kf_fw_ig3 span[style*="ff0000" i] { color: #FF7B7B !important; }' +
					'.kf_fw_ig1 span[style*="0000FF" i], .kf_fw_ig1 span[style*="0000CC" i], .kf_fw_ig3 span[style*="0000FF" i], .kf_fw_ig4 span[style*="0000FF" i] { color: #7BB8FF !important; }' +
					'.kf_fw_ig1 span[style*="009900" i] { color: #6EDB7C !important; }' +
					'a.ind01, .kf_fw_boxa a { background-color: #282D38 !important; border-color: #465068 !important; color: #7BB8FF !important; }' +
					'a.ind01:active, .kf_fw_boxa a:active { background-color: #343B49 !important; color: #FFB366 !important; }' +
					'.kf_fw_ig1 td[style*="F3F3F3" i], #pk_text_div { background-color: #1A1D24 !important; }' +
					'.pk_log_g { background-color: #3E2747 !important; color: #F2C8FF !important; }' +
					'.pk_log_i { background-color: #452F22 !important; color: #FFD2B3 !important; }' +
					'.pk_log_u { background-color: #47242A !important; color: #FFC0C6 !important; }' +
					'.pk_log_v { background-color: #1E5B3A !important; color: #FFFFFF !important; }' +
					'.pk_log_f { background-color: #7A2922 !important; color: #FFFFFF !important; }' +
					'.pk_log_left { background-color: #3C2428 !important; color: #FFD2D6 !important; box-shadow: none !important; }' +
					'.pk_log_right { background-color: #252C42 !important; color: #C9DAFF !important; box-shadow: none !important; }' +
					'.pk_log_center { background-color: #203828 !important; color: #B8F0C4 !important; box-shadow: none !important; }' +
					'.kfc-mybp-bar, .kfc-mybp-sum { background-color: #242834 !important; border-color: #3A4150 !important; color: ' + darkTxt + ' !important; }' +
					'.kfc-mybp-log { background-color: #1A1D24 !important; border-color: #343A46 !important; color: ' + darkTxt + ' !important; }' +
					'.kfc-box-act { color: #7BB8FF !important; }' +
					'.kfc-box-act.kfc-box-all { color: #FFB366 !important; }' +
					/* 全站 <font color="..."> 深色高对比适配（版块分类、置顶公告、帖内彩字） */
					'font[color="blue" i], font[color="#0000cc" i], font[color="#0000ff" i], font[color="#000099" i], font[color="#000080" i], font[color="navy" i], font[color="darkblue" i], font[color="#003399" i], font[color="#0033cc" i] { color: #7BB8FF !important; }' +
					'font[color="red" i], font[color="#cc0000" i], font[color="#ff0000" i], font[color="#990000" i], font[color="#800000" i], font[color="darkred" i], font[color="maroon" i] { color: #FF7878 !important; }' +
					'font[color="purple" i], font[color="#cc00cc" i], font[color="#990099" i], font[color="#660099" i], font[color="#800080" i], font[color="#9900cc" i], font[color="#6600cc" i], font[color="darkmagenta" i] { color: #E08CFF !important; }' +
					'font[color="green" i], font[color="#008000" i], font[color="#009900" i], font[color="#006600" i], font[color="#008800" i], font[color="darkgreen" i], font[color="#2e7d32" i] { color: #6EDB7C !important; }' +
					'font[color="#996600" i], font[color="#cc6600" i], font[color="#804000" i], font[color="brown" i] { color: #FFB86C !important; }' +
					'font[color="black" i], font[color="#000000" i], font[color="#000" i], font[color="#333333" i], font[color="#333" i] { color: ' + darkTxt + ' !important; }' +
					darkRefreshCss +
					darkImgCss
				);
			} else {
				css.push(
					':root { color-scheme: dark; }' +
					':root, html:root, html:root body, html #alldiv {' +
						'background: #16181D !important;' +
						'background-color: #16181D !important;' +
						'background-image: none !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					/* 全局默认链接、分割线、通用色字与传统表格/弹窗兜底 */
					'html a, html a:visited { color: #7BB8FF; }' +
					'html a:hover { color: #FFB366; }' +
					'html .red, font[color="red" i], font[color="#cc0000" i], font[color="#ff0000" i], font[color="#990000" i], font[color="#800000" i], font[color="darkred" i], font[color="maroon" i],' +
					'td[style*="color:#ff0000" i], td[style*="color: #ff0000" i], span[style*="color:#ff0000" i], span[style*="color: #ff0000" i] { color: #FF7878 !important; }' +
					'font[color="blue" i], font[color="#0000cc" i], font[color="#0000ff" i], font[color="#000099" i], font[color="#000080" i], font[color="navy" i], font[color="darkblue" i], font[color="#003399" i], font[color="#0033cc" i], font[color="#336699" i] { color: #7BB8FF !important; }' +
					'font[color="purple" i], font[color="#cc00cc" i], font[color="#990099" i], font[color="#660099" i], font[color="#800080" i], font[color="#9900cc" i], font[color="#6600cc" i], font[color="darkmagenta" i] { color: #E08CFF !important; }' +
					'font[color="green" i], font[color="#008000" i], font[color="#009900" i], font[color="#006600" i], font[color="#008800" i], font[color="darkgreen" i], font[color="#2e7d32" i] { color: #6EDB7C !important; }' +
					'font[color="#996600" i], font[color="#cc6600" i], font[color="#804000" i], font[color="brown" i] { color: #FFB86C !important; }' +
					'font[color="black" i], font[color="#000000" i], font[color="#000" i], font[color="#333333" i], font[color="#333" i] { color: ' + darkTxt + ' !important; }' +
					'html body .kf_ils .k_ale, html body .kf_ils .k_ale:hover, html body .k_ale, html body .k_ale:hover { background-color: #2A2F3B !important; border-color: #343A46 !important; }' +
					'html body .k_ale_green { background-color: #2E5A35 !important; color: #E8F8E8 !important; }' +
					'html body .k_ale_blue { background-color: #34416E !important; color: #E2E8F8 !important; }' +
					'html .bderall, html .bderlr, html .bdivl, html .bdivr { border-color: #343A46 !important; }' +
					'html #alldiv > .drow:has(.topmenuo), html #alldiv > .drow.kfc-navrow {' +
						'background: #20232A !important;' +
						'box-shadow: 0 2px 6px rgba(0, 0, 0, 0.48) !important;' +
					'}' +
					/* 主卡片容器、传统表格与 PHPWind 弹窗菜单 */
					'.topmenuo, .topmenuo1, .topmenuo2, .topmenuo6, .topmenuo7, .topmenuo7 a,' +
					'.k_ale, html .ind_ops, html .ind_op, html .ind_prog, html #k_g26, .k_g26_head, .k_g26_arena, .k_g26_log,' +
					'.k_thhead, .thread1, .thread1 th, .thread1 td, .k_rdhead, html body .k_rdfloor, html body .k_floormain,' +
					'.k_floormenu, .k_prf, .k_prf_avatar, .k_prf_sign, .k_prf_btn, .k_msg, .k_msgbox, .k_msg_read_body,' +
					'.k_pf, .k_pf_note, .k_gjc, .k_fav, .k_fav_side, .k_pm, .k_pm_fmt, .k_pm_face,' +
					'.k_lv2_card, .k_lv2_opt, .k_lv2_drop, .k_lv2_rec, html .kshs_nav, html .kshs_body,' +
					'.k_gme .card, .k_gme .k_stat, .k_gme .k_tf, .kfc-custom-panel,' +
					'.kfc-kfol-dlg, .kfc-kfol-dlg-b, .kfc-kfol-dlg-f, .kfc-kfol-toast, .kfc-kfol-mqbar,' +
					'.kf_auth_box, .katt_box, .kf_flink, .kf_flink_b,' +
					'.menu, #pw_box, .menu td, .menu li, .menu ul, .menu a,' +
					'.t, .t1, .t2, .t3, .b_div, table.thread2, table.log1, table.reg1, .f_one, .f_two, tr.f_one td, tr.f_two td, td.y-style {' +
						'background-color: #20232A !important;' +
						'border-color: #343A46 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'.menu a:hover, #pw_box a:hover { background-color: #2E3444 !important; color: #FFB366 !important; }' +
					/* 操作提示页 / 发帖完毕提示弹窗（showmsg.php & refreshto） */
					'.k_msgbox_tit { background-color: #262A34 !important; border-bottom-color: #343A46 !important; color: #7BB8FF !important; }' +
					'.k_msgbox_txt { background-color: #191C22 !important; border-color: #3A4150 !important; color: #FFD08A !important; }' +
					'.k_msgbtn { background-color: #282D38 !important; border-color: #3E4554 !important; color: #7BB8FF !important; }' +
					'.k_msgbtn:hover { background-color: #343B49 !important; border-color: #4D5668 !important; color: #FFB366 !important; }' +
					'.k_msgbtn_back { background-color: #2E5D75 !important; border-color: #3E7794 !important; color: #FFFFFF !important; }' +
					'.k_msgbtn_back:hover { background-color: #38718E !important; border-color: #4A8BAC !important; color: #FFFFFF !important; }' +
					/* 帖子内 Quote / 关键词 fieldset / 引用框（高辨识度配色） */
					'fieldset, html body .k_rdfloor fieldset, .kfc-kfol-dlg-b fieldset {' +
						'background-color: #191C22 !important;' +
						'border: 1px solid #3D4556 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'fieldset legend, html body .k_rdfloor fieldset legend, .kfc-kfol-dlg-b legend {' +
						'color: #7BB8FF !important;' +
						'background-color: transparent !important;' +
					'}' +
					'html body .k_rdfloor .k_gjcfs, html body .k_rdfloor fieldset.read_fds {' +
						'background-color: #1A1D24 !important;' +
						'border: 1px solid #384050 !important;' +
						'color: ' + darkMuted + ' !important;' +
					'}' +
					'html body .k_rdfloor .k_gjcfs a, html body .k_rdfloor fieldset a, html body .k_rdfloor .k_floorfoot a {' +
						'color: #7BB8FF !important;' +
					'}' +
					'html body .k_rdfloor .k_gjcfs a:hover, html body .k_rdfloor fieldset a:hover, html body .k_rdfloor .k_floorfoot a:hover {' +
						'color: #FFB366 !important;' +
					'}' +
					'blockquote, .blockquote, html body .k_rdfloor blockquote {' +
						'background-color: #191C22 !important;' +
						'border-color: #3D4556 !important;' +
						'border-left: 3px solid #6B78C4 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					/* 帖子页楼层发帖人、统计数、菜单与助手小标签 */
					'html body .k_rdfloor .k_uidlink { color: var(--kfc-floor-color, #7BB8FF) !important; text-shadow: none !important; }' +
					'html body .k_rdfloor .k_uidval { color: var(--kfc-floor-color, ' + darkTxt + ') !important; text-shadow: none !important; }' +
					'html body .k_rdfloor .readidmsbottom { box-shadow: 0 1px 0 0 #343A46 !important; }' +
					'html body .k_rdhead .k_rdnum { color: ' + darkTxt + ' !important; }' +
					'html body .k_rdhead_admin { color: #FF7878 !important; border-top-color: #343A46 !important; }' +
					'html body .k_rdfloor .k_floorhead .readcza.k_menuon, html body .k_floormenu .readcza:hover { background-color: #343B49 !important; color: #FFB366 !important; }' +
					'.kfc-kfol-copycode { color: #7BB8FF !important; }' +
					'.kfc-kfol-copycode:hover { color: #FFB366 !important; }' +
					'.kfc-kfol-memo { background-color: #282D38 !important; border-color: #3E4554 !important; color: ' + darkMuted + ' !important; }' +
					'.kfc-custom-chk { color: ' + darkTxt + ' !important; }' +
					/* 友链与页脚 */
					'.kf_flink_t { background-color: #262A33 !important; border-color: #343A46 !important; color: #7BB8FF !important; }' +
					'html body .kf_flink_b a, html body .kf_flink_b a.is-in { background-color: #282D37 !important; border-color: #3E4554 !important; color: #7BB8FF !important; }' +
					'html body .kf_flink_b a:hover, html body .kf_flink_b a.is-in:hover { background-color: #343B49 !important; color: #FFB366 !important; }' +
					'.kf_foot, .kf_foot_tip, .kf_foot_bar, .kf_foot_lab, .kf_foot_sub, .kf_foot_meta { color: ' + darkMuted + ' !important; border-color: #2D323E !important; }' +
					'.kf_foot_mail { color: #7BB8FF !important; }' +
					'.kfc-kfol-dlg-b div[style*="color:#777"], .kfc-kfol-dlg-b span[style*="color:#888"], #kfc-kfol-import-msg { color: ' + darkMuted + ' !important; }' +
					/* 内页次级表头 / 标签页 / 表格 / 行悬停（最新共享、短消息、评分、关键词、收藏夹、资料修改、进度分、迎新档案） */
					'tr.h, td.h, .h, .kshs_head, .kshs_table th, .k_pf_head, .k_pf_tbl th, .k_pf_pg td,' +
					'.k_gjc_head, .k_gjc_tbl th, .k_fav_head, .k_fav_tbl th, .k_pm_head, .k_pm_foot,' +
					'.k_lv2_head, .k_gme .k_notice, .k_gme .card_h {' +
						'background-color: #262A33 !important;' +
						'border-color: #343A46 !important;' +
						'color: #7BB8FF !important;' +
					'}' +
					'.k_gme .k_notice b { color: #9CCBFF !important; }' +
					'.kshs_wrap, .kshs_table td, .k_msg_tbl td, .k_msg_read_tit, .k_msg_frow > span,' +
					'.k_pf_tbl td, .k_gjc_kw, .k_gjc_tbl td, .k_fav_tbl td, .k_rankrow .k_rname, .k_g26_li:first-child {' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'.kshs_head p, .k_msg_status, .k_msg_read_meta, .k_gjc_sub, .k_fav_sub, .k_pm_sub,' +
					'.k_lv2_tip, .k_lv2_subtit, .k_gme .k_selfsub, .k_g26_li {' +
						'color: ' + darkMuted + ' !important;' +
					'}' +
					'.kshs_table td, .k_msg_tabs, .k_msg_tbl td, .k_pf_tbl td, .k_gjc_tbl td,' +
					'.k_fav_tbl td, .k_pm_sec, .k_lv2_tbl td, .k_rankrow, .k_gme .k_rankrow {' +
						'border-color: #2F3542 !important;' +
					'}' +
					'.kshs_row:hover td, .kshs_item:hover, .k_msg_tbl tbody tr:hover td,' +
					'.k_pf_tbl tr:hover td, .k_gjc_tbl tr.k_gjc_r:hover td, .k_fav_tbl tr.k_fav_r:hover td {' +
						'background-color: #262A34 !important;' +
					'}' +
					'html .kshs_main, .k_msg_tab, .k_msg_mini, .k_pf_tab, .k_pf_tag, .k_gjc_tag,' +
					'.k_fav_catea, .k_fav_btn, .k_pm_upbtn, .k_lv2_tag, .k_g26_tag {' +
						'background-color: #282D38 !important;' +
						'border-color: #3E4554 !important;' +
						'color: #7BB8FF !important;' +
					'}' +
					'.kshs_sub a, .kshs_table td a, .k_pf_st_wait { color: #7BB8FF !important; }' +
					'html body .k_pf_st_done, html body .k_pf_act { color: #6EDB7C !important; }' +
					'html body .kshs_item.kshs_cur { background-color: #333C5E !important; border-color: #4D5B8A !important; }' +
					'html body .kshs_item.kshs_cur .kshs_main { background-color: #262E48 !important; border-color: #5C6EA6 !important; color: #A6CCFF !important; }' +
					'html body .kshs_tag, html body .kshs_tag.kshs_new { background-color: #1E2E22 !important; border-color: #3D6B44 !important; color: #6EDB7C !important; }' +
					'.kshs_table td span[style*="000099" i], .kshs_table td span[style*="0000cc" i], .kshs_table td span[style*="0000ff" i] { color: #7BB8FF !important; }' +
					'.kshs_table td span[style*="990099" i], .kshs_table td span[style*="660099" i], .kshs_table td span[style*="800080" i] { color: #D896FF !important; }' +
					'.kshs_table td span[style*="006600" i], .kshs_table td span[style*="009900" i], .kshs_table td span[style*="008000" i] { color: #6EDB7C !important; }' +
					'.kshs_table td span[style*="990000" i], .kshs_table td span[style*="cc0000" i], .kshs_table td span[style*="ff0000" i] { color: #FF8888 !important; }' +
					'.kshs_table td span[style*="996600" i], .kshs_table td span[style*="cc6600" i] { color: #FFB86C !important; }' +
					'.k_msg_tab_on, .k_pf_tab_on { background-color: #3B4268 !important; border-color: #4C5682 !important; color: #FFFFFF !important; }' +
					'.k_msg_tab_danger, .k_pm_warn, .k_prf_ban, .k_gjc_tag.t { background-color: #2E1F23 !important; border-color: #5C323B !important; color: #FF7B7B !important; }' +
					'.k_msg_full, .k_msg_new, .k_pf_hint, .k_pf_act_red, .k_pf_st_new, .k_pf_st_obj, .k_fav_catedel, .k_pm_hintr, .k_lv2_warn, .k_lv2_cost { color: #FF7878 !important; }' +
					'.k_pf_tab_adm { background-color: #2C241B !important; border-color: #6B4A2B !important; color: #FFB366 !important; }' +
					'.k_lv2_none { background-color: #1C291F !important; border-color: #3D6B44 !important; color: #8CE884 !important; }' +
					'.k_rankrow.k_rank_me, .k_gme .k_rank_me, html body .k_gme .k_tf.on { background-color: #2E202B !important; border-color: #8A456A !important; }' +
					'.k_gme .k_rank_me .k_rname, html body .k_gme .k_tf.on .nm { color: #FF82BF !important; }' +
					/* 迎新对战档案（game2026_me.php）天赋卡、说明正文、按钮与提示 */
					'html body .k_gme .k_tf { background-color: #20232A !important; border-color: #3A4150 !important; }' +
					'html body .k_gme .k_tf:hover { background-color: #282D38 !important; border-color: #525D73 !important; filter: none !important; }' +
					'html body .k_gme .k_tf .nm { color: ' + darkTxt + ' !important; }' +
					'html body .k_gme .k_tf .ct { color: ' + darkMuted + ' !important; }' +
					'html body .k_gme .k_tf.on .ct { color: ' + darkTxt + ' !important; }' +
					'html body .k_gme .k_help, html body .k_gme .k_help p, html body .k_gme .k_pt, html body .k_gme .k_rname { color: ' + darkTxt + ' !important; }' +
					'html body .k_gme .k_rk, html body .k_gme .k_stat .t, html body .k_gme .card_h .sub { color: ' + darkMuted + ' !important; }' +
					'html body .k_gme .k_stat .v, html body .k_gme .k_pt b, html body .k_gme .k_help_t, html body .k_gme .k_rsl { color: #7BB8FF !important; }' +
					'html body .k_gme .k_save { background: #2E6B47 !important; border-color: #3D885B !important; color: #FFFFFF !important; }' +
					'html body .k_gme .k_save:hover { background: #388257 !important; border-color: #4A9E6C !important; color: #FFFFFF !important; }' +
					'html body .k_gme .k_msg { color: #6EDB7C !important; }' +
					'html body .k_gme .k_msg.k_err { color: #FF7B7B !important; }' +
					'.k_msg_bar, .k_g26_hp { background-color: #2B303B !important; border-color: #3E4554 !important; }' +
					'.k_g26_hp b { color: #FFFFFF !important; text-shadow: 0 1px 2px rgba(0,0,0,0.8) !important; }' +
					'html body .k_g26:hover, html body .ind_prog + .k_g26:hover { border-color: #464F62 !important; }' +
					'html body .k_g26 .k_g26_head:hover { background-color: #282D38 !important; }' +
					'html body .k_g26 .k_g26_waitban, html body .k_g26_res { background-color: rgba(28, 31, 38, 0.94) !important; border-color: #4A5468 !important; color: ' + darkTxt + ' !important; }' +
					'html body .k_g26_win { background-color: rgba(26, 56, 36, 0.94) !important; border-color: #4E9A62 !important; color: #8CE884 !important; }' +
					'html body .k_g26_lose { background-color: rgba(68, 28, 32, 0.94) !important; border-color: #A84448 !important; color: #FF8888 !important; }' +
					'html body .k_g26_restb { background-color: rgba(28, 38, 58, 0.94) !important; border-color: #4D6A9C !important; color: #7BB8FF !important; }' +
					'.k_msg_submit, .k_pm_btn, .k_lv2_btn { background-color: #2E6B47 !important; border-color: #3D885B !important; color: #FFFFFF !important; }' +
					'html body .k_msg_submit:hover, html body .k_pm_btn:hover, html body .k_lv2_btn:hover { background-color: #388257 !important; border-color: #4A9E6C !important; color: #FFFFFF !important; }' +
					'.k_fav_btnp, html body .indloginm, html body .kfc-mini-btn.kfc-primary { background-color: #2E5D75 !important; border-color: #3E7794 !important; color: #FFFFFF !important; }' +
					'html body .k_fav_btnp:hover, html body .indloginm:hover, html body .kfc-mini-btn.kfc-primary:hover { background-color: #38718E !important; border-color: #4A8BAC !important; color: #FFFFFF !important; }' +
					'html body .topmenuo1 > li.topmenuo3:first-child > a, html body .topmenuo3 a,' +
					'html body .topmenuo1 > li > a, html body .topmenuo2 > li > a, html body .topmenuo7 a, .rightboxa a, .thread1 td a,' +
					'html body .kf_idx .indexlbtit2 a, html body .indexlbtit2 a, html body .k_rdforum, html body .k_rdforum a,' +
					'.k_rdhead a, .k_content a, .k_prf_btn, .k_msg_tab, .k_pf_tab, .pages a, .katt_row .abtn {' +
						'color: #7BB8FF !important;' +
					'}' +
					'html body .topmenuo6 a { color: #FF8888 !important; background-color: transparent !important; }' +
					'html body .topmenuo2, html body .topmenuo7 { box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55) !important; }' +
					'html body .topmenuo2 > li { border-bottom-color: #343A46 !important; }' +
					'html body .rightboxa, html body .kfc-theme-box { border-color: #343A46 !important; }' +
					'html body .topmenuo1 > li:hover > ul, html body .topmenuo2 > li:hover > ul { background-color: #20232A !important; }' +
					'html body .topmenuo1 > li.topmenuo3:first-child > a:hover, html body .topmenuo1 li a:hover, html body .topmenuo3 a:hover,' +
					'html body .topmenuo2 > li > a:hover, html body .topmenuo6 a:hover, html body .topmenuo7 a:hover,' +
					'html body a.k_msg_tab:hover, html body .k_msg_mini:hover, html body .k_pf_tab:hover, html body .k_fav_catea:hover,' +
					'html body ul.pages li a:hover, .k_prf_btn:hover, .pages a:hover {' +
						'background-color: #2A2F3A !important;' +
						'border-color: #4D5668 !important;' +
						'color: #FFB366 !important;' +
					'}' +
					'html body .topmenuo7 a:hover { border-color: #FFB366 !important; }' +
					'html body .indexlbtit2 a { border-color: #343A46 !important; }' +
					'html body .indexlbtit2 a:hover { background-color: #262A34 !important; border-color: #FFB366 !important; color: #FFB366 !important; }' +
					'html body .k_rdforum a:hover, html body .thread1 .threadtit1 a:hover { color: #FFB366 !important; }' +
					'html body .rightbox1, html body .rightbox1:visited { color: #FF82BF !important; border-color: #8A456A !important; }' +
					'html body .rightbox1:hover { border-color: #FF7878 !important; background-color: #2A2029 !important; }' +
					'html body .katt_name { color: #FF8888 !important; }' +
					'.kf_idx .indexlbtc a:not(.kfc-kfol-end), .indexlbtc a:not(.kfc-kfol-end) {' +
						'background-color: #1D2027 !important;' +
						'box-shadow: inset 1px 1px 2px 1px #3B2E3A !important;' +
						'color: #FF82BF !important;' +
					'}' +
					'.kf_idx .indexlbtc a:not(.kfc-kfol-end):hover, .indexlbtc a:not(.kfc-kfol-end):hover {' +
						'background-color: #262A34 !important;' +
						'color: #FFB366 !important;' +
					'}' +
					'html .kf_idx .indexlbtc a.kfc-kfol-end, html .indexlbtc a.kfc-kfol-end {' +
						'background-color: #262A33 !important;' +
						'border-color: #3E4554 !important;' +
						'color: ' + darkMuted + ' !important;' +
					'}' +
					'html body .kf_idx .indexlbtc a.kfc-kfol-end:hover, html body .indexlbtc a.kfc-kfol-end:hover {' +
						'background-color: #323846 !important;' +
						'border-color: #FFB366 !important;' +
						'color: #FFB366 !important;' +
					'}' +
					'html body .kf_idx .indexlbtc.kfc-kfol-follow a:not(.kfc-kfol-end),' +
					'html body .indexlbtc.kfc-kfol-follow a:not(.kfc-kfol-end) {' +
						'background-color: #2C241B !important;' +
						'box-shadow: inset 3px 0 0 0 #ff8f45, inset 1px 1px 2px 1px #5A422B !important;' +
						'color: #FFB366 !important;' +
					'}' +
					'html body .thread1 tr.kfc-kfol-follow td { background-color: #2C241B !important; }' +
					'html body .thread1 tr.kfc-kfol-follow .kfc-thr-author a, html body .thread1 tr.kfc-kfol-follow td a.bl { color: #FFB366 !important; font-weight: bold !important; }' +
					'html body .kfc-kfol-follow-tag { background-color: rgba(255, 143, 69, 0.22) !important; border-color: rgba(255, 143, 69, 0.55) !important; color: #FFB366 !important; }' +
					'.k_thbody { border-color: #343A46 !important; }' +
					'.k_thchild { background-color: #20232A !important; border-color: #343A46 !important; }' +
					'.k_thchild td { border-color: #343A46 !important; }' +
					'.k_thchild tr:hover td { background-color: #262A34 !important; }' +
					'.k_thchild .b_tit4 a { color: #7BB8FF !important; }' +
					'.k_thchild .b_tit4 a:hover { color: #FFB366 !important; background-color: #2A2F3A !important; }' +
					'html body ul.b_tit2 a { background-color: #282C36 !important; border-color: #3E4554 !important; color: #7BB8FF !important; }' +
					'html body ul.b_tit2 a:hover { background-color: #343B49 !important; border-color: #4D5668 !important; color: #FFB366 !important; }' +
					'.k_thhead { background-color: transparent !important; border-color: transparent !important; }' +
					'.k_thhead .b_tit5, .k_thfoot_guide .b_tit5 { border-color: #343A46 !important; color: #7BB8FF !important; }' +
					'.k_thhead_desc font[color="blue"] { color: #7BB8FF !important; }' +
					'.k_thhead_desc font[color="red"] { color: #FF7878 !important; }' +
					'.thread1 tr:hover td { background-color: #262A34 !important; }' +
					'.thread1 td.kfc-thr-open a.kfc-thr-open-a { color: #7BB8FF !important; }' +
					'.thread1 td.kfc-thr-open a.kfc-thr-open-a.is-lock { color: ' + darkMuted + ' !important; }' +
					'.thread1 td.kfc-thr-open a.kfc-thr-open-a.is-top { color: #FF6B6B !important; }' +
					'.thread1 td.kfc-thr-stat .b_tit6 a { border-color: #343A46 !important; }' +
					'.thread1 .kfc-thr-rep { color: #7BB8FF !important; }' +
					'.thread1 .kfc-thr-views { color: #767E90 !important; }' +
					'.thread1 .kfc-thr-time { color: ' + darkMuted + ' !important; }' +
					'.thread1 .kfc-thr-time.kfc-kfol-today, .kfc-kfol-today { color: #FF4DA6 !important; font-weight: bold !important; }' +
					'html body .k_rdfloor.kfc-kfol-follow { background-color: #26211B !important; }' +
					'html body .k_rdfloor.kfc-kfol-follow .k_floorhead { background-color: #32281E !important; border-bottom-color: #5E452C !important; }' +
					'.ind_op_tx b, .k_rdhead_tit, .k_prf_name, .k_prf_item b, html body .k_rdfloor .k_content,' +
					'html body .k_rdfloor .k_floorhead, html body .k_rdfloor .k_floorhead > span:first-child,' +
					'html body .k_rdfloor .k_floorhead .kfc-kfol-floorlink, html body .k_rdhead_meta b, html body .k_rdhead_meta strong,' +
					'html body .k_rdhead_meta span, html body .k_g26_tit, html body .kfc-kfol-goto, .kfc-theme-title .k_f18,' +
					'.ped_section, .ped_label {' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'.ind_op_tx i, .ind_prog_head, .k_fch, html body .k_rdhead_meta, .k_prf_meta, .k_prf_item span,' +
					'html body .k_rdfloor .k_floorhead span[style*="999"], html body .k_rdfloor .k_floorfoot,' +
					'.kfc-custom-row label, .kfc-custom-val, .kfc-color-hex, .kfc-custom-tip, .kfc-kfol-opt, .kfc-kfol-inp-row label,' +
					'.ped_section small, .ped_field .ped_hint, .ped_statusbar {' +
						'color: ' + darkMuted + ' !important;' +
					'}' +
					'html body .k_rdfloor .k_floorhead, .k_msg_tbl th, .kfc-kfol-dlg-h,' +
					'html body .k_rdfloor .k_floorhead .readcza, html body .k_rdfloor .readcza,' +
					'html body .k_rdfloor .kfc-kfol-mq-chk, html body .pages a, html body .k_rdfavor,' +
					'html body .k_rdhead_btns a, html body .k_rdreply, html body #read_tui, html body .k_g26_round,' +
					'html body .kfc-g26-link, html body .kfc-g26-btn, .kfc-mini-btn, .kfc-kfol-goto button,' +
					'.ped-draftbtn, input[type="submit"]:not(.ped_submit), input[type="button"],' +
					'button:not(.kfc-preset-btn):not(.kfc-preset-del):not(.kfc-preset-add):not(.k_prf_btn) {' +
						'background-color: #282D37 !important;' +
						'border-color: #3E4554 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'html body .k_rdfloor .k_floorhead .readcza:hover, html body .k_rdfloor .readcza:hover,' +
					'html body .pages a:hover, html body .k_rdfavor:hover, html body .k_rdreply:hover,' +
					'html body .kfc-g26-link:hover, html body .kfc-g26-btn:hover, .kfc-mini-btn:hover,' +
					'input[type="submit"]:not(.ped_submit):hover, input[type="button"]:hover,' +
					'button:not(.kfc-preset-btn):not(.kfc-preset-del):not(.kfc-preset-add):not(.k_prf_btn):hover {' +
						'background-color: #343B49 !important;' +
						'color: #FFFFFF !important;' +
					'}' +
					'.ped_wrapper { background-color: #1C1F26 !important; border-color: #343A46 !important; box-shadow: none !important; }' +
					'.ped_toolbar, .ped_statusbar, .ped_facebox, .ped_facebox .face, #smiliebox, #menu_face, .ped-palette,' +
					'.sceditor-toolbar, .sceditor-group, .katt_tip, .katt_lab, .katt_row, .katt_row .abtn {' +
						'background-color: #232730 !important;' +
						'border-color: #343A46 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'.ped_section { border-bottom-color: #343A46 !important; }' +
					'.ped_sep { background-color: #3A4150 !important; }' +
					'.ped-btn { color: ' + darkTxt + ' !important; }' +
					'.ped-btn:hover { background-color: #2F3644 !important; border-color: #465066 !important; }' +
					'.ped-btn img { filter: invert(0.86) hue-rotate(180deg) !important; }' +
					'.ped_notice, .ped-draftbar { background-color: #2A2419 !important; border-color: #5E4A25 !important; color: #E8C57B !important; }' +
					'html body .ind_smcard { background-color: #34416E !important; }' +
					'html body .ind_smcard:hover { background-color: #3D4C7F !important; }' +
					'html body .ind_ops { background-color: #2E3440 !important; border: none !important; }' +
					'html body .ind_op { background-color: #20232A !important; border-color: #343A46 !important; color: ' + darkTxt + ' !important; }' +
					'html body .ind_op + .ind_op { border-top-color: #343A46 !important; }' +
					'html body .ind_op:hover { background-color: #2A2F3A !important; border-color: #4D5668 !important; color: #FFFFFF !important; }' +
					'html body .ind_op:hover .ind_op_tx b { color: #FFFFFF !important; }' +
					'html body .ind_op:hover .ind_op_tx i { color: ' + darkTxt + ' !important; }' +
					'html body .ind_op[href*="kf_growup"] .ind_op_tx b, html body .ind_op[href*="kf_growup"] .ind_op_tx i { color: #7BB8FF !important; }' +
					'html body .ind_op[href*="kf_growup"]:hover .ind_op_tx b, html body .ind_op[href*="kf_growup"]:hover .ind_op_tx i { color: #FFB366 !important; }' +
					'html body .ind_prog { background-color: #2F5A32 !important; border: none !important; }' +
					'html body .ind_prog_link { background-color: #1C291F !important; border: none !important; color: #8CE884 !important; }' +
					'html body .ind_prog_link b { color: #8CE884 !important; }' +
					'html body .ind_prog_link:hover { background-color: #25382A !important; color: #A6F4A0 !important; }' +
					'html body .ind_prog_link:hover b { color: #A6F4A0 !important; }' +
					'html body .ind_prog_warn { background-color: #2E1F23 !important; border-top-color: #5C323B !important; color: #FF7B7B !important; }' +
					'html body .ind_prog_warn a { color: #FF9494 !important; }' +
					'html body .ind_reward { background-color: #1C291F !important; color: #A6E3A1 !important; }' +
					'html body .ind_reward_item, html body .ind_reward_item i, html body .ind_reward_none { background-color: transparent !important; color: #A6E3A1 !important; }' +
					'html body .kfc-prf-tag-blocked { background-color: #2E1F23 !important; border-color: #5C323B !important; color: #FF7B7B !important; }' +
					'html body .kfc-prf-tag-followed { background-color: #1C2E21 !important; border-color: #3D6B44 !important; color: #8CE884 !important; }' +
					'html body .k_prf.kfc-classic-prf { background-color: transparent !important; }' +
					'html body .kfc-classic-prf .kfc-prf-title, html body .kfc-classic-prf .kfc-prf-cols { border-bottom-color: #3E4766 !important; }' +
					'html body .kfc-classic-prf .kfc-prf-title, html body .kfc-classic-prf .kfc-prf-title .k_prf_name { color: #7BB8FF !important; }' +
					'html body .kfc-classic-prf .k_prf_btn, html body .kfc-classic-prf button.k_prf_btn { color: #7BB8FF !important; background-color: transparent !important; border: none !important; }' +
					'html body .kfc-classic-prf .k_prf_btn:hover, html body .kfc-classic-prf button.k_prf_btn:hover { background-color: transparent !important; color: #FFB366 !important; }' +
					'html body .kfc-classic-prf .k_prf_btn.kfc-prf-blocked, html body .kfc-classic-prf button.k_prf_btn.kfc-prf-blocked { color: #FF7B7B !important; }' +
					'html body .kfc-classic-prf .k_prf_btn.kfc-prf-followed, html body .kfc-classic-prf button.k_prf_btn.kfc-prf-followed { color: #8CE884 !important; }' +
					'html body .kfc-classic-prf .kfc-prf-col2, html body .kfc-classic-prf .kfc-prf-row-k, html body .kfc-classic-prf .kfc-prf-row-v, html body .kfc-classic-prf .kfc-prf-col3, html body .kfc-classic-prf .kfc-prf-sign-lbl, html body .kfc-classic-prf .k_prf_sign { color: ' + darkTxt + ' !important; }' +
					'html body .kfc-classic-prf .kfc-prf-row-v.kfc-prf-red { color: #FF7B7B !important; }' +
					'html body #read_tui { color: #FF8888 !important; }' +
					'html body .k_rdfloor .k_content font[color="black"], html body .k_rdfloor .k_content [style*="color:#000"], html body .k_rdfloor .k_content [style*="color: #000"],' +
					'html body .k_rdfloor .k_content [style*="color:#111"], html body .k_rdfloor .k_content [style*="color:#222"], html body .k_rdfloor .k_content [style*="color:#333"],' +
					'html body .k_rdfloor .k_content [style*="rgb(0, 0, 0)"], html body .k_rdfloor .k_content [style*="rgb(0,0,0)"] { color: ' + darkTxt + ' !important; }' +
					'.k_inpu, .k_butt, .ped_input, .ped-palette-input, .ped_sizebox select,' +
					'.k_msg_input, .k_pf_in, .k_pf_sel, .k_fav_sel, .k_pm_input, .k_pm_sel, .k_lv2_inp,' +
					'input:not([type]), input[type="text"], input[type="search"], input[type="url"], input[type="email"],' +
					'input[type="password"], input[type="number"], input[type="color"], textarea, .ped_wrapper textarea#textarea, select,' +
					'form[name="FORM"] [contenteditable="true"], [contenteditable="true"], .sceditor-container, .wysiwyg-editor, .kfe-editor {' +
						'background-color: #1B1E25 !important;' +
						'border-color: #3E4554 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'html body .k_butt:hover, html body .k_butt:focus, html body .k_butt:active { background-color: #343B49 !important; border-color: #4D5668 !important; color: #FFFFFF !important; }' +
					'html body .k_butt_green { background-color: #1E3324 !important; border-color: #3D7A48 !important; color: #8CE884 !important; }' +
					'html body .k_butt_green:hover { background-color: #274430 !important; border-color: #4E9A5C !important; color: #A6F4A0 !important; }' +
					'.sceditor-button { background-color: #282D37 !important; border-color: #3E4554 !important; }' +
					'.kfc-preset-add { background-color: #262A33 !important; border-color: #4A5468 !important; color: #8AB4F8 !important; }' +
					'html body .kfc-preset-add:hover { background-color: #303746 !important; border-color: #7BB8FF !important; color: #A6CCFF !important; }' +
					'.kf_fw_ig1, .kf_fw_ig4, .kf_fw_ig1 td, .kf_fw_ig4 td, .kf_fw_ig_title2, #boxtext { background-color: #20232A !important; border-color: #343A46 !important; color: ' + darkTxt + ' !important; }' +
					'.kf_fw_ig_title1 { background-color: #2B3350 !important; color: #E2E8F8 !important; }' +
					'.kf_fw_ig_title2 a, .kf_fw_ig1 a:not(.kfc-box-all), .kf_fw_ig4 a { color: #7BB8FF !important; }' +
					'.kf_fw_ig_title2 a[style*="ff0000"], .kf_fw_ig_title2 a[style*="FF0000"] { color: #FF7B7B !important; }' +
					'.kf_fw_ig1 span[style*="0000CC"], .kf_fw_ig1 span[style*="0000cc"], .kf_fw_ig1 span[style*="0000FF"], .kf_fw_ig1 span[style*="0000ff"], .kf_fw_ig4 span[style*="0000FF"], .kf_fw_ig4 span[style*="0000ff"] { color: #7BB8FF !important; }' +
					'.kfc-mybp-bar, .kfc-mybp-sum { background-color: #242834 !important; border-color: #3A4150 !important; color: ' + darkTxt + ' !important; }' +
					'.kfc-mybp-bar label, .kfc-mybp-status { color: ' + darkMuted + ' !important; }' +
					'.kfc-mybp-log { background-color: #1A1D24 !important; border-color: #343A46 !important; color: ' + darkTxt + ' !important; }' +
					'.kfc-mybp-log-line { border-bottom-color: #2C313E !important; }' +
					'.kfc-box-act { color: #7BB8FF !important; }' +
					'.kfc-box-act.kfc-box-all { color: #FFB366 !important; }' +
					'a.ind01, .kf_fw_boxa a { background-color: #282D38 !important; border-color: #465068 !important; color: #7BB8FF !important; }' +
					'.kf_fw_ig1 td[style*="F3F3F3" i], #pk_text_div { background-color: #1A1D24 !important; }' +
					'.pk_log_g { background-color: #3E2747 !important; color: #F2C8FF !important; }' +
					'.pk_log_i { background-color: #452F22 !important; color: #FFD2B3 !important; }' +
					'.pk_log_u { background-color: #47242A !important; color: #FFC0C6 !important; }' +
					'.pk_log_v { background-color: #1E5B3A !important; color: #FFFFFF !important; }' +
					'.pk_log_f { background-color: #7A2922 !important; color: #FFFFFF !important; }' +
					darkRefreshCss +
					darkImgCss
				);
			}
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
			// 自定义背景图时，主体区域 #alldiv 与帖内区域（楼层/回帖区）支持 40%–100% 独立不透明度调节
			var pAlpha = Math.max(40, Math.min(100, Number(theme.panelOpacity != null ? theme.panelOpacity : 96))) / 100;
			var postAlpha = Math.max(40, Math.min(100, Number(theme.postOpacity != null ? theme.postOpacity : 96))) / 100;
			var mainBg = 'rgba(255, 251, 244, ' + pAlpha.toFixed(2) + ')';
			var readAllDivAlpha = Math.max(0.35, postAlpha - 0.05);
			var readMainBg = 'rgba(255, 251, 244, ' + readAllDivAlpha.toFixed(2) + ')';
			var postWhiteBg = 'rgba(255, 255, 255, ' + postAlpha.toFixed(2) + ')';
			var postCreamBg = 'rgba(255, 251, 244, ' + postAlpha.toFixed(2) + ')';
			var postFollowBg = 'rgba(255, 250, 243, ' + postAlpha.toFixed(2) + ')';
			var postInputBg = 'rgba(255, 255, 255, ' + Math.min(1, postAlpha + 0.12).toFixed(2) + ')';
			var cardWhiteBg = 'rgba(255, 255, 255, ' + pAlpha.toFixed(2) + ')';
			if (isMobilePage) {
				css.push(
					'html #alldiv {' +
						'background-color: ' + mainBg + ' !important;' +
						'min-height: 100vh !important;' +
						'padding: 0 4px 2.5em !important;' +
						'box-sizing: border-box !important;' +
						'box-shadow: 0 0 10px rgba(0, 0, 0, 0.14) !important;' +
					'}' +
					'html #alldiv:has(.k_read_floor) { background-color: ' + readMainBg + ' !important; }' +
					'.k_midx, .k_tl_list, .k_sres, .k_prof, .k_msg_list, .k_pf { background-color: ' + cardWhiteBg + ' !important; }' +
					'html body .k_read_floor { background-color: ' + postWhiteBg + ' !important; }' +
					'html body .k_read_floor.kfc-kfol-follow { background-color: ' + postFollowBg + ' !important; }' +
					'html body .k_read_head, html body .k_fp, html body .k_post { background-color: ' + postCreamBg + ' !important; }' +
					'html body .k_fp textarea[name="atc_content"], html body .k_post textarea[name="atc_content"] { background-color: ' + postInputBg + ' !important; }'
				);
			} else {
				css.push(
					'html #alldiv {' +
						'background-color: ' + mainBg + ' !important;' +
						'min-height: 100vh !important;' +
						'padding: 0 6px 12px !important;' +
						'box-sizing: content-box !important;' +
						'box-shadow: 0 0 12px rgba(0, 0, 0, 0.14) !important;' +
					'}' +
					'html #alldiv:has(.k_rdfloor) { background-color: ' + readMainBg + ' !important; }' +
					'html body .k_rdfloor { background-color: ' + postWhiteBg + ' !important; }' +
					'html body .k_rdfloor.kfc-kfol-follow { background-color: ' + postFollowBg + ' !important; }' +
					'html body .k_rdfloor .k_floormain { background-color: transparent !important; }' +
					'html body .k_rdhead { background-color: ' + postCreamBg + ' !important; }' +
					'html body form[name="FORM"] textarea[name="atc_content"], html body form[name="FORM"] input.input { background-color: ' + postInputBg + ' !important; }'
				);
			}
		}

		if (homeFc) {
			if (isMobilePage) {
				css.push(
					'html body .k_midx:not(.kfc-kfol-follow) .k_midx_t,' +
					'html body .index1 .indexlbtit a,' +
					'html body .index1 li.indexlbtit2:not(.kfc-kfol-follow) a {' +
						'color: ' + homeFc + ' !important;' +
					'}'
				);
			} else {
				css.push(
					'html body .kf_idx .indexlbtc:not(.kfc-kfol-follow) a:not(.kfc-kfol-end),' +
					'html body .indexlbtc:not(.kfc-kfol-follow) a:not(.kfc-kfol-end),' +
					'html body .kf_idx .indexlbtit2 a,' +
					'html body .indexlbtit2 a {' +
						'color: ' + homeFc + ' !important;' +
					'}'
				);
			}
		}

		if (followFc) {
			var frgb = hexToRgb(followFc);
			if (frgb) {
				var fSoftBg = 'rgba(' + frgb.r + ',' + frgb.g + ',' + frgb.b + ',' + (isDark ? '0.18' : '0.12') + ')';
				var fHoverBg = 'rgba(' + frgb.r + ',' + frgb.g + ',' + frgb.b + ',' + (isDark ? '0.26' : '0.20') + ')';
				var fTagBg = 'rgba(' + frgb.r + ',' + frgb.g + ',' + frgb.b + ',' + (isDark ? '0.22' : '0.14') + ')';
				var fBorder = 'rgba(' + frgb.r + ',' + frgb.g + ',' + frgb.b + ',0.52)';
				var fGlow = 'rgba(' + frgb.r + ',' + frgb.g + ',' + frgb.b + ',0.52)';
				var fPostAlpha = hasCustomImg
					? (Math.max(40, Math.min(100, Number(theme.postOpacity != null ? theme.postOpacity : 96))) / 100)
					: 1;
				var fFloorBg = isDark
					? ('rgb(' + Math.round(32 * 0.86 + frgb.r * 0.14) + ',' + Math.round(35 * 0.86 + frgb.g * 0.14) + ',' + Math.round(42 * 0.86 + frgb.b * 0.14) + ')')
					: ('rgba(' + Math.round(255 * 0.94 + frgb.r * 0.06) + ',' + Math.round(255 * 0.94 + frgb.g * 0.06) + ',' + Math.round(255 * 0.94 + frgb.b * 0.06) + ',' + fPostAlpha.toFixed(2) + ')');
				if (isMobilePage) {
					css.push(
						'html body .kfc-kfol-follow-tag {' +
							'color: ' + followFc + ' !important;' +
							'background-color: ' + fTagBg + ' !important;' +
							'border-color: ' + fBorder + ' !important;' +
						'}' +
						'html body .k_read_floor.kfc-kfol-follow {' +
							'border: 2px solid ' + followFc + ' !important;' +
							'box-shadow: 0 0 6px 2px ' + fGlow + ' !important;' +
							'background-color: ' + fFloorBg + ' !important;' +
						'}' +
						'html body .k_read_floor.kfc-kfol-follow .k_read_bar {' +
							'background-color: ' + fTagBg + ' !important;' +
							'border-bottom-color: ' + fBorder + ' !important;' +
						'}' +
						'html body .k_midx.kfc-kfol-follow, html body .k_tl_row.kfc-kfol-follow {' +
							'background-color: ' + fSoftBg + ' !important;' +
							'border-left: 3px solid ' + followFc + ' !important;' +
						'}'
					);
				} else {
					css.push(
						'html body .kfc-kfol-follow-tag {' +
							'color: ' + followFc + ' !important;' +
							'background-color: ' + fTagBg + ' !important;' +
							'border-color: ' + fBorder + ' !important;' +
						'}' +
						'html body .kf_idx .indexlbtc.kfc-kfol-follow a:not(.kfc-kfol-end),' +
						'html body .indexlbtc.kfc-kfol-follow a:not(.kfc-kfol-end) {' +
							'background-color: ' + fSoftBg + ' !important;' +
							'box-shadow: inset 3px 0 0 0 ' + followFc + ', inset 1px 1px 2px 1px ' + fBorder + ' !important;' +
							'color: ' + followFc + ' !important;' +
						'}' +
						'html body .kf_idx .indexlbtc.kfc-kfol-follow a:not(.kfc-kfol-end):hover,' +
						'html body .indexlbtc.kfc-kfol-follow a:not(.kfc-kfol-end):hover {' +
							'background-color: ' + fHoverBg + ' !important;' +
							'color: ' + followFc + ' !important;' +
						'}' +
						'html body .thread1 tr.kfc-kfol-follow td {' +
							'background-color: ' + fSoftBg + ' !important;' +
						'}' +
						'html body .thread1 tr.kfc-kfol-follow td:first-child {' +
							'box-shadow: inset 3px 0 0 0 ' + followFc + ' !important;' +
						'}' +
						'html body .thread1 tr.kfc-kfol-follow .kfc-thr-author a,' +
						'html body .thread1 tr.kfc-kfol-follow td a.bl {' +
							'color: ' + followFc + ' !important;' +
							'font-weight: bold !important;' +
						'}' +
						'html body .k_rdfloor.kfc-kfol-follow {' +
							'border: 2px solid ' + followFc + ' !important;' +
							'box-shadow: 0 0 6px 2px ' + fGlow + ' !important;' +
							'background-color: ' + fFloorBg + ' !important;' +
						'}' +
						'html body .k_rdfloor.kfc-kfol-follow .k_floormain {' +
							'box-shadow: inset 1px 1px 2px 1px ' + followFc + ' !important;' +
						'}' +
						'html body .k_rdfloor.kfc-kfol-follow .k_floorhead {' +
							'background-color: ' + fTagBg + ' !important;' +
							'border-bottom-color: ' + fBorder + ' !important;' +
						'}'
					);
				}
			}
		}

		if (hasCustomFont) {
			css.push('.k_rdfloor .k_content, .k_read_content, .tpc_content { font-size: ' + KFOL_CFG.threadFontSize + 'px !important; line-height: 1.65 !important; }');
		}

		return css.join('\n');
	}

	function syncDarkEditorIframes(theme) {
		var isDark = theme && !theme.allowExtBg && !theme.customUrl && !!theme.darkMode;
		var txtPct = Math.max(50, Math.min(100, Number(theme && theme.darkTextBrightness != null ? theme.darkTextBrightness : 88)));
		var tb = txtPct / 100;
		var darkTxt = 'rgb(' + Math.round(242 * tb) + ', ' + Math.round(246 * tb) + ', ' + Math.round(252 * tb) + ')';
		var iframes = document.querySelectorAll('form[name="FORM"] iframe, .sceditor-container iframe, .ped_wrapper iframe');
		for (var i = 0; i < iframes.length; i++) {
			try {
				var doc = iframes[i].contentDocument;
				if (!doc || !doc.head) continue;
				var st = doc.getElementById('kf-classic-dark-iframe-css');
				if (isDark) {
					var cssText = 'html, body { background: #1B1E25 !important; color: ' + darkTxt + ' !important; caret-color: ' + darkTxt + ' !important; } a { color: #7BB8FF !important; }';
					if (!st) {
						st = doc.createElement('style');
						st.id = 'kf-classic-dark-iframe-css';
						doc.head.appendChild(st);
					}
					if (st.textContent !== cssText) st.textContent = cssText;
				} else if (st && st.parentNode) {
					st.parentNode.removeChild(st);
				}
			} catch (e) {}
		}
	}

	var kfcSetRootBg = false;
	function applyTheme(theme) {
		CURRENT_THEME = Object.assign({}, DEFAULT_THEME, theme || {});
		var hasCustomBg = !CURRENT_THEME.allowExtBg && (!!CURRENT_THEME.customUrl || !!CURRENT_THEME.darkMode || (CURRENT_THEME.customColor && CURRENT_THEME.customColor.toUpperCase() !== '#FFFBF4'));
		if (document.documentElement) {
			// 默认背景或开启「允许其它插件覆盖背景」时，绝不写行内 backgroundColor，避免阻挡「保护眼睛」等护眼扩展
			if (hasCustomBg) {
				var targetBg = (!CURRENT_THEME.customUrl && CURRENT_THEME.darkMode) ? '#16181D' : (CURRENT_THEME.customColor || '#FFFBF4');
				if (document.documentElement.style.backgroundColor !== targetBg) {
					document.documentElement.style.backgroundColor = targetBg;
				}
				kfcSetRootBg = true;
			} else if (kfcSetRootBg) {
				document.documentElement.style.backgroundColor = '';
				kfcSetRootBg = false;
			}
		}
		var nextCss = buildThemeCss(CURRENT_THEME);
		var style = document.getElementById('kf-classic-theme-css');
		if (!style) {
			// 首次无自定义背景时无需额外创建空 style 节点；一旦需要或已存在则原地更新，绝不迁移节点防闪烁
			if (!nextCss) {
				syncDarkEditorIframes(CURRENT_THEME);
				return true;
			}
			var target = document.documentElement || document.head;
			if (!target) return false;
			style = document.createElement('style');
			style.id = 'kf-classic-theme-css';
			style.textContent = nextCss;
			target.appendChild(style);
			syncDarkEditorIframes(CURRENT_THEME);
			return true;
		}
		if (style.textContent !== nextCss) {
			style.textContent = nextCss;
		}
		syncDarkEditorIframes(CURRENT_THEME);
		return true;
	}

	/* =========================================================================
	 * 二、纯同步一次性注入原版样式（弃用 MV3 下可能异步延迟的 GM_addStyle，彻底消除首帧闪烁）
	 * ========================================================================= */
	var baseStyleInjected = false;
	function setPageMode(mobile) {
		var next = !!mobile;
		pageModeLocked = true;
		if (isMobilePage === next) return;
		isMobilePage = next;
		var style = document.getElementById('kf-classic-restore-css');
		if (style) {
			style.textContent = isMobilePage ? MOBILE_CLASSIC_CSS : CLASSIC_CSS;
		}
		applyTheme(CURRENT_THEME);
	}

	function detectModeFromMetaOrLink(node) {
		if (!node || node.nodeType !== 1) return;
		if (node.tagName === 'LINK') {
			var href = node.getAttribute('href') || '';
			if (href.indexOf('phone_beautify.css') !== -1 || href.indexOf('mobilestyle') !== -1) {
				setPageMode(true);
			} else if (href.indexOf('kfbeautify.css') !== -1 || href.indexOf('style211012') !== -1 || href.indexOf('21ui_003') !== -1) {
				setPageMode(false);
			}
		} else if (node.tagName === 'META' && !pageModeLocked) {
			var name = (node.getAttribute('name') || '').toLowerCase();
			if (name === 'viewport') {
				setPageMode(true);
			}
		}
	}

	function injectStyle() {
		var root = document.documentElement;
		if (!root) return false;
		if (!baseStyleInjected) {
			var existing = document.getElementById('kf-classic-restore-css');
			if (existing) {
				baseStyleInjected = true;
			} else {
				var style = document.createElement('style');
				style.id = 'kf-classic-restore-css';
				style.textContent = isMobilePage ? MOBILE_CLASSIC_CSS : CLASSIC_CSS;
				root.appendChild(style);
				baseStyleInjected = true;
			}
			// 远端自定义背景图在 document-start 立刻发出预加载，加速跨页缓存解码，减少导航闪烁
			if (!CURRENT_THEME.allowExtBg && CURRENT_THEME.customUrl && /^(\/|https?:\/\/)/i.test(CURRENT_THEME.customUrl) && !document.getElementById('kf-classic-bg-preload')) {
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
			detectModeFromMetaOrLink(node);
			var href = node.getAttribute('href') || '';
			if (href.indexOf('kfbeautify.css') !== -1 || href.indexOf('phone_beautify.css') !== -1) {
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
				var shHref = sheets[i].href || '';
				if (shHref.indexOf('phone_beautify.css') !== -1) {
					setPageMode(true);
					sheets[i].disabled = true;
				} else if (shHref.indexOf('kfbeautify.css') !== -1) {
					setPageMode(false);
					sheets[i].disabled = true;
				} else if (shHref.indexOf('mobilestyle') !== -1) {
					setPageMode(true);
				} else if (shHref.indexOf('style211012') !== -1 || shHref.indexOf('21ui_003') !== -1) {
					setPageMode(false);
				}
			}
		} catch (e) {}
		try {
			var links = document.querySelectorAll('link[rel="stylesheet"]');
			for (var j = 0; j < links.length; j++) {
				disableBeautifyLink(links[j]);
			}
		} catch (e) {}
		if (!pageModeLocked && document.querySelector('meta[name="viewport"]')) {
			setPageMode(true);
		}
	}

	function cleanBeautifyEffects(root) {
		if (!root || root.nodeType !== 1) return;

		// 1. 立即识别页面模式，禁用并移除 kfbeautify.css / phone_beautify.css（及尚未执行的 kfbeautify.js）
		if (root.tagName === 'META') {
			detectModeFromMetaOrLink(root);
			return;
		}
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
			var links = root.querySelectorAll('link[rel="stylesheet"]');
			for (var i = 0; i < links.length; i++) disableBeautifyLink(links[i]);
			if (!pageModeLocked) {
				var vpMeta = root.querySelector('meta[name="viewport"]');
				if (vpMeta) detectModeFromMetaOrLink(vpMeta);
			}

			// 2. 提取发帖人自选等级色（电脑版 .k_rdfloor 与手机版 .k_read_floor，兜底非标准颜色或旧浏览器）
			if (root.classList && root.classList.contains('k_flooruser')) {
				restoreFloorColor(root.closest('.k_rdfloor'));
			}
			var floors = root.classList && root.classList.contains('k_rdfloor')
				? [root]
				: root.querySelectorAll('.k_rdfloor');
			for (var f = 0; f < floors.length; f++) {
				restoreFloorColor(floors[f]);
			}
			if (root.classList && (root.classList.contains('k_read_user') || root.classList.contains('k_read_uname'))) {
				restoreMobileFloorColor(root.closest('.k_read_floor'));
			}
			var mFloors = root.classList && root.classList.contains('k_read_floor')
				? [root]
				: root.querySelectorAll('.k_read_floor');
			for (var mf = 0; mf < mFloors.length; mf++) {
				restoreMobileFloorColor(mFloors[mf]);
			}

			// 3. 首页神秘等级块整块可点击跳转 kf_growup.php（电脑版）
			if (!isMobilePage) {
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
			}

			// 4. 手机版顶部「快捷」菜单提前挂载（不依赖 KFOnline 开关，以便随时访问背景设置）+ 修复帖子内小图/GIF 被宽度属性拉伸过大
			if (isMobilePage) {
				if (root.id === 'top_thread' || root.id === 'topmenu' || root.querySelector('#top_thread')) {
					mountMobileFastNav();
				}
				if (location.pathname === '/read.php') {
					if (root.tagName === 'IMG' && root.closest && root.closest('.k_read_content, .tpc_content')) {
						fixMobilePostImage(root);
					} else if (root.querySelectorAll) {
						var mImgs = root.querySelectorAll('.k_read_content img, .tpc_content img');
						for (var mi = 0; mi < mImgs.length; mi++) fixMobilePostImage(mImgs[mi]);
					}
				}
			}

			// 5. 若开启内建 KFOnline，则在 HTML 流式解析期间提前挂载导航与首页末页按钮，避免 DOMContentLoaded 时布局跳动闪烁
			if (KFOL_ENABLED) {
				if (!isMobilePage) {
					if (KFOL_CFG.fastNavMenu) {
						// 等 #kf_topuser 或 .topmenuo6 出现时，说明 .topmenuo1 内 8 个原导航项已全部解析完毕，再追加到末尾
						if (root.id === 'kf_topuser' || (root.classList && root.classList.contains('topmenuo6')) || root.querySelector('#kf_topuser, .topmenuo6')) {
							var navUl = document.querySelector('.topmenuo1');
							if (navUl) mountFastNavMenu(navUl);
						}
					}
					if (location.pathname === '/' || location.pathname === '/index.php') {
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
				} else {
					if (location.pathname === '/' || location.pathname === '/index.php') {
						var mIdxRows = (root.classList && (root.classList.contains('k_midx') || root.classList.contains('indexlbtit2')))
							? [root]
							: root.querySelectorAll('.k_midx, li.indexlbtit2');
						for (var mr = 0; mr < mIdxRows.length; mr++) enhanceMobileIndexRow(mIdxRows[mr]);
					}
					if (location.pathname === '/thread.php') {
						var mTlRows = (root.classList && root.classList.contains('k_tl_row'))
							? [root]
							: root.querySelectorAll('.k_tl_row');
						for (var mt = 0; mt < mTlRows.length; mt++) enhanceMobileThreadRow(mTlRows[mt]);
					}
					if (KFOL_CFG.fastGotoFloor && location.pathname === '/read.php') {
						var mReadHead = (root.classList && root.classList.contains('k_read_head'))
							? root
							: root.querySelector('.k_read_head');
						if (mReadHead) mountMobileGotoFloorBox(mReadHead);
					}
				}
			}
		}

		if (!isMobilePage) {
			// 6. 标记顶部导航行，兼容不支持 CSS :has() 的旧版浏览器
			var topmenu = root.querySelector ? root.querySelector('.topmenuo') : null;
			if (topmenu) {
				var navRow = topmenu.closest('#alldiv > .drow');
				if (navRow) navRow.classList.add('kfc-navrow');
			}

			// 7. 捕获并改造新版首页小游戏 #k_g26
			var g26 = root.id === 'k_g26' ? root : (root.querySelector ? root.querySelector('#k_g26') : null);
			if (g26) enhanceGame2026(g26);

			// 7.5 首页右侧栏补全「物品争夺」入口（等 .ind_prog 出现时说明 .ind_ops 原生项已解析完毕，避免顺序错位或重复）
			if (root.classList && root.classList.contains('ind_prog') || (root.querySelector && root.querySelector('.ind_prog'))) {
				mountZhengduoEntry(document.querySelector('.ind_ops'));
			}

			// 8. 左侧栏 (.kf_ils) 注入自定义背景设置条
			var ils = root.classList && root.classList.contains('kf_ils')
				? root
				: (root.querySelector ? root.querySelector('.kf_ils') : null);
			if (ils) mountThemePanel(ils);

			// 9. 版块列表页 (.thread1) 流式还原旧版结构（不依赖内建助手开关）
			if (location.pathname === '/thread.php') {
				if (root.tagName === 'TR' && root.closest && root.closest('.thread1')) {
					restoreClassicThreadRow(root);
				} else if (root.tagName === 'TD' && root.parentNode && root.parentNode.tagName === 'TR' && root.closest && root.closest('.thread1')) {
					restoreClassicThreadRow(root.parentNode);
				} else if (root.querySelectorAll) {
					var cTrs = root.querySelectorAll('.thread1 tr');
					for (var ct = 0; ct < cTrs.length; ct++) restoreClassicThreadRow(cTrs[ct]);
				}
			}
		}
	}

	/* =========================================================================
	 * 三点五、原版左侧栏背景图与样式选择器（还原 .rightbox2 三列格子 + 自定义背景）
	 * ========================================================================= */
	function compressLocalImage(file, cb) {
		var reader = new FileReader();
		reader.onload = function () {
			var dataUrl = reader.result;
			if (!dataUrl) {
				cb(null, null, '图片解析失败');
				return;
			}
			var img = new Image();
			img.onload = function () {
				var thumbUrl = dataUrl;
				try {
					var tc = document.createElement('canvas');
					tc.width = 160;
					tc.height = 90;
					var tctx = tc.getContext('2d');
					var sw = img.naturalWidth || img.width;
					var sh = img.naturalHeight || img.height;
					var scale = Math.max(160 / sw, 90 / sh);
					var dw = sw * scale;
					var dh = sh * scale;
					tctx.drawImage(img, (160 - dw) / 2, (90 - dh) / 2, dw, dh);
					thumbUrl = tc.toDataURL('image/jpeg', 0.76);
				} catch (e) {}

				// 小于 1.2MB 直接使用原图保留无损画质
				if (file.size <= 1.2 * 1024 * 1024) {
					cb(dataUrl, thumbUrl, null);
					return;
				}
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
					cb(compressed, thumbUrl, null);
				} catch (e) {
					cb(dataUrl, thumbUrl, null);
				}
			};
			img.onerror = function () { cb(null, null, '图片解析失败'); };
			img.src = dataUrl;
		};
		reader.onerror = function () { cb(null, null, '读取本地文件失败'); };
		reader.readAsDataURL(file);
	}

	function isPresetUrl(url) {
		if (!url) return false;
		for (var i = 0; i < PRESET_BACKGROUNDS.length; i++) {
			if (PRESET_BACKGROUNDS[i].url && PRESET_BACKGROUNDS[i].url === url) return true;
		}
		return false;
	}

	function isPresetActive(p) {
		if (CURRENT_THEME.allowExtBg) return false;
		if (p.type === 'image') return CURRENT_THEME.customUrl === p.url;
		if (p.type === 'dark') return !CURRENT_THEME.customUrl && !!CURRENT_THEME.darkMode;
		if (p.type === 'color') {
			return !CURRENT_THEME.customUrl && !CURRENT_THEME.darkMode &&
				String(CURRENT_THEME.customColor || '#FFFBF4').toUpperCase() === p.color.toUpperCase();
		}
		return false;
	}

	function addUserCustomBg(url, thumb) {
		if (!url || isPresetUrl(url)) return;
		USER_CUSTOM_BGS = loadCustomBgs();
		USER_CUSTOM_BGS = USER_CUSTOM_BGS.filter(function (x) { return x.url !== url; });
		USER_CUSTOM_BGS.push({
			id: 'u_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
			url: url,
			thumb: thumb || url
		});
		if (USER_CUSTOM_BGS.length > 9) {
			USER_CUSTOM_BGS = USER_CUSTOM_BGS.slice(USER_CUSTOM_BGS.length - 9);
		}
		saveCustomBgs(USER_CUSTOM_BGS);
	}

	function removeUserCustomBg(id) {
		USER_CUSTOM_BGS = loadCustomBgs();
		var removed = null;
		USER_CUSTOM_BGS = USER_CUSTOM_BGS.filter(function (x) {
			if (x.id === id) {
				removed = x;
				return false;
			}
			return true;
		});
		saveCustomBgs(USER_CUSTOM_BGS);
		return removed;
	}

	function renderBgGallery(gridEl, onApplyPatch, onAddClick) {
		if (!gridEl) return;
		gridEl.innerHTML = '';

		// 1. 内置预设（原版米黄 / 暗黑 / 苍雪，仅缩略图/色块，不可删除）
		PRESET_BACKGROUNDS.forEach(function (p) {
			var wrap = document.createElement('div');
			wrap.className = 'kfc-preset-wrap';
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'kfc-preset-btn' + (isPresetActive(p) ? ' kfc-active' : '');
			btn.dataset.presetId = p.id;
			if (p.type === 'image') {
				var img = document.createElement('img');
				img.src = p.thumb;
				img.alt = '';
				btn.appendChild(img);
			} else {
				var sw = document.createElement('span');
				sw.className = 'kfc-preset-swatch ' + (p.type === 'dark' ? 'kfc-preset-swatch-dark' : 'kfc-preset-swatch-cream');
				btn.appendChild(sw);
			}
			btn.addEventListener('click', function () {
				if (p.type === 'image') {
					onApplyPatch({ customUrl: p.url, darkMode: false, allowExtBg: false }, '已应用预设背景并保存。');
				} else if (p.type === 'dark') {
					onApplyPatch({ customUrl: '', customColor: p.color, darkMode: true, allowExtBg: false }, '已切换至暗黑预设并保存。');
				} else {
					onApplyPatch({ customUrl: '', customColor: p.color, darkMode: false, allowExtBg: false }, '已切换至原版米黄预设并保存。');
				}
			});
			wrap.appendChild(btn);
			gridEl.appendChild(wrap);
		});

		// 2. 用户自定义背景列表（可点击切换、可点击右上角 × 删除）
		USER_CUSTOM_BGS.forEach(function (item) {
			var wrap = document.createElement('div');
			wrap.className = 'kfc-preset-wrap';
			var btn = document.createElement('button');
			btn.type = 'button';
			var active = !CURRENT_THEME.allowExtBg && CURRENT_THEME.customUrl === item.url;
			btn.className = 'kfc-preset-btn' + (active ? ' kfc-active' : '');
			btn.dataset.customId = item.id;
			var img = document.createElement('img');
			img.src = item.thumb || item.url;
			img.alt = '';
			btn.appendChild(img);
			btn.addEventListener('click', function () {
				onApplyPatch({ customUrl: item.url, darkMode: false, allowExtBg: false }, '已应用自定义背景并保存。');
			});

			var delBtn = document.createElement('button');
			delBtn.type = 'button';
			delBtn.className = 'kfc-preset-del';
			delBtn.textContent = '×';
			delBtn.title = '删除该自定义背景';
			delBtn.addEventListener('click', function (e) {
				e.preventDefault();
				e.stopPropagation();
				var removed = removeUserCustomBg(item.id);
				if (removed && CURRENT_THEME.customUrl === removed.url) {
					onApplyPatch({ customUrl: '', customColor: '#FFFBF4', darkMode: false }, '已删除自定义背景并恢复原版米黄。');
				} else {
					renderBgGallery(gridEl, onApplyPatch, onAddClick);
				}
			});

			wrap.appendChild(btn);
			wrap.appendChild(delBtn);
			gridEl.appendChild(wrap);
		});

		// 3. 添加自定义背景按钮（+）
		var addWrap = document.createElement('div');
		addWrap.className = 'kfc-preset-wrap';
		var addBtn = document.createElement('button');
		addBtn.type = 'button';
		addBtn.className = 'kfc-preset-add';
		addBtn.textContent = '+';
		addBtn.title = '添加自定义背景图片';
		addBtn.addEventListener('click', function () {
			if (typeof onAddClick === 'function') onAddClick();
		});
		addWrap.appendChild(addBtn);
		gridEl.appendChild(addWrap);
	}

	function mountThemePanel(ils) {
		if (!ils || ils.querySelector('#kfc-theme-box')) return;
		if (
			location.pathname === '/login.php' ||
			location.pathname === '/register.php' ||
			(ils.closest && ils.closest('.kf_auth_row')) ||
			ils.querySelector('a.rightbox1[href="login.php"], a.rightbox1[href="register.php"]') ||
			document.querySelector('.kf_auth_row, form[name="login"], form[action*="login.php"], form[action*="register.php"]')
		) return;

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
				'<div class="kfc-preset-grid" id="kfc-preset-grid"></div>' +
				'<div class="kfc-custom-row">' +
					'<label for="kfc-bg-url">图片链接</label>' +
					'<input type="text" id="kfc-bg-url" placeholder="输入 https://... 图片地址">' +
					'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-apply-url">应用</button>' +
				'</div>' +
				'<div class="kfc-custom-row">' +
					'<label>本地图片</label>' +
					'<input type="file" id="kfc-bg-file" accept="image/*" style="display:none;">' +
					'<button type="button" class="kfc-mini-btn" id="kfc-pick-file">添加本地图片…</button>' +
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
					'<label for="kfc-home-fc">主页字体色</label>' +
					'<input type="color" id="kfc-home-fc" value="#FF60AF">' +
					'<span class="kfc-color-hex" id="kfc-home-fc-val">默认</span>' +
					'<button type="button" class="kfc-mini-btn" id="kfc-home-fc-reset">默认</button>' +
				'</div>' +
				'<div class="kfc-custom-row">' +
					'<label for="kfc-follow-fc">关注高亮色</label>' +
					'<input type="color" id="kfc-follow-fc" value="#FF8F45">' +
					'<span class="kfc-color-hex" id="kfc-follow-fc-val">默认</span>' +
					'<button type="button" class="kfc-mini-btn" id="kfc-follow-fc-reset">默认</button>' +
				'</div>' +
				'<div class="kfc-custom-row">' +
					'<label for="kfc-bg-dim">背景柔化</label>' +
					'<input type="range" id="kfc-bg-dim" min="0" max="80" step="5">' +
					'<span class="kfc-custom-val" id="kfc-bg-dim-val">15%</span>' +
				'</div>' +
				'<div class="kfc-custom-row">' +
					'<label for="kfc-panel-op">主体不透</label>' +
					'<input type="range" id="kfc-panel-op" min="40" max="100" step="1">' +
					'<span class="kfc-custom-val" id="kfc-panel-op-val">96%</span>' +
				'</div>' +
				'<div class="kfc-custom-row">' +
					'<label for="kfc-post-op">帖内透明度</label>' +
					'<input type="range" id="kfc-post-op" min="40" max="100" step="1">' +
					'<span class="kfc-custom-val" id="kfc-post-op-val">96%</span>' +
				'</div>' +
				'<div class="kfc-dark-opts" id="kfc-dark-opts" style="display:none;border-top:1px dashed #3A4150;margin-top:4px;padding-top:4px;">' +
					'<div class="kfc-custom-row">' +
						'<label for="kfc-dark-img">暗色图片</label>' +
						'<input type="range" id="kfc-dark-img" min="40" max="100" step="5">' +
						'<span class="kfc-custom-val" id="kfc-dark-img-val">85%</span>' +
					'</div>' +
					'<div class="kfc-custom-row">' +
						'<label for="kfc-dark-txt">暗色文字</label>' +
						'<input type="range" id="kfc-dark-txt" min="50" max="100" step="1">' +
						'<span class="kfc-custom-val" id="kfc-dark-txt-val">88%</span>' +
					'</div>' +
					'<div class="kfc-custom-row">' +
						'<label class="kfc-custom-chk" title="暗色模式下鼠标悬停在帖子图片上时，平滑恢复 100% 原亮度">' +
							'<input type="checkbox" id="kfc-dark-img-hover"> 悬停图片恢复原亮度' +
						'</label>' +
					'</div>' +
				'</div>' +
				'<div class="kfc-custom-row">' +
					'<label class="kfc-custom-chk" title="开启后脚本暂停自定义背景锁定，允许「保护眼睛」、Dark Reader 等浏览器插件自由覆盖页面背景">' +
						'<input type="checkbox" id="kfc-allow-ext-bg"> 允许其它插件覆盖背景' +
					'</label>' +
				'</div>' +
				'<div class="kfc-custom-tip" id="kfc-custom-tip">预设不可删除；点击 + 或添加图片/链接即可保存并随时删除自定义背景。</div>' +
			'</div>';

		ils.appendChild(box);

		var presetGrid = box.querySelector('#kfc-preset-grid');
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
		var homeFcInput = box.querySelector('#kfc-home-fc');
		var homeFcVal = box.querySelector('#kfc-home-fc-val');
		var homeFcReset = box.querySelector('#kfc-home-fc-reset');
		var followFcInput = box.querySelector('#kfc-follow-fc');
		var followFcVal = box.querySelector('#kfc-follow-fc-val');
		var followFcReset = box.querySelector('#kfc-follow-fc-reset');
		var dimRange = box.querySelector('#kfc-bg-dim');
		var dimVal = box.querySelector('#kfc-bg-dim-val');
		var opRange = box.querySelector('#kfc-panel-op');
		var opVal = box.querySelector('#kfc-panel-op-val');
		var postOpRange = box.querySelector('#kfc-post-op');
		var postOpVal = box.querySelector('#kfc-post-op-val');
		var darkOptsBox = box.querySelector('#kfc-dark-opts');
		var darkImgRange = box.querySelector('#kfc-dark-img');
		var darkImgVal = box.querySelector('#kfc-dark-img-val');
		var darkTxtRange = box.querySelector('#kfc-dark-txt');
		var darkTxtVal = box.querySelector('#kfc-dark-txt-val');
		var darkImgHoverChk = box.querySelector('#kfc-dark-img-hover');
		var allowExtChk = box.querySelector('#kfc-allow-ext-bg');
		var tipEl = box.querySelector('#kfc-custom-tip');

		function syncUI() {
			var opened = customPanel.classList.contains('kfc-open');
			toggleCustomBtn.textContent = opened ? '收起' : '展开设置';
			var isLocal = CURRENT_THEME.customUrl && CURRENT_THEME.customUrl.indexOf('data:') === 0;
			var isPreset = isPresetUrl(CURRENT_THEME.customUrl);
			urlInput.value = (CURRENT_THEME.customUrl && !isLocal && !isPreset)
				? CURRENT_THEME.customUrl
				: '';
			urlInput.placeholder = isPreset
				? '当前已使用预设背景图'
				: (isLocal ? '当前已使用本地上传背景图' : '输入 https://... 图片地址');
			colorInput.value = CURRENT_THEME.customColor || '#FFFBF4';
			modeSelect.value = CURRENT_THEME.bgMode || 'cover';
			var hfc = normalizeHexColor(CURRENT_THEME.homeFontColor);
			homeFcInput.value = hfc || (CURRENT_THEME.darkMode ? '#FF82BF' : '#FF60AF');
			homeFcVal.textContent = hfc || '默认';
			var ffc = normalizeHexColor(CURRENT_THEME.followColor);
			followFcInput.value = ffc || '#FF8F45';
			followFcVal.textContent = ffc || '默认';
			dimRange.value = String(CURRENT_THEME.bgDim != null ? CURRENT_THEME.bgDim : 10);
			dimVal.textContent = dimRange.value + '%';
			opRange.value = String(CURRENT_THEME.panelOpacity != null ? CURRENT_THEME.panelOpacity : 96);
			opVal.textContent = opRange.value + '%';
			postOpRange.value = String(CURRENT_THEME.postOpacity != null ? CURRENT_THEME.postOpacity : 96);
			postOpVal.textContent = postOpRange.value + '%';
			var inDark = !CURRENT_THEME.allowExtBg && !CURRENT_THEME.customUrl && !!CURRENT_THEME.darkMode;
			if (darkOptsBox) darkOptsBox.style.display = inDark ? 'block' : 'none';
			if (darkImgRange && darkImgVal) {
				darkImgRange.value = String(CURRENT_THEME.darkImgBrightness != null ? CURRENT_THEME.darkImgBrightness : 85);
				darkImgVal.textContent = darkImgRange.value + '%';
			}
			if (darkTxtRange && darkTxtVal) {
				darkTxtRange.value = String(CURRENT_THEME.darkTextBrightness != null ? CURRENT_THEME.darkTextBrightness : 88);
				darkTxtVal.textContent = darkTxtRange.value + '%';
			}
			if (darkImgHoverChk) darkImgHoverChk.checked = CURRENT_THEME.darkImgHoverRestore !== false;
			if (allowExtChk) allowExtChk.checked = !!CURRENT_THEME.allowExtBg;
			renderBgGallery(presetGrid, updateAndSave, function () { fileInput.click(); });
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
				updateAndSave({ customUrl: '', darkMode: false }, '已清除背景图，当前使用纯色背景。');
				return;
			}
			if (!/^(\/|https?:\/\/|data:image\/)/i.test(val)) {
				tipEl.textContent = '请输入以 http:// 或 https:// 开头的有效图片地址。';
				return;
			}
			addUserCustomBg(val, val);
			updateAndSave({ customUrl: val, darkMode: false, allowExtBg: false }, '已添加并应用自定义背景图。');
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
			compressLocalImage(file, function (dataUrl, thumbUrl, err) {
				if (err || !dataUrl) {
					tipEl.textContent = err || '图片处理失败';
					return;
				}
				addUserCustomBg(dataUrl, thumbUrl);
				updateAndSave({ customUrl: dataUrl, darkMode: false, allowExtBg: false }, '已添加并应用本地背景图（' + file.name + '）。');
			});
			fileInput.value = '';
		});

		clearImgBtn.addEventListener('click', function () {
			updateAndSave({ customUrl: '', darkMode: false }, '已清除自定义背景图。');
		});

		colorInput.addEventListener('input', function () {
			updateAndSave({ customColor: colorInput.value, darkMode: false });
		});

		homeFcInput.addEventListener('input', function () {
			updateAndSave({ homeFontColor: homeFcInput.value });
		});
		homeFcReset.addEventListener('click', function () {
			updateAndSave({ homeFontColor: '' }, '已恢复默认主页字体颜色。');
		});

		followFcInput.addEventListener('input', function () {
			updateAndSave({ followColor: followFcInput.value });
		});
		followFcReset.addEventListener('click', function () {
			updateAndSave({ followColor: '' }, '已恢复默认关注高亮颜色。');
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

		postOpRange.addEventListener('input', function () {
			postOpVal.textContent = postOpRange.value + '%';
			updateAndSave({ postOpacity: Number(postOpRange.value) });
		});

		if (darkImgRange) {
			darkImgRange.addEventListener('input', function () {
				if (darkImgVal) darkImgVal.textContent = darkImgRange.value + '%';
				updateAndSave({ darkImgBrightness: Number(darkImgRange.value) });
			});
		}
		if (darkTxtRange) {
			darkTxtRange.addEventListener('input', function () {
				if (darkTxtVal) darkTxtVal.textContent = darkTxtRange.value + '%';
				updateAndSave({ darkTextBrightness: Number(darkTxtRange.value) });
			});
		}
		if (darkImgHoverChk) {
			darkImgHoverChk.addEventListener('change', function () {
				updateAndSave({ darkImgHoverRestore: !!darkImgHoverChk.checked });
			});
		}

		if (allowExtChk) {
			allowExtChk.addEventListener('change', function () {
				var on = !!allowExtChk.checked;
				updateAndSave(
					{ allowExtBg: on },
					on
						? '已允许其它插件覆盖背景（如已启用护眼扩展，刷新页面即可生效）。'
						: '已关闭外部插件背景覆盖，恢复脚本背景设置。'
				);
			});
		}

		syncUI();
	}

	function openThemeDialog() {
		if (!isMobilePage) {
			var sidePanel = document.getElementById('kfc-custom-panel');
			if (sidePanel) {
				sidePanel.classList.add('kfc-open');
				var toggleBtn = document.getElementById('kfc-toggle-custom');
				if (toggleBtn) toggleBtn.textContent = '收起';
				sidePanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
				return;
			}
		}
		var existing = document.getElementById('kfc-theme-mask');
		if (existing) existing.remove();

		var mask = document.createElement('div');
		mask.id = 'kfc-theme-mask';
		mask.className = 'kfc-kfol-mask';
		mask.innerHTML =
			'<div class="kfc-kfol-dlg">' +
				'<div class="kfc-kfol-dlg-h">' +
					'<span>自定义背景设置</span>' +
					'<button type="button" class="kfc-mini-btn" id="kfc-mbg-close">关闭</button>' +
				'</div>' +
				'<div class="kfc-kfol-dlg-b">' +
					'<fieldset><legend>背景图片与底色</legend>' +
						'<div class="kfc-preset-grid" id="kfc-mbg-preset-grid"></div>' +
						'<div class="kfc-custom-row">' +
							'<label for="kfc-mbg-url">图片链接</label>' +
							'<input type="text" id="kfc-mbg-url" placeholder="输入 https://... 图片地址">' +
							'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-mbg-apply">应用</button>' +
						'</div>' +
						'<div class="kfc-custom-row">' +
							'<label>本地图片</label>' +
							'<input type="file" id="kfc-mbg-file" accept="image/*" style="display:none;">' +
							'<button type="button" class="kfc-mini-btn" id="kfc-mbg-pick">添加本地图片…</button>' +
							'<button type="button" class="kfc-mini-btn" id="kfc-mbg-clear">清除图片</button>' +
						'</div>' +
						'<div class="kfc-custom-row">' +
							'<label for="kfc-mbg-color">背景底色</label>' +
							'<input type="color" id="kfc-mbg-color" value="#FFFBF4">' +
							'<select id="kfc-mbg-mode">' +
								'<option value="cover">铺满固定</option>' +
								'<option value="contain">完整居中</option>' +
								'<option value="repeat">平铺重复</option>' +
								'<option value="top">顶部居中</option>' +
							'</select>' +
						'</div>' +
						'<div class="kfc-custom-row">' +
							'<label for="kfc-mbg-home-fc">主页字体色</label>' +
							'<input type="color" id="kfc-mbg-home-fc" value="#5511DD">' +
							'<span class="kfc-color-hex" id="kfc-mbg-home-fc-val">默认</span>' +
							'<button type="button" class="kfc-mini-btn" id="kfc-mbg-home-fc-reset">默认</button>' +
						'</div>' +
						'<div class="kfc-custom-row">' +
							'<label for="kfc-mbg-follow-fc">关注高亮色</label>' +
							'<input type="color" id="kfc-mbg-follow-fc" value="#FF8F45">' +
							'<span class="kfc-color-hex" id="kfc-mbg-follow-fc-val">默认</span>' +
							'<button type="button" class="kfc-mini-btn" id="kfc-mbg-follow-fc-reset">默认</button>' +
						'</div>' +
						'<div class="kfc-custom-row">' +
							'<label for="kfc-mbg-dim">背景柔化</label>' +
							'<input type="range" id="kfc-mbg-dim" min="0" max="80" step="5">' +
							'<span class="kfc-custom-val" id="kfc-mbg-dim-val">10%</span>' +
						'</div>' +
						'<div class="kfc-custom-row">' +
							'<label for="kfc-mbg-op">主体不透</label>' +
							'<input type="range" id="kfc-mbg-op" min="40" max="100" step="1">' +
							'<span class="kfc-custom-val" id="kfc-mbg-op-val">96%</span>' +
						'</div>' +
						'<div class="kfc-custom-row">' +
							'<label for="kfc-mbg-post-op">帖内透明度</label>' +
							'<input type="range" id="kfc-mbg-post-op" min="40" max="100" step="1">' +
							'<span class="kfc-custom-val" id="kfc-mbg-post-op-val">96%</span>' +
						'</div>' +
						'<div class="kfc-dark-opts" id="kfc-mbg-dark-opts" style="display:none;border-top:1px dashed #3A4150;margin-top:4px;padding-top:4px;">' +
							'<div class="kfc-custom-row">' +
								'<label for="kfc-mbg-dark-img">暗色图片</label>' +
								'<input type="range" id="kfc-mbg-dark-img" min="40" max="100" step="5">' +
								'<span class="kfc-custom-val" id="kfc-mbg-dark-img-val">85%</span>' +
							'</div>' +
							'<div class="kfc-custom-row">' +
								'<label for="kfc-mbg-dark-txt">暗色文字</label>' +
								'<input type="range" id="kfc-mbg-dark-txt" min="50" max="100" step="1">' +
								'<span class="kfc-custom-val" id="kfc-mbg-dark-txt-val">88%</span>' +
							'</div>' +
							'<div class="kfc-custom-row">' +
								'<label class="kfc-custom-chk" title="暗色模式下悬停帖子图片恢复 100% 原亮度">' +
									'<input type="checkbox" id="kfc-mbg-dark-img-hover"> 悬停图片恢复原亮度' +
								'</label>' +
							'</div>' +
						'</div>' +
						'<div class="kfc-custom-row">' +
							'<label class="kfc-custom-chk" title="开启后脚本暂停自定义背景锁定，允许「保护眼睛」、Dark Reader 等浏览器插件自由覆盖页面背景">' +
								'<input type="checkbox" id="kfc-mbg-allow-ext"> 允许其它插件覆盖背景' +
							'</label>' +
						'</div>' +
						'<div class="kfc-custom-tip" id="kfc-mbg-tip">预设不可删除；点击 + 或添加图片/链接即可保存并随时删除自定义背景。</div>' +
					'</fieldset>' +
				'</div>' +
				'<div class="kfc-kfol-dlg-f">' +
					'<button type="button" class="kfc-mini-btn" id="kfc-mbg-reset">恢复默认（#FFFBF4）</button>' +
					'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-mbg-done">完成</button>' +
				'</div>' +
			'</div>';

		document.body.appendChild(mask);

		var mPresetGrid = mask.querySelector('#kfc-mbg-preset-grid');
		var urlInput = mask.querySelector('#kfc-mbg-url');
		var fileInput = mask.querySelector('#kfc-mbg-file');
		var colorInput = mask.querySelector('#kfc-mbg-color');
		var modeSelect = mask.querySelector('#kfc-mbg-mode');
		var mHomeFcInput = mask.querySelector('#kfc-mbg-home-fc');
		var mHomeFcVal = mask.querySelector('#kfc-mbg-home-fc-val');
		var mHomeFcReset = mask.querySelector('#kfc-mbg-home-fc-reset');
		var mFollowFcInput = mask.querySelector('#kfc-mbg-follow-fc');
		var mFollowFcVal = mask.querySelector('#kfc-mbg-follow-fc-val');
		var mFollowFcReset = mask.querySelector('#kfc-mbg-follow-fc-reset');
		var dimRange = mask.querySelector('#kfc-mbg-dim');
		var dimVal = mask.querySelector('#kfc-mbg-dim-val');
		var opRange = mask.querySelector('#kfc-mbg-op');
		var opVal = mask.querySelector('#kfc-mbg-op-val');
		var postOpRange = mask.querySelector('#kfc-mbg-post-op');
		var postOpVal = mask.querySelector('#kfc-mbg-post-op-val');
		var mDarkOptsBox = mask.querySelector('#kfc-mbg-dark-opts');
		var mDarkImgRange = mask.querySelector('#kfc-mbg-dark-img');
		var mDarkImgVal = mask.querySelector('#kfc-mbg-dark-img-val');
		var mDarkTxtRange = mask.querySelector('#kfc-mbg-dark-txt');
		var mDarkTxtVal = mask.querySelector('#kfc-mbg-dark-txt-val');
		var mDarkImgHoverChk = mask.querySelector('#kfc-mbg-dark-img-hover');
		var allowExtChk = mask.querySelector('#kfc-mbg-allow-ext');
		var tipEl = mask.querySelector('#kfc-mbg-tip');

		function syncModalUI() {
			var isLocal = CURRENT_THEME.customUrl && CURRENT_THEME.customUrl.indexOf('data:') === 0;
			var isPreset = isPresetUrl(CURRENT_THEME.customUrl);
			urlInput.value = (CURRENT_THEME.customUrl && !isLocal && !isPreset)
				? CURRENT_THEME.customUrl
				: '';
			urlInput.placeholder = isPreset
				? '当前已使用预设背景图'
				: (isLocal ? '当前已使用本地上传背景图' : '输入 https://... 图片地址');
			colorInput.value = CURRENT_THEME.customColor || '#FFFBF4';
			modeSelect.value = CURRENT_THEME.bgMode || 'cover';
			var mhfc = normalizeHexColor(CURRENT_THEME.homeFontColor);
			mHomeFcInput.value = mhfc || (isMobilePage ? '#5511DD' : (CURRENT_THEME.darkMode ? '#FF82BF' : '#FF60AF'));
			mHomeFcVal.textContent = mhfc || '默认';
			var mffc = normalizeHexColor(CURRENT_THEME.followColor);
			mFollowFcInput.value = mffc || '#FF8F45';
			mFollowFcVal.textContent = mffc || '默认';
			dimRange.value = String(CURRENT_THEME.bgDim != null ? CURRENT_THEME.bgDim : 10);
			dimVal.textContent = dimRange.value + '%';
			opRange.value = String(CURRENT_THEME.panelOpacity != null ? CURRENT_THEME.panelOpacity : 96);
			opVal.textContent = opRange.value + '%';
			postOpRange.value = String(CURRENT_THEME.postOpacity != null ? CURRENT_THEME.postOpacity : 96);
			postOpVal.textContent = postOpRange.value + '%';
			var mInDark = !CURRENT_THEME.allowExtBg && !CURRENT_THEME.customUrl && !!CURRENT_THEME.darkMode;
			if (mDarkOptsBox) mDarkOptsBox.style.display = mInDark ? 'block' : 'none';
			if (mDarkImgRange && mDarkImgVal) {
				mDarkImgRange.value = String(CURRENT_THEME.darkImgBrightness != null ? CURRENT_THEME.darkImgBrightness : 85);
				mDarkImgVal.textContent = mDarkImgRange.value + '%';
			}
			if (mDarkTxtRange && mDarkTxtVal) {
				mDarkTxtRange.value = String(CURRENT_THEME.darkTextBrightness != null ? CURRENT_THEME.darkTextBrightness : 88);
				mDarkTxtVal.textContent = mDarkTxtRange.value + '%';
			}
			if (mDarkImgHoverChk) mDarkImgHoverChk.checked = CURRENT_THEME.darkImgHoverRestore !== false;
			if (allowExtChk) allowExtChk.checked = !!CURRENT_THEME.allowExtBg;
			renderBgGallery(mPresetGrid, updateAndSaveModal, function () { fileInput.click(); });
		}

		function updateAndSaveModal(patch, msg) {
			var next = Object.assign({}, CURRENT_THEME, patch);
			applyTheme(next);
			saveTheme(CURRENT_THEME);
			syncModalUI();
			if (msg && tipEl) tipEl.textContent = msg;
		}

		mask.querySelector('#kfc-mbg-close').addEventListener('click', function () { mask.remove(); });
		mask.querySelector('#kfc-mbg-done').addEventListener('click', function () { mask.remove(); });
		mask.addEventListener('click', function (e) { if (e.target === mask) mask.remove(); });
		mask.querySelector('#kfc-mbg-reset').addEventListener('click', function () {
			updateAndSaveModal(Object.assign({}, DEFAULT_THEME), '已恢复原版默认背景（#FFFBF4）。');
		});
		mask.querySelector('#kfc-mbg-apply').addEventListener('click', function () {
			var val = (urlInput.value || '').trim();
			if (!val) {
				updateAndSaveModal({ customUrl: '', darkMode: false }, '已清除背景图，当前使用纯色背景。');
				return;
			}
			if (!/^(\/|https?:\/\/|data:image\/)/i.test(val)) {
				tipEl.textContent = '请输入以 http:// 或 https:// 开头的有效图片地址。';
				return;
			}
			addUserCustomBg(val, val);
			updateAndSaveModal({ customUrl: val, darkMode: false, allowExtBg: false }, '已添加并应用自定义背景图。');
		});
		mask.querySelector('#kfc-mbg-pick').addEventListener('click', function () { fileInput.click(); });
		fileInput.addEventListener('change', function () {
			var file = fileInput.files && fileInput.files[0];
			if (!file) return;
			tipEl.textContent = '正在处理本地图片…';
			compressLocalImage(file, function (dataUrl, thumbUrl, err) {
				if (err || !dataUrl) {
					tipEl.textContent = err || '图片处理失败';
					return;
				}
				addUserCustomBg(dataUrl, thumbUrl);
				updateAndSaveModal({ customUrl: dataUrl, darkMode: false, allowExtBg: false }, '已添加并应用本地背景图（' + file.name + '）。');
			});
			fileInput.value = '';
		});
		mask.querySelector('#kfc-mbg-clear').addEventListener('click', function () {
			updateAndSaveModal({ customUrl: '', darkMode: false }, '已清除自定义背景图。');
		});
		colorInput.addEventListener('input', function () { updateAndSaveModal({ customColor: colorInput.value, darkMode: false }); });
		mHomeFcInput.addEventListener('input', function () { updateAndSaveModal({ homeFontColor: mHomeFcInput.value }); });
		mHomeFcReset.addEventListener('click', function () { updateAndSaveModal({ homeFontColor: '' }, '已恢复默认主页字体颜色。'); });
		mFollowFcInput.addEventListener('input', function () { updateAndSaveModal({ followColor: mFollowFcInput.value }); });
		mFollowFcReset.addEventListener('click', function () { updateAndSaveModal({ followColor: '' }, '已恢复默认关注高亮颜色。'); });
		modeSelect.addEventListener('change', function () { updateAndSaveModal({ bgMode: modeSelect.value }); });
		dimRange.addEventListener('input', function () {
			dimVal.textContent = dimRange.value + '%';
			updateAndSaveModal({ bgDim: Number(dimRange.value) });
		});
		opRange.addEventListener('input', function () {
			opVal.textContent = opRange.value + '%';
			updateAndSaveModal({ panelOpacity: Number(opRange.value) });
		});
		postOpRange.addEventListener('input', function () {
			postOpVal.textContent = postOpRange.value + '%';
			updateAndSaveModal({ postOpacity: Number(postOpRange.value) });
		});
		if (mDarkImgRange) {
			mDarkImgRange.addEventListener('input', function () {
				if (mDarkImgVal) mDarkImgVal.textContent = mDarkImgRange.value + '%';
				updateAndSaveModal({ darkImgBrightness: Number(mDarkImgRange.value) });
			});
		}
		if (mDarkTxtRange) {
			mDarkTxtRange.addEventListener('input', function () {
				if (mDarkTxtVal) mDarkTxtVal.textContent = mDarkTxtRange.value + '%';
				updateAndSaveModal({ darkTextBrightness: Number(mDarkTxtRange.value) });
			});
		}
		if (mDarkImgHoverChk) {
			mDarkImgHoverChk.addEventListener('change', function () {
				updateAndSaveModal({ darkImgHoverRestore: !!mDarkImgHoverChk.checked });
			});
		}
		if (allowExtChk) {
			allowExtChk.addEventListener('change', function () {
				var on = !!allowExtChk.checked;
				updateAndSaveModal(
					{ allowExtBg: on },
					on
						? '已允许其它插件覆盖背景（如已启用护眼扩展，刷新页面即可生效）。'
						: '已关闭外部插件背景覆盖，恢复脚本背景设置。'
				);
			});
		}
		syncModalUI();
	}
	openThemeDialogRef = openThemeDialog;

	/* =========================================================================
	 * 二点五、帖子页楼层自选等级色提取与还原（电脑版 + 手机版）
	 *   电脑版：读取 .k_flooruser 的 inline style="border-right:1px #XXXXXX solid;"
	 *   手机版：读取 .k_read_user 的 border-left / .k_read_uname 的 color，写入 --kfc-floor-color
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

	function fixMobilePostImage(img) {
		if (!isMobilePage || !img || img.tagName !== 'IMG' || img.dataset.kfcMobImgFixed === '1') return;
		img.dataset.kfcMobImgFixed = '1';
		var wAttr = (img.getAttribute('width') || '').trim();
		var hAttr = (img.getAttribute('height') || '').trim();
		if (wAttr && (/%$/.test(wAttr) || parseFloat(wAttr) > 120)) img.removeAttribute('width');
		if (hAttr && (/%$/.test(hAttr) || parseFloat(hAttr) > 120)) img.removeAttribute('height');
		if (img.style) {
			var sw = (img.style.width || '').trim();
			var sh = (img.style.height || '').trim();
			if (sw && (/%$|vw$/i.test(sw) || parseFloat(sw) > 120)) img.style.removeProperty('width');
			if (sh && (/%$|vh$/i.test(sh) || parseFloat(sh) > 120)) img.style.removeProperty('height');
			if (img.style.minWidth) img.style.removeProperty('min-width');
		}
	}

	function restoreMobileFloorColor(floor) {
		if (!floor || floor.dataset.kfcColored === '1') return;
		var color = '';
		var userEl = floor.querySelector('.k_read_user');
		var unameEl = floor.querySelector('.k_read_uname, .k_read_user [style*="color"]');
		if (userEl) {
			var uStyle = userEl.getAttribute('style') || '';
			var m1 = uStyle.match(/(?:border-left(?:-color)?|color)\s*:\s*[^;]*?(#[0-9a-fA-F]{3,8}|rgb\([^)]+\))/i);
			if (m1) color = m1[1];
		}
		if (!color && unameEl) {
			var nStyle = unameEl.getAttribute('style') || '';
			var m2 = nStyle.match(/color\s*:\s*(#[0-9a-fA-F]{3,8}|rgb\([^)]+\))/i);
			if (m2) color = m2[1];
		}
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

	function mountZhengduoEntry(indOps) {
		if (!ENABLED || isMobilePage || !indOps) return;
		if (indOps.querySelector('a[href*="kf_fw_ig_index"]')) return;
		var a = document.createElement('a');
		a.href = 'kf_fw_ig_index.php';
		a.title = '前往经典物品争夺（旧争夺）';
		a.className = 'ind_op kfc-zd-op';
		a.innerHTML =
			'<span class="ind_op_ico c-violet">⚔</span>' +
			'<span class="ind_op_tx"><b>物品争夺</b><i>经典楼层争夺与商店</i></span>';
		indOps.appendChild(a);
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

	function extractItemLabelFromObj(item) {
		if (typeof item === 'string') return item.trim();
		if (!item || typeof item !== 'object') return '';
		var keys = ['name', 'username', 'user', 'keyWord', 'keyword', 'word', 'text'];
		for (var i = 0; i < keys.length; i++) {
			var v = item[keys[i]];
			if (typeof v === 'string' && v.trim()) return v.trim();
		}
		return '';
	}

	function dedupePreserveCase(items) {
		var seen = {};
		var out = [];
		for (var i = 0; i < items.length; i++) {
			var v = String(items[i] || '').trim();
			if (!v) continue;
			var lk = v.toLowerCase();
			if (seen[lk]) continue;
			seen[lk] = true;
			out.push(v);
		}
		return out;
	}

	function parseList(str) {
		var raw = String(str || '').trim();
		if (!raw) return [];

		// 1. 若整体为合法 JSON（兼容旧版 KFOL 助手直接导出的数组或备份对象）
		if (raw.charAt(0) === '[' || raw.charAt(0) === '{') {
			try {
				var parsed = JSON.parse(raw);
				if (Array.isArray(parsed)) {
					return dedupePreserveCase(parsed.map(extractItemLabelFromObj));
				}
				if (parsed && typeof parsed === 'object') {
					var fromObj = [];
					['blockUserList', 'followUserList', 'blockThreadList'].forEach(function (k) {
						if (Array.isArray(parsed[k])) {
							parsed[k].forEach(function (it) { fromObj.push(extractItemLabelFromObj(it)); });
						}
					});
					if (fromObj.length) return dedupePreserveCase(fromObj);
					var single = extractItemLabelFromObj(parsed);
					if (single) return [single];
				}
			} catch (e) {}
		}

		// 2. 兼容混合格式或残缺粘贴（例如 [{"name":"nu2005","type":0},{"name":"花之樱","type":0}], maple岩石）
		var items = [];
		var foundJsonObj = false;
		var remainder = raw.replace(/\{[^{}]*\}/g, function (seg) {
			if (!/["'](?:name|username|user|keyWord|keyword|word|type)["']\s*:/.test(seg)) {
				return seg;
			}
			foundJsonObj = true;
			try {
				var obj = JSON.parse(seg);
				var lbl = extractItemLabelFromObj(obj);
				if (lbl) items.push(lbl);
				return ',';
			} catch (e) {
				var m = seg.match(/"(?:name|username|user|keyWord|keyword|word)"\s*:\s*"((?:\\.|[^"\\])+)"/);
				if (m) {
					try { items.push(JSON.parse('"' + m[1] + '"')); }
					catch (e2) { items.push(m[1]); }
				}
				return ',';
			}
		});

		// 仅在检测到旧版 JSON 片段时清理残留的方括号、花括号及残缺 "type":0 等碎片，避免误伤含括号的普通用户名
		if (foundJsonObj || /"type"\s*:\s*\d+\s*\}/.test(remainder)) {
			remainder = remainder
				.replace(/"(?:type|includeUser|excludeUser|includeType|excludeType)"\s*:\s*(?:\[[^\]]*\]|\d+|true|false|null|"[^"]*")\s*\}?/gi, ',')
				.replace(/[\[\]{}]/g, ',');
		}

		remainder.split(/[\n,，]+/).forEach(function (s) {
			var t = s.trim();
			if (t) items.push(t);
		});

		return dedupePreserveCase(items);
	}

	function parseMemoMap(str) {
		var map = {};
		var raw = String(str || '').trim();
		if (!raw) return map;

		// 兼容旧版 KFOL 助手 userMemoList JSON 对象（{"用户名":"备注"}）
		if (raw.charAt(0) === '{') {
			try {
				var obj = JSON.parse(raw);
				if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
					var target = (obj.userMemoList && typeof obj.userMemoList === 'object' && !Array.isArray(obj.userMemoList))
						? obj.userMemoList
						: obj;
					Object.keys(target).forEach(function (k) {
						var v = target[k];
						if (typeof v === 'string' && k.trim() && v.trim()) {
							map[k.trim()] = v.trim();
						}
					});
					if (Object.keys(map).length) return map;
				}
			} catch (e) {}
		}

		raw.split('\n').forEach(function (line) {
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

	function formatMemoMap(map) {
		var lines = [];
		Object.keys(map || {}).forEach(function (k) {
			if (k && map[k]) lines.push(k + '=' + map[k]);
		});
		return lines.join('\n');
	}

	function parseLegacyKfolBackup(rawText) {
		var text = String(rawText || '').trim();
		if (!text) return null;
		var out = { blockUsers: [], followUsers: [], blockKeywords: [], userMemos: {} };
		try {
			var data = JSON.parse(text);
			if (Array.isArray(data)) {
				// 独立数组：判断是关键词列表还是用户列表
				var isKw = data.some(function (x) { return x && typeof x === 'object' && ('keyWord' in x || 'keyword' in x); });
				var extracted = dedupePreserveCase(data.map(extractItemLabelFromObj));
				if (isKw) out.blockKeywords = extracted;
				else out.blockUsers = extracted;
				return out;
			}
			if (data && typeof data === 'object') {
				var src = (data.Config && typeof data.Config === 'object') ? data.Config : data;
				if (Array.isArray(src.blockUserList)) {
					out.blockUsers = dedupePreserveCase(src.blockUserList.map(extractItemLabelFromObj));
				}
				if (Array.isArray(src.followUserList)) {
					out.followUsers = dedupePreserveCase(src.followUserList.map(extractItemLabelFromObj));
				}
				if (Array.isArray(src.blockThreadList)) {
					out.blockKeywords = dedupePreserveCase(src.blockThreadList.map(extractItemLabelFromObj));
				}
				if (src.userMemoList && typeof src.userMemoList === 'object' && !Array.isArray(src.userMemoList)) {
					Object.keys(src.userMemoList).forEach(function (k) {
						var v = src.userMemoList[k];
						if (typeof v === 'string' && k.trim() && v.trim()) out.userMemos[k.trim()] = v.trim();
					});
				}
				var hasAny = out.blockUsers.length || out.followUsers.length || out.blockKeywords.length || Object.keys(out.userMemos).length;
				if (hasAny) return out;
				// 纯用户备注 JSON 对象（{"用户名":"备注"}）
				var memoCount = 0;
				Object.keys(src).forEach(function (k) {
					if (typeof src[k] === 'string' && k.trim() && src[k].trim()) {
						out.userMemos[k.trim()] = src[k].trim();
						memoCount++;
					}
				});
				if (memoCount) return out;
			}
		} catch (e) {
			// 非完整 JSON（如残缺粘贴或混合格式）：兜底按用户列表提取
			var fallback = parseList(text);
			if (fallback.length) {
				out.blockUsers = fallback;
				return out;
			}
		}
		return null;
	}

	function getTodayStr() {
		var d = new Date();
		return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
	}

	function copyTextSafe(text, okMsg) {
		if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
			navigator.clipboard.writeText(text).then(function () {
				if (okMsg) showToast(okMsg);
			}).catch(function () {
				fallbackCopy(text, okMsg);
			});
		} else {
			fallbackCopy(text, okMsg);
		}
	}

	function fallbackCopy(text, okMsg) {
		try {
			var ta = document.createElement('textarea');
			ta.value = text;
			ta.style.position = 'fixed';
			ta.style.left = '-9999px';
			document.body.appendChild(ta);
			ta.select();
			var ok = document.execCommand('copy');
			ta.remove();
			if (ok) {
				if (okMsg) showToast(okMsg);
				return;
			}
		} catch (e) {}
		prompt('请手动复制以下内容：', text);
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
		if (!uid) {
			var mProf = document.querySelector('#top_thread a[href*="profile.php?action=show&uid="]');
			if (mProf) {
				var mm = (mProf.getAttribute('href') || '').match(/uid=(\d+)/);
				if (mm) uid = mm[1];
				if (!name) name = mProf.textContent.trim();
			} else {
				var mUser = document.querySelector('#top_thread a[style*="FF6666" i]');
				if (mUser && !name) name = mUser.textContent.trim();
			}
		}
		return { name: name, uid: uid, loggedIn: !!(uid || (isMobilePage && document.querySelector('#top_thread a[href^="login.php?action=quit"]'))) };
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
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="batchOpenBox"> 争夺奖励「我的物品」盒子批量打开</label>' +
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
						'<div class="kfc-kfol-inp-row"><label>屏蔽用户名</label><textarea rows="2" data-s="blockUsers" placeholder="多个用逗号或换行分隔；直接粘贴旧版 KFOL 助手 JSON（如 [{&quot;name&quot;:&quot;xxx&quot;,&quot;type&quot;:0}]）也会自动识别生效"></textarea></div>' +
						'<div class="kfc-kfol-inp-row"><label>屏蔽标题关键词</label><input type="text" data-s="blockKeywords" placeholder="多个用逗号分隔（兼容旧版 KFOL JSON）"></div>' +
						'<div class="kfc-kfol-inp-row"><label>关注高亮用户</label><textarea rows="2" data-s="followUsers" placeholder="多个用逗号或换行分隔（兼容旧版 KFOL JSON）；首页、版块与帖子页均高亮显示"></textarea></div>' +
						'<div class="kfc-kfol-inp-row"><label>关注高亮颜色</label><input type="color" id="kfc-kfol-follow-fc" style="width:38px;height:24px;padding:1px;border:1px solid #CCC;background:#FFF;cursor:pointer;"> <span class="kfc-color-hex" id="kfc-kfol-follow-fc-val">默认</span> <button type="button" class="kfc-mini-btn" id="kfc-kfol-follow-fc-reset">恢复默认</button></div>' +
						'<div class="kfc-kfol-inp-row"><label>用户备注</label><textarea rows="2" data-s="userMemos" placeholder="每行一条：用户名=备注（也兼容旧版 KFOL 备注 JSON）"></textarea></div>' +
						'<div style="margin-top:6px;">' +
							'<button type="button" class="kfc-mini-btn" id="kfc-kfol-import-toggle">导入旧版 KFOL 助手备份…</button>' +
							'<div id="kfc-kfol-import-box" style="display:none;margin-top:6px;">' +
								'<textarea id="kfc-kfol-import-text" rows="3" style="width:100%;box-sizing:border-box;font-size:11px;padding:4px;" placeholder="粘贴旧版 KFOL 助手的完整设置备份 JSON，或单独的屏蔽/关注数组 [{&quot;name&quot;:&quot;...&quot;,&quot;type&quot;:0}]"></textarea>' +
								'<div style="margin-top:4px;display:flex;align-items:center;gap:6px;">' +
									'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-kfol-import-run">解析并合并到上方列表</button>' +
									'<span id="kfc-kfol-import-msg" style="font-size:11px;color:#666;"></span>' +
								'</div>' +
							'</div>' +
						'</div>' +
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
		var kfolFollowFc = mask.querySelector('#kfc-kfol-follow-fc');
		var kfolFollowFcVal = mask.querySelector('#kfc-kfol-follow-fc-val');
		var kfolFollowFcReset = mask.querySelector('#kfc-kfol-follow-fc-reset');
		function syncKfolFollowFcUI() {
			var curFc = normalizeHexColor(CURRENT_THEME.followColor);
			if (kfolFollowFc) kfolFollowFc.value = curFc || '#FF8F45';
			if (kfolFollowFcVal) kfolFollowFcVal.textContent = curFc || '默认';
		}
		syncKfolFollowFcUI();
		if (kfolFollowFc) {
			kfolFollowFc.addEventListener('input', function () {
				var nextTheme = Object.assign({}, CURRENT_THEME, { followColor: kfolFollowFc.value });
				applyTheme(nextTheme);
				saveTheme(CURRENT_THEME);
				syncKfolFollowFcUI();
			});
		}
		if (kfolFollowFcReset) {
			kfolFollowFcReset.addEventListener('click', function () {
				var nextTheme = Object.assign({}, CURRENT_THEME, { followColor: '' });
				applyTheme(nextTheme);
				saveTheme(CURRENT_THEME);
				syncKfolFollowFcUI();
			});
		}

		var importToggle = mask.querySelector('#kfc-kfol-import-toggle');
		var importBox = mask.querySelector('#kfc-kfol-import-box');
		var importText = mask.querySelector('#kfc-kfol-import-text');
		var importRun = mask.querySelector('#kfc-kfol-import-run');
		var importMsg = mask.querySelector('#kfc-kfol-import-msg');
		if (importToggle && importBox) {
			importToggle.addEventListener('click', function () {
				var show = importBox.style.display === 'none';
				importBox.style.display = show ? 'block' : 'none';
				if (show && importText) importText.focus();
			});
		}
		if (importRun && importText) {
			importRun.addEventListener('click', function () {
				var parsed = parseLegacyKfolBackup(importText.value);
				if (!parsed) {
					if (importMsg) importMsg.textContent = '未识别到有效的 KFOL 备份内容，请检查粘贴是否完整。';
					return;
				}
				var summary = [];
				var buEl = mask.querySelector('[data-s="blockUsers"]');
				var fuEl = mask.querySelector('[data-s="followUsers"]');
				var kwEl = mask.querySelector('[data-s="blockKeywords"]');
				var mmEl = mask.querySelector('[data-s="userMemos"]');

				if (parsed.blockUsers.length && buEl) {
					var mergedB = dedupePreserveCase(parseList(buEl.value).concat(parsed.blockUsers));
					buEl.value = mergedB.join(', ');
					summary.push('屏蔽用户 ' + parsed.blockUsers.length + ' 人');
				}
				if (parsed.followUsers.length && fuEl) {
					var mergedF = dedupePreserveCase(parseList(fuEl.value).concat(parsed.followUsers));
					fuEl.value = mergedF.join(', ');
					summary.push('关注用户 ' + parsed.followUsers.length + ' 人');
				}
				if (parsed.blockKeywords.length && kwEl) {
					var mergedK = dedupePreserveCase(parseList(kwEl.value).concat(parsed.blockKeywords));
					kwEl.value = mergedK.join(', ');
					summary.push('关键词 ' + parsed.blockKeywords.length + ' 条');
				}
				var memoKeys = Object.keys(parsed.userMemos);
				if (memoKeys.length && mmEl) {
					var mergedM = Object.assign(parseMemoMap(mmEl.value), parsed.userMemos);
					mmEl.value = formatMemoMap(mergedM);
					summary.push('用户备注 ' + memoKeys.length + ' 条');
				}
				if (importMsg) {
					importMsg.textContent = summary.length
						? ('已合并：' + summary.join('，') + '（请点击右下角「保存并刷新」生效）')
						: '备份中未包含可导入的列表项。';
				}
			});
		}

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
			// 自动将用户粘贴的旧版 KFOL JSON 格式规整为统一的简洁格式，避免混杂残留
			next.blockUsers = parseList(next.blockUsers).join(', ');
			next.blockKeywords = parseList(next.blockKeywords).join(', ');
			next.followUsers = parseList(next.followUsers).join(', ');
			next.userMemos = formatMemoMap(parseMemoMap(next.userMemos));
			if (next.perPageFloorNum < 5) next.perPageFloorNum = 20;
			KFOL_CFG = next;
			saveKfolCfg(KFOL_CFG);
			location.reload();
		});
	}
	openKfolDialogRef = openKfolDialog;

	var kfolBlockedUsers = parseList(KFOL_CFG.blockUsers).map(function (s) { return s.toLowerCase(); });
	var kfolBlockedKws = parseList(KFOL_CFG.blockKeywords).map(function (s) { return s.toLowerCase(); });
	var kfolFollowUsers = parseList(KFOL_CFG.followUsers).map(function (s) { return s.toLowerCase(); });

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
				'<li><a href="kf_fw_ig_index.php">物品争夺</a></li>' +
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
		if (uname && kfolFollowUsers.indexOf(uname) !== -1) {
			row.classList.add('kfc-kfol-follow');
			var titSpan = a.querySelector('.indexlbtc_t');
			if (titSpan && !titSpan.querySelector('.kfc-kfol-follow-tag')) {
				var fTag = document.createElement('span');
				fTag.className = 'kfc-kfol-follow-tag';
				fTag.textContent = '关注';
				var catSpan = titSpan.querySelector('.indexlbtc_l');
				if (catSpan && catSpan.nextSibling) {
					titSpan.insertBefore(fTag, catSpan.nextSibling);
				} else {
					titSpan.appendChild(fTag);
				}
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

	function restoreClassicThreadRow(tr) {
		if (isMobilePage || !tr || tr.tagName !== 'TR' || tr.dataset.kfcClassicRow === '1') return true;
		var tds = tr.children;
		if (!tds || tds.length === 0) return false;

		// 1. 顶部控制行（分页 / 发表主题 / 排列方式）：2 列且 colspan=1 + colspan=3 -> 调整为 2 + 2
		if (tds.length === 2) {
			var c0 = parseInt(tds[0].getAttribute('colspan') || '1', 10);
			var c1 = parseInt(tds[1].getAttribute('colspan') || '1', 10);
			if (c0 === 1 && c1 === 3) {
				tds[0].setAttribute('colspan', '2');
				tds[1].setAttribute('colspan', '2');
			}
			tr.dataset.kfcClassicRow = '1';
			return true;
		}

		// 2. 4 列结构：列宽定义行 / 分隔行 / 帖子数据行
		if (tds.length < 4) return false;

		var titDiv = tds[0].querySelector('.threadtit1');
		if (!titDiv) {
			if (tds[0].getAttribute('width') === '550') {
				tds[0].setAttribute('width', '36');
				tds[1].setAttribute('width', '604');
				tds[2].setAttribute('width', '70');
				tds[3].setAttribute('width', '185');
			}
			tr.dataset.kfcClassicRow = '1';
			return true;
		}

		var titleA = titDiv.querySelector('a[href^="read.php"]');
		if (!titleA) return false;

		var origTitleTd = tds[0];
		var origRepTd = tds[1];
		var origAuthorTd = tds[2];
		var origTimeTd = tds[3];
		var timeText = (origTimeTd.textContent || '').trim();
		if (!timeText && document.readyState === 'loading') return false;

		tr.dataset.kfcClassicRow = '1';

		// A. 构造最左侧「新/锁/顶」新窗口打开列
		var threadHref = titleA.getAttribute('href') || '#';
		var lockDot = titDiv.querySelector('.k_lockdot');
		var statusMark = titDiv.querySelector('.k_statusmark');
		var statusTxt = statusMark ? statusMark.textContent.trim() : '';
		var openLabel = '新';
		var openClass = 'kfc-thr-open-a';
		var openTitle = '新窗口打开';
		if (statusTxt) {
			openLabel = statusTxt.charAt(0);
			openTitle = '新窗口打开（' + statusTxt + '）';
			if (statusTxt.indexOf('顶') !== -1) openClass += ' is-top';
			statusMark.classList.add('kfc-thr-moved-mark');
		} else if (lockDot) {
			openLabel = '锁';
			openClass += ' is-lock';
			openTitle = '新窗口打开（此帖已锁定）';
			lockDot.classList.add('kfc-thr-moved-mark');
		}
		var openTd = document.createElement('td');
		openTd.className = 'kfc-thr-open';
		var openA = document.createElement('a');
		openA.className = openClass;
		openA.href = threadHref;
		openA.target = '_blank';
		openA.rel = 'noopener';
		openA.title = openTitle;
		openA.textContent = openLabel;
		openTd.appendChild(openA);

		// B. 标题列
		origTitleTd.classList.add('kfc-thr-title');

		// C. 回复 / 阅读 双行统计列（从 title="回复 X · 阅读 Y" 提取阅读数还原旧版两行显示）
		origRepTd.classList.add('kfc-thr-stat');
		var repA = origRepTd.querySelector('.b_tit6 a');
		if (repA && !repA.querySelector('.kfc-thr-rep')) {
			var repCount = (repA.textContent || '').trim();
			var repTitle = repA.getAttribute('title') || '';
			var vm = repTitle.match(/阅读\s*(\d+)/);
			var viewCount = vm ? vm[1] : '';
			repA.textContent = '';
			var repSpan = document.createElement('span');
			repSpan.className = 'kfc-thr-rep';
			repSpan.textContent = repCount;
			repA.appendChild(repSpan);
			if (viewCount) {
				var viewSpan = document.createElement('span');
				viewSpan.className = 'kfc-thr-views';
				viewSpan.textContent = viewCount;
				repA.appendChild(viewSpan);
			}
			if (repTitle && repTitle.indexOf('末页') === -1) {
				repA.title = repTitle + '（点击直达末页）';
			}
		}

		// D. 右侧作者 / 时间双行融合列（保留高亮类，结合今日新帖粉色高亮与关注高亮）
		origAuthorTd.classList.add('kfc-thr-meta');
		origAuthorTd.style.textAlign = 'right';
		var authorBox = document.createElement('div');
		authorBox.className = 'kfc-thr-author';
		while (origAuthorTd.firstChild) {
			authorBox.appendChild(origAuthorTd.firstChild);
		}
		var timeBox = document.createElement('div');
		timeBox.className = 'kfc-thr-time';
		if (origTimeTd.classList.contains('kfc-kfol-today')) {
			timeBox.classList.add('kfc-kfol-today');
		}
		while (origTimeTd.firstChild) {
			timeBox.appendChild(origTimeTd.firstChild);
		}
		origAuthorTd.appendChild(authorBox);
		origAuthorTd.appendChild(timeBox);

		// E. 移除原第 4 列并在最左插入「新/锁/顶」列，总列数仍保持 4 列
		tr.removeChild(origTimeTd);
		tr.insertBefore(openTd, origTitleTd);
		return true;
	}

	function enhanceThreadRow(tr) {
		if (!tr) return;
		if (!isMobilePage && !restoreClassicThreadRow(tr)) return;
		if (!KFOL_ENABLED || tr.dataset.kfcTrDone === '1') return;
		// 需等待 4 列都已解析完毕
		if (tr.children.length < 4) return;
		var titDiv = tr.querySelector('.threadtit1');
		if (!titDiv) return;
		var a = titDiv.querySelector('a[href^="read.php"]');
		if (!a) return;
		tr.dataset.kfcTrDone = '1';
		var authorEl = tr.querySelector('.kfc-thr-author a') || tr.querySelector('td a.bl') || tr.querySelector('td:nth-child(3) a');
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
		if (author && kfolFollowUsers.indexOf(author) !== -1) {
			tr.classList.add('kfc-kfol-follow');
			if (!titDiv.querySelector('.kfc-kfol-follow-tag')) {
				var tfTag = document.createElement('span');
				tfTag.className = 'kfc-kfol-follow-tag';
				tfTag.textContent = '关注';
				a.insertAdjacentElement('afterend', tfTag);
			}
		}
		if (KFOL_CFG.highlightNewPost) {
			var timeEl = tr.querySelector('.kfc-thr-time') || tr.querySelector('td:nth-child(4)');
			if (timeEl && /(分钟|小时|秒|今天|今日)/.test(timeEl.textContent)) {
				timeEl.classList.add('kfc-kfol-today');
			}
		}
		if (KFOL_CFG.fastGotoThreadPage && !titDiv.querySelector('.kfc-kfol-tpages')) {
			var perPage = KFOL_CFG.perPageFloorNum || 20;
			var repEl = tr.querySelector('.kfc-thr-rep') || tr.querySelector('.b_tit6 a') || tr.querySelector('td:nth-child(2) a');
			var repNum = repEl ? parseInt(repEl.textContent.replace(/[^\d]/g, ''), 10) : 0;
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

	/* ---------- 手机版专属组件挂载与流式增强 ---------- */
	function mountMobileFastNav() {
		if (!isMobilePage) return;
		var topmenu = document.getElementById('topmenu');
		var navUl = document.querySelector('#topmenu .topmenuo1');
		var topThread = document.getElementById('top_thread');
		if (!topmenu || !navUl) return;

		// 如果关闭了内建助手或快捷导航，则在版块菜单内保留一个不占栏位的背景设置入口
		if (!KFOL_ENABLED || !KFOL_CFG.fastNavMenu) {
			if (topThread && !document.getElementById('kfc-m-bg-entry')) {
				var closeBtn = topThread.querySelector('.k_bkmclose');
				var bgA = document.createElement('a');
				bgA.id = 'kfc-m-bg-entry';
				bgA.href = 'javascript:;';
				bgA.textContent = '自定义背景';
				bgA.addEventListener('click', function (e) {
					e.preventDefault();
					topThread.style.display = 'none';
					openThemeDialog();
				});
				if (closeBtn) topThread.insertBefore(bgA, closeBtn);
				else topThread.appendChild(bgA);
				if (KFOL_ENABLED && !document.getElementById('kfc-m-cfg-entry')) {
					var cfgA = document.createElement('a');
					cfgA.id = 'kfc-m-cfg-entry';
					cfgA.href = 'javascript:;';
					cfgA.textContent = '助手设置';
					cfgA.addEventListener('click', function (e) {
						e.preventDefault();
						topThread.style.display = 'none';
						openKfolDialog();
					});
					if (closeBtn) topThread.insertBefore(cfgA, closeBtn);
					else topThread.appendChild(cfgA);
				}
			}
			return;
		}

		if (document.getElementById('kfc-m-fastnav-tab')) return;

		var tabLi = document.createElement('li');
		tabLi.id = 'kfc-m-fastnav-tab';
		tabLi.className = 'topmenuo3';
		tabLi.innerHTML = '<a href="javascript:;">快捷助手</a>';
		navUl.appendChild(tabLi);

		var drawer = document.createElement('div');
		drawer.id = 'kfc-m-drawer';
		drawer.className = 'kfc-m-drawer';
		drawer.innerHTML =
			'<div class="kfc-m-drawer-hd">快捷导航</div>' +
			'<a href="kf_growup.php">神秘奖励</a>' +
			'<a href="kf_lv200.php">每日进度</a>' +
			'<a href="kf_fw_1wkfb.php">自助评分</a>' +
			'<a href="kf_fw_ig_index.php">物品争夺</a>' +
			'<a href="fyg_sjcdwj.php?go=play&amp;xl=2" target="_blank">咕咕镇</a>' +
			'<a href="game2026_me.php">迎新档案</a>' +
			'<a href="kf_share.php">最新共享</a>' +
			'<a href="profile.php?action=favor">我的收藏</a>' +
			'<a href="message.php">短消息</a>' +
			'<a href="hack.php?H_name=bank">贡献转账</a>' +
			'<div class="kfc-m-drawer-hd">旧版插件与助手</div>' +
			'<button type="button" class="kfc-m-accent" id="kfc-m-act-bonus">领神秘奖励</button>' +
			'<button type="button" id="kfc-m-act-bg">自定义背景</button>' +
			'<button type="button" id="kfc-m-act-cfg">助手设置…</button>' +
			'<a href="javascript:;" class="kfc-m-close" id="kfc-m-drawer-close">关闭快捷菜单</a>';
		topmenu.appendChild(drawer);

		var tabLink = tabLi.querySelector('a');
		function closeDrawer() {
			drawer.classList.remove('kfc-open');
			tabLink.classList.remove('kfc-m-navon');
		}
		tabLink.addEventListener('click', function (e) {
			e.preventDefault();
			e.stopPropagation();
			if (topThread) topThread.style.display = 'none';
			var willOpen = !drawer.classList.contains('kfc-open');
			drawer.classList.toggle('kfc-open', willOpen);
			tabLink.classList.toggle('kfc-m-navon', willOpen);
		});
		// 点击原版「版块菜单」时自动收起快捷抽屉，避免两层重叠
		navUl.querySelectorAll('a[onclick*="top_thread"]').forEach(function (btn) {
			btn.addEventListener('click', closeDrawer);
		});
		drawer.querySelector('#kfc-m-drawer-close').addEventListener('click', function (e) {
			e.preventDefault();
			closeDrawer();
		});
		drawer.querySelector('#kfc-m-act-bonus').addEventListener('click', function () {
			closeDrawer();
			runDailyBonus(true);
		});
		drawer.querySelector('#kfc-m-act-bg').addEventListener('click', function () {
			closeDrawer();
			openThemeDialog();
		});
		drawer.querySelector('#kfc-m-act-cfg').addEventListener('click', function () {
			closeDrawer();
			openKfolDialog();
		});
		document.addEventListener('click', function (e) {
			if (!drawer.classList.contains('kfc-open')) return;
			if (!topmenu.contains(e.target)) closeDrawer();
		});
	}

	function enhanceMobileIndexRow(row) {
		if (!KFOL_ENABLED || !row || row.dataset.kfcMIdxDone === '1') return;
		var a = row.querySelector('a[href^="read.php"]');
		if (!a) return;
		row.dataset.kfcMIdxDone = '1';
		var meta = row.querySelector('.k_midx_m, .indexlbtit2_s');
		var title = (a.getAttribute('title') || a.textContent || '').toLowerCase();
		var metaText = meta ? meta.textContent.toLowerCase() : '';
		var uname = (a.getAttribute('uname') || '').trim().toLowerCase();
		if (uname && kfolBlockedUsers.indexOf(uname) !== -1) {
			row.classList.add('kfc-kfol-blocked');
			return;
		}
		if (metaText && kfolBlockedUsers.length) {
			for (var u = 0; u < kfolBlockedUsers.length; u++) {
				if (metaText.indexOf(kfolBlockedUsers[u]) !== -1) {
					row.classList.add('kfc-kfol-blocked');
					return;
				}
			}
		}
		for (var k = 0; k < kfolBlockedKws.length; k++) {
			if (title.indexOf(kfolBlockedKws[k]) !== -1) {
				row.classList.add('kfc-kfol-blocked');
				return;
			}
		}
		var isMobFollowed = (uname && kfolFollowUsers.indexOf(uname) !== -1);
		if (!isMobFollowed && metaText && kfolFollowUsers.length) {
			for (var fu = 0; fu < kfolFollowUsers.length; fu++) {
				if (metaText.indexOf(kfolFollowUsers[fu]) !== -1) {
					isMobFollowed = true;
					break;
				}
			}
		}
		if (isMobFollowed) {
			row.classList.add('kfc-kfol-follow');
			if (meta && !meta.querySelector('.kfc-kfol-follow-tag')) {
				var mfTag = document.createElement('span');
				mfTag.className = 'kfc-kfol-follow-tag';
				mfTag.textContent = '关注';
				meta.insertBefore(mfTag, meta.firstChild);
			}
		}
		if (KFOL_CFG.homeFastGotoEnd && !row.querySelector('.kfc-kfol-end')) {
			var href = a.getAttribute('href');
			var endA = document.createElement('a');
			endA.className = 'kfc-kfol-end';
			endA.href = href + '&page=e#a';
			endA.textContent = '末页';
			endA.title = '直达该帖最后一页';
			endA.addEventListener('click', function (e) { e.stopPropagation(); });
			if (meta) {
				meta.appendChild(endA);
			} else {
				var wrap = document.createElement('div');
				wrap.className = 'k_midx_m';
				wrap.appendChild(endA);
				row.appendChild(wrap);
			}
		}
	}

	function enhanceMobileThreadRow(row) {
		if (!KFOL_ENABLED || !row || row.dataset.kfcMTlDone === '1') return;
		var a = row.querySelector('.k_tl_tit a[href^="read.php"], a[href^="read.php"]');
		if (!a) return;
		row.dataset.kfcMTlDone = '1';
		var authorEl = row.querySelector('.k_tl_author');
		var author = authorEl ? authorEl.textContent.trim().toLowerCase() : '';
		var title = (a.textContent || '').toLowerCase();
		if (author && kfolBlockedUsers.indexOf(author) !== -1) {
			row.classList.add('kfc-kfol-blocked');
			return;
		}
		for (var k = 0; k < kfolBlockedKws.length; k++) {
			if (title.indexOf(kfolBlockedKws[k]) !== -1) {
				row.classList.add('kfc-kfol-blocked');
				return;
			}
		}
		if (author && kfolFollowUsers.indexOf(author) !== -1) {
			row.classList.add('kfc-kfol-follow');
			var mMeta = row.querySelector('.k_tl_meta');
			if (mMeta && !mMeta.querySelector('.kfc-kfol-follow-tag')) {
				var mtfTag = document.createElement('span');
				mtfTag.className = 'kfc-kfol-follow-tag';
				mtfTag.textContent = '关注';
				mMeta.insertBefore(mtfTag, mMeta.firstChild);
			}
		}
		if (KFOL_CFG.highlightNewPost) {
			var timeEl = row.querySelector('.k_tl_time');
			if (timeEl && /(分钟|小时|秒|今天|今日)/.test(timeEl.textContent)) {
				timeEl.classList.add('kfc-kfol-today');
			}
		}
		if (KFOL_CFG.fastGotoThreadPage && !row.querySelector('.kfc-kfol-tpages')) {
			var perPage = KFOL_CFG.perPageFloorNum || 20;
			var rpEl = row.querySelector('.k_tl_rp');
			var rpMatch = rpEl ? rpEl.textContent.match(/\d+/) : null;
			var repNum = rpMatch ? parseInt(rpMatch[0], 10) : 0;
			var totalPages = Math.floor(repNum / perPage) + 1;
			if (totalPages > 1) {
				var baseHref = a.getAttribute('href');
				var span = document.createElement('span');
				span.className = 'kfc-kfol-tpages';
				var maxShow = Math.min(totalPages, 4);
				var html = '';
				for (var p = 2; p <= maxShow; p++) {
					html += '<a href="' + baseHref + '&page=' + p + '">' + p + '</a>';
				}
				if (totalPages > 4) {
					html += '…<a href="' + baseHref + '&page=' + totalPages + '">' + totalPages + '</a>';
				}
				span.innerHTML = html;
				span.addEventListener('click', function (e) { e.stopPropagation(); });
				var meta = row.querySelector('.k_tl_meta');
				if (meta) meta.appendChild(span);
				else row.appendChild(span);
			}
		}
	}

	function mountMobileGotoFloorBox(headEl) {
		if (!KFOL_ENABLED || !KFOL_CFG.fastGotoFloor || !headEl || document.getElementById('kfc-m-goto')) return;
		var urlParams = new URLSearchParams(location.search);
		var tid = urlParams.get('tid') || '';
		var sf = urlParams.get('sf') || '';
		var perPageFloor = KFOL_CFG.perPageFloorNum || 20;
		var box = document.createElement('div');
		box.id = 'kfc-m-goto';
		box.className = 'kfc-m-goto';
		box.innerHTML = '<span>电梯直达</span><input type="number" inputmode="numeric" id="kfc-m-goto-inp" placeholder="楼层号"><button type="button" id="kfc-m-goto-btn">GO</button>';
		headEl.appendChild(box);
		var doGoto = function () {
			var fl = parseInt(box.querySelector('#kfc-m-goto-inp').value, 10);
			if (isNaN(fl) || fl < 0) return;
			var targetPage = Math.floor(fl / perPageFloor) + 1;
			location.href = 'read.php?tid=' + tid + '&page=' + targetPage + '&kfcfloor=' + fl + (sf ? '&sf=' + sf : '');
		};
		box.querySelector('#kfc-m-goto-btn').addEventListener('click', doGoto);
		box.querySelector('#kfc-m-goto-inp').addEventListener('keydown', function (e) {
			if (e.key === 'Enter') { e.preventDefault(); doGoto(); }
		});
	}

	/* 手机版小企鹅表情选择器（适配 2026-11 手机版快速回帖 .k_fp 与发帖页 .k_post / 遗留 #smiliebox） */
	var KF_PENGUIN_QUICK = [
		{ code: 57, name: '高兴' },
		{ code: 41, name: '大笑' },
		{ code: 44, name: '锤地' },
		{ code: 42, name: '不语' },
		{ code: 36, name: '喝茶' },
		{ code: 38, name: '睡觉' },
		{ code: 43, name: '受伤' }
	];
	var KF_PENGUIN_ALL = [
		46, 35, 36, 37, 38, 39, 40, 41,
		42, 43, 44, 45, 34, 47, 48, 49,
		50, 51, 52, 53, 54, 55, 56, 57,
		22, 11, 12, 13, 14, 15, 16, 17,
		18, 19, 20, 21, 10, 23, 24, 25,
		26, 27, 28, 29, 30, 31, 32, 33
	];

	function detectKfImgPath() {
		// 1. 优先从页面内联脚本读取 var imgpath（注意：头像使用另一组目录如 1795525637/upload/，绝不能匹配 /upload/！）
		var scripts = document.querySelectorAll('script:not([src])');
		for (var j = 0; j < scripts.length; j++) {
			var sm = (scripts[j].textContent || '').match(/\bimgpath\s*=\s*['"]([^'"]+)['"]/);
			if (sm && sm[1]) return sm[1].replace(/^\/+|\/+$/g, '');
		}
		// 2. 其次仅匹配页面已有的表情图路径 /post/smile/
		var imgs = document.querySelectorAll('img[src*="/post/smile/"]');
		for (var i = 0; i < imgs.length; i++) {
			var src = imgs[i].getAttribute('src') || '';
			var m = src.match(/(?:^|\/)([^\/]+)\/post\/smile\//);
			if (m && m[1]) return m[1];
		}
		// 3. 兜底 window.imgpath（非沙箱环境）与当前站内默认目录
		try {
			if (typeof window.imgpath === 'string' && window.imgpath) return window.imgpath.replace(/^\/+|\/+$/g, '');
		} catch (e) {}
		return '1795525237';
	}

	function penguinImgSrc(imgPath, code) {
		var n = code - 9;
		var clean = String(imgPath || '1795525237').replace(/^\/+|\/+$/g, '');
		var prefix = /^https?:\/\//i.test(clean) ? clean : '/' + clean;
		return prefix + '/post/smile/em/em' + (n < 10 ? '0' + n : '' + n) + '.gif';
	}

	function insertSmileToTextarea(ta, code) {
		if (!ta) return;
		var tag = ' [s:' + code + '] ';
		var start = typeof ta.selectionStart === 'number' ? ta.selectionStart : ta.value.length;
		var end = typeof ta.selectionEnd === 'number' ? ta.selectionEnd : ta.value.length;
		ta.value = ta.value.slice(0, start) + tag + ta.value.slice(end);
		ta.focus();
		var pos = start + tag.length;
		try { ta.setSelectionRange(pos, pos); } catch (e) {}
		try { ta.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
	}

	function createPenguinBtn(imgPath, code, label) {
		var btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'kfc-m-emoji-btn';
		btn.dataset.smileCode = String(code);
		btn.title = (label ? label + ' ' : '') + '[s:' + code + ']';
		var img = document.createElement('img');
		img.src = penguinImgSrc(imgPath, code);
		img.alt = label || ('[s:' + code + ']');
		img.onerror = function () {
			if (!img.dataset.retried && imgPath !== '1795525237') {
				img.dataset.retried = '1';
				img.src = penguinImgSrc('1795525237', code);
				return;
			}
			btn.textContent = label || ('s:' + code);
		};
		btn.appendChild(img);
		return btn;
	}

	function mountMobilePenguinPicker() {
		if (!isMobilePage) return;
		var path = location.pathname;
		if (path !== '/read.php' && path !== '/post.php') return;

		var imgPath = detectKfImgPath();

		// 情况 1：页面已有遗留 #smiliebox（如旧版 post.php），修复移动端点击插入并将“[更多]”改为原位展开全部 48 个小企鹅表情
		var smilieBox = document.getElementById('smiliebox');
		var mainTa = document.querySelector('textarea[name="atc_content"]');
		if (smilieBox && mainTa && smilieBox.dataset.kfcEmojiFixed !== '1') {
			smilieBox.dataset.kfcEmojiFixed = '1';
			smilieBox.addEventListener('click', function (e) {
				var img = e.target && e.target.closest ? e.target.closest('img') : null;
				if (!img) return;
				var oc = img.getAttribute('onclick') || '';
				var m = oc.match(/addsmile\((\d+)\)/);
				if (m) {
					e.preventDefault();
					e.stopPropagation();
					insertSmileToTextarea(mainTa, m[1]);
				}
			}, true);

			var moreLink = smilieBox.querySelector('#td_face');
			if (moreLink) {
				var inlineGrid = document.createElement('div');
				inlineGrid.className = 'kfc-m-emoji-grid';
				KF_PENGUIN_ALL.forEach(function (code) {
					inlineGrid.appendChild(createPenguinBtn(imgPath, code, ''));
				});
				inlineGrid.addEventListener('click', function (e) {
					var btn = e.target && e.target.closest ? e.target.closest('.kfc-m-emoji-btn') : null;
					if (btn && btn.dataset.smileCode) {
						e.preventDefault();
						insertSmileToTextarea(mainTa, btn.dataset.smileCode);
					}
				});
				smilieBox.appendChild(inlineGrid);

				moreLink.removeAttribute('onclick');
				moreLink.addEventListener('click', function (e) {
					e.preventDefault();
					e.stopPropagation();
					var opened = inlineGrid.classList.toggle('kfc-open');
					moreLink.textContent = opened ? '[收起]' : '[更多]';
				}, true);
			}
			return;
		}

		// 情况 2：新版手机快速回帖（.k_fp）与新版手机发帖页（.k_post / .k_ed_bar）无小企鹅表情选择器，直接在输入框上方挂载触控友好的小企鹅表情条
		document.querySelectorAll('textarea[name="atc_content"]').forEach(function (ta) {
			if (ta.dataset.kfcEmojiMounted === '1') return;
			ta.dataset.kfcEmojiMounted = '1';

			var box = document.createElement('div');
			box.className = 'kfc-m-emoji-box';

			var bar = document.createElement('div');
			bar.className = 'kfc-m-emoji-bar';
			var lbl = document.createElement('span');
			lbl.className = 'kfc-m-emoji-lbl';
			lbl.textContent = '表情';
			bar.appendChild(lbl);

			KF_PENGUIN_QUICK.forEach(function (item) {
				bar.appendChild(createPenguinBtn(imgPath, item.code, item.name));
			});

			var moreBtn = document.createElement('button');
			moreBtn.type = 'button';
			moreBtn.className = 'kfc-m-emoji-more';
			moreBtn.textContent = '全部 ▾';
			bar.appendChild(moreBtn);
			box.appendChild(bar);

			var grid = document.createElement('div');
			grid.className = 'kfc-m-emoji-grid';
			var gridBuilt = false;
			box.appendChild(grid);

			moreBtn.addEventListener('click', function (e) {
				e.preventDefault();
				if (!gridBuilt) {
					gridBuilt = true;
					KF_PENGUIN_ALL.forEach(function (code) {
						grid.appendChild(createPenguinBtn(imgPath, code, ''));
					});
				}
				var opened = grid.classList.toggle('kfc-open');
				moreBtn.textContent = opened ? '收起 ▴' : '全部 ▾';
			});

			box.addEventListener('click', function (e) {
				var btn = e.target && e.target.closest ? e.target.closest('.kfc-m-emoji-btn') : null;
				if (btn && btn.dataset.smileCode) {
					e.preventDefault();
					insertSmileToTextarea(ta, btn.dataset.smileCode);
				}
			});

			// 若页面编辑器工具栏已有「表情」按钮（data-act="emoji" / showDefault），同步联动展开内联小企鹅面板
			var form = ta.closest('form') || document;
			form.querySelectorAll('[data-act="emoji"], [onclick*="showDefault"]').forEach(function (eb) {
				if (eb.dataset.kfcEmojiHooked === '1') return;
				eb.dataset.kfcEmojiHooked = '1';
				eb.addEventListener('click', function (e) {
					e.preventDefault();
					e.stopPropagation();
					moreBtn.click();
				}, true);
			});

			ta.parentNode.insertBefore(box, ta);
		});
	}

	function initMobileKFOnline(user, path, blockedUsers, blockedKws, followUsers, memoMap) {
		// 1. 顶部快捷助手抽屉（兜底补齐）& 退出登录二次确认
		mountMobileFastNav();
		var mQuitLink = document.querySelector('#top_thread a[href^="login.php?action=quit"]');
		if (mQuitLink && mQuitLink.dataset.kfcQuitBound !== '1') {
			mQuitLink.dataset.kfcQuitBound = '1';
			mQuitLink.addEventListener('click', function (e) {
				if (!confirm('是否退出账号？')) e.preventDefault();
			});
		}

		// 2. 首页（直达末页 + 屏蔽）
		if (path === '/' || path === '/index.php') {
			document.querySelectorAll('.k_midx, li.indexlbtit2').forEach(enhanceMobileIndexRow);
		}

		// 3. 版块列表页（今日新帖高亮 + 快捷页码 + 屏蔽）
		if (path === '/thread.php') {
			document.querySelectorAll('.k_tl_row').forEach(enhanceMobileThreadRow);
		}

		// 4. 搜索结果页（关键词/用户屏蔽）
		if (path === '/search.php') {
			document.querySelectorAll('.k_sres_row').forEach(function (row) {
				var tEl = row.querySelector('.k_sres_t');
				var title = tEl ? tEl.textContent.toLowerCase() : '';
				for (var k = 0; k < blockedKws.length; k++) {
					if (title.indexOf(blockedKws[k]) !== -1) {
						row.classList.add('kfc-kfol-blocked');
						return;
					}
				}
			});
		}

		// 5. 手机版帖子阅读页（read.php 2026-11 新版手机 DOM 完整适配）
		if (path === '/read.php') {
			var urlParams = new URLSearchParams(location.search);
			var tid = urlParams.get('tid') || '';
			var sf = urlParams.get('sf') || '';

			if (KFOL_CFG.fastGotoFloor) {
				mountMobileGotoFloorBox(document.querySelector('.k_read_head'));
				var targetFloorParam = urlParams.get('kfcfloor');
				if (targetFloorParam !== null) {
					var wantLabel = targetFloorParam === '0' ? '楼主' : (targetFloorParam + '楼');
					document.querySelectorAll('.k_read_floor').forEach(function (flEl) {
						var louEl = flEl.querySelector('.k_read_lou');
						if (louEl && louEl.textContent.trim().indexOf(wantLabel) === 0) {
							flEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
							flEl.classList.add('kfc-kfol-follow');
						}
					});
				}
			}

			var mqList = [];
			var mqBar = null;
			if (KFOL_CFG.multiQuote) {
				mqBar = document.createElement('div');
				mqBar.className = 'kfc-kfol-mqbar';
				mqBar.innerHTML = '<span id="kfc-mq-cnt">已选 0 楼</span>' +
					'<span>' +
						'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-mq-insert">插入引用</button> ' +
						'<button type="button" class="kfc-mini-btn" id="kfc-mq-clear">清空</button>' +
					'</span>';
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
					} else {
						copyTextSafe(quotes, '当前页无快速回复框，已将 ' + mqList.length + ' 条引用复制到剪贴板。');
					}
				});
			}

			document.querySelectorAll('.k_read_floor').forEach(function (floorEl, idx) {
				restoreMobileFloorColor(floorEl);
				var unameEl = floorEl.querySelector('.k_read_uname a, a.k_read_uname, .k_read_uname');
				var uidLink = floorEl.querySelector('.k_read_user a[href*="uid="]');
				var authorName = unameEl ? unameEl.textContent.trim() : '';
				var authorLower = authorName.toLowerCase();

				if (authorLower && blockedUsers.indexOf(authorLower) !== -1) {
					floorEl.classList.add('kfc-kfol-blocked');
					return;
				}
				if (authorLower && followUsers.indexOf(authorLower) !== -1) {
					floorEl.classList.add('kfc-kfol-follow');
					if (unameEl && !floorEl.querySelector('.kfc-kfol-follow-tag')) {
						var mFlTag = document.createElement('span');
						mFlTag.className = 'kfc-kfol-follow-tag';
						mFlTag.textContent = '已关注';
						unameEl.parentNode.appendChild(mFlTag);
					}
				}
				if (KFOL_CFG.customMySmColor && (
					(user.uid && uidLink && (uidLink.getAttribute('href') || '').indexOf('uid=' + user.uid) !== -1) ||
					(user.name && authorName && authorName === user.name)
				)) {
					floorEl.style.setProperty('--kfc-floor-color', KFOL_CFG.customMySmColor);
				}
				if (authorName && memoMap[authorName] && unameEl && !floorEl.querySelector('.kfc-kfol-memo')) {
					var memoEl = document.createElement('span');
					memoEl.className = 'kfc-kfol-memo';
					memoEl.textContent = memoMap[authorName];
					unameEl.parentNode.appendChild(memoEl);
				}

				var barEl = floorEl.querySelector('.k_read_bar');
				var louEl = floorEl.querySelector('.k_read_lou');
				var floorLabel = louEl ? louEl.textContent.trim() : ((idx === 0 ? '楼主' : (idx + '楼')));

				// 提取楼层 pid（兼容 id="pid..."、锚点与菜单链接）
				var pidAttr = (floorEl.id || '').replace(/^pid/, '');
				if (!/^\d+$/.test(pidAttr)) {
					var pidNode = floorEl.querySelector('[id^="pid"]');
					if (pidNode) pidAttr = (pidNode.id || '').replace(/^pid/, '');
				}
				if (!/^\d+$/.test(pidAttr)) {
					var pidLink = floorEl.querySelector('a[href*="pid="]');
					if (pidLink) {
						var pm = (pidLink.getAttribute('href') || '').match(/[?&](?:s?pid)=(\d+)/i);
						if (pm) pidAttr = pm[1];
					}
				}

				// 点击楼层号复制直达链接
				if (KFOL_CFG.floorGotoLink && louEl && !louEl.querySelector('.kfc-kfol-floorlink') && pidAttr && /^\d+$/.test(pidAttr)) {
					var directUrl = location.origin + '/read.php?tid=' + tid + '&spid=' + pidAttr + (sf ? '&sf=' + sf : '');
					var linkA = document.createElement('a');
					linkA.className = 'kfc-kfol-floorlink';
					linkA.href = directUrl;
					linkA.textContent = floorLabel;
					linkA.title = '点击复制本楼直达链接';
					linkA.addEventListener('click', function (e) {
						e.preventDefault();
						copyTextSafe(directUrl, '已复制 ' + floorLabel + ' 直达链接');
					});
					louEl.textContent = '';
					louEl.appendChild(linkA);
				}

				// 多重引用勾选框
				if (KFOL_CFG.multiQuote && barEl && !barEl.querySelector('.kfc-kfol-mq-chk')) {
					var mqLbl = document.createElement('label');
					mqLbl.className = 'kfc-kfol-mq-chk';
					mqLbl.innerHTML = '<input type="checkbox">多引';
					var chk = mqLbl.querySelector('input');
					chk.addEventListener('change', function () {
						var fid = floorEl.id || ('mfl_' + idx + '_' + floorLabel);
						if (chk.checked) {
							var contentEl = floorEl.querySelector('.k_read_content, .tpc_content');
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
					var opBtn = barEl.querySelector('.k_read_opbtn');
					if (opBtn) barEl.insertBefore(mqLbl, opBtn);
					else barEl.appendChild(mqLbl);
				}

				var contentWrap = floorEl.querySelector('.k_read_content, .tpc_content') || floorEl;

				// 代码块一键复制
				if (KFOL_CFG.copyCodeLink) {
					contentWrap.querySelectorAll('fieldset > legend').forEach(function (lg) {
						if (/copy code/i.test(lg.textContent) && !lg.querySelector('.kfc-kfol-copycode')) {
							var cpBtn = document.createElement('a');
							cpBtn.className = 'kfc-kfol-copycode';
							cpBtn.href = 'javascript:;';
							cpBtn.textContent = '复制代码';
							cpBtn.addEventListener('click', function (e) {
								e.preventDefault();
								var fs = lg.parentNode;
								var codeText = fs.innerText.replace(lg.innerText, '').trim();
								copyTextSafe(codeText, '代码已复制到剪贴板');
							});
							lg.appendChild(cpBtn);
						}
					});
				}

				// 自动展开“请手动点击打开本图片”链接
				if (KFOL_CFG.autoReplaceManualImg) {
					contentWrap.querySelectorAll('a[href]').forEach(function (a) {
						if (a.textContent.indexOf('请手动点击打开本图片') !== -1) {
							var img = document.createElement('img');
							img.src = a.href;
							img.style.maxWidth = '100%';
							img.title = '由 KFOnline 助手自动展开，点击查看原图';
							img.addEventListener('click', function () { window.open(a.href, '_blank'); });
							a.parentNode.replaceChild(img, a);
						}
					});
				}

				// 统一站内其它绯月域名链接
				if (KFOL_CFG.modifyOtherDomain) {
					var domainRe = /https?:\/\/(bbs\.|www\.)?(2dkf|9moe|kfgal|ddgal|9gal|99gal|2dgal|kfacg|ikfol|fygal|bakabbs|365gal|365galgame|kforz|kfmax|9shenmi|kfpromax|9dkf)\.com/gi;
					contentWrap.querySelectorAll('a[href]').forEach(function (a) {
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
									var freshList = doc.querySelectorAll('.k_read_floor');
									var fresh = (floorEl.id && doc.getElementById(floorEl.id)) || freshList[idx] || null;
									var freshContent = fresh ? fresh.querySelector('.k_read_content, .tpc_content') : null;
									var curContent = floorEl.querySelector('.k_read_content, .tpc_content');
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
	}

	/* 用户资料页（profile.php?action=show）一键屏蔽 / 关注 / 备注（电脑版 + 手机版） */
	function toggleUserInCfgList(key, username) {
		KFOL_CFG = loadKfolCfg();
		var list = parseList(KFOL_CFG[key]);
		var lower = username.toLowerCase();
		var exists = false;
		var next = [];
		for (var i = 0; i < list.length; i++) {
			if (list[i].toLowerCase() === lower) {
				exists = true;
			} else {
				next.push(list[i]);
			}
		}
		if (!exists) next.push(username);
		KFOL_CFG[key] = next.join(', ');
		saveKfolCfg(KFOL_CFG);
		kfolBlockedUsers = parseList(KFOL_CFG.blockUsers).map(function (s) { return s.toLowerCase(); });
		kfolFollowUsers = parseList(KFOL_CFG.followUsers).map(function (s) { return s.toLowerCase(); });
		return !exists;
	}

	function setUserMemoInCfg(username, memoText) {
		KFOL_CFG = loadKfolCfg();
		var map = parseMemoMap(KFOL_CFG.userMemos);
		var clean = String(memoText || '').trim();
		if (clean) {
			map[username] = clean;
		} else {
			delete map[username];
		}
		var lines = [];
		Object.keys(map).forEach(function (k) {
			if (k && map[k]) lines.push(k + '=' + map[k]);
		});
		KFOL_CFG.userMemos = lines.join('\n');
		saveKfolCfg(KFOL_CFG);
		return clean;
	}

	function extractProfileUsername(nameEl) {
		if (!nameEl) return '';
		var clone = nameEl.cloneNode(true);
		clone.querySelectorAll('.k_prf_badge, .k_prof_mark, .kfc-kfol-memo, .kfc-prf-tag-blocked, .kfc-prf-tag-followed').forEach(function (n) {
			n.remove();
		});
		return (clone.textContent || '').replace(/\s+/g, ' ').trim();
	}

	function restoreClassicProfile(card) {
		if (isMobilePage || !card || card.dataset.kfcClassicPrf === '1') return;
		var nameEl = card.querySelector('.k_prf_name');
		var opsEl = card.querySelector('.k_prf_ops');
		if (!nameEl || !opsEl) return;
		card.dataset.kfcClassicPrf = '1';

		var targetName = extractProfileUsername(nameEl);
		var badgeEl = nameEl.querySelector('.k_prf_badge');
		var badgeText = badgeEl ? badgeEl.textContent.trim() : '';
		var metaEl = card.querySelector('.k_prf_meta');
		var metaRaw = metaEl ? metaEl.textContent : '';
		var banEl = card.querySelector('.k_prf_ban');
		var avatarImg = card.querySelector('.k_prf_avatar img');
		var signEl = card.querySelector('.k_prf_sign');

		var uidVal = '';
		var regVal = '';
		var onlineVal = '';
		var mUid = metaRaw.match(/数字序列[：:]\s*([^\s·]+)/);
		if (mUid) uidVal = mUid[1].trim();
		var mReg = metaRaw.match(/注册时间[：:]\s*([^\s·]+)/);
		if (mReg) regVal = mReg[1].trim();
		var mOn = metaRaw.match(/在线时间[：:]\s*([^·]+)/);
		if (mOn) onlineVal = mOn[1].trim();

		var gridMap = {};
		var extraRows = [];
		card.querySelectorAll('.k_prf_grid .k_prf_item').forEach(function (it) {
			var kEl = it.querySelector('span');
			var vEl = it.querySelector('b');
			var k = kEl ? kEl.textContent.replace(/[：:]\s*$/, '').trim() : '';
			var v = vEl ? vEl.textContent.trim() : '';
			if (!k) return;
			if (!gridMap[k]) gridMap[k] = v;
			else extraRows.push([k, v]);
		});

		var orderedKeys = ['发帖数量', '神秘等级', '神秘系数', '论坛货币', '贡献数值'];
		var rows = [];
		if (targetName) rows.push(['用户名称', targetName, false]);
		if (uidVal) rows.push(['数字序列', uidVal, false]);
		if (badgeText) rows.push(['会员等级', badgeText, false]);
		orderedKeys.forEach(function (k) {
			if (gridMap[k] != null && gridMap[k] !== '') {
				rows.push([k, gridMap[k], false]);
				delete gridMap[k];
			}
		});
		if (regVal) rows.push(['注册时间', regVal, true]);
		if (onlineVal) rows.push(['在线时间', onlineVal, false]);
		if (gridMap['日均发帖']) {
			rows.push(['日均发帖', gridMap['日均发帖'], false]);
			delete gridMap['日均发帖'];
		}
		Object.keys(gridMap).forEach(function (k) {
			if (gridMap[k]) rows.push([k, gridMap[k], false]);
		});
		extraRows.forEach(function (pair) {
			if (pair[1]) rows.push([pair[0], pair[1], false]);
		});

		// 清空并重排为经典三栏（保留原 nameEl / opsEl / signEl 节点供后续按钮挂载与兼容）
		card.classList.add('kfc-classic-prf');
		nameEl.textContent = targetName;
		card.innerHTML = '';

		var titleDiv = document.createElement('div');
		titleDiv.className = 'kfc-prf-title';
		titleDiv.appendChild(nameEl);
		var subTit = document.createElement('span');
		subTit.textContent = '详细信息';
		titleDiv.appendChild(subTit);
		card.appendChild(titleDiv);

		var cols = document.createElement('div');
		cols.className = 'kfc-prf-cols';

		// 左栏：自定义头像（默认 none.gif 不占位）+ 经典方括号操作链接
		var col1 = document.createElement('div');
		col1.className = 'kfc-prf-col1';
		if (avatarImg && avatarImg.getAttribute('src') && !/\/face\/none\.(?:gif|png|jpg)/i.test(avatarImg.getAttribute('src'))) {
			var avWrap = document.createElement('div');
			avWrap.className = 'kfc-prf-avatar';
			avWrap.appendChild(avatarImg);
			col1.appendChild(avWrap);
		}
		col1.appendChild(opsEl);
		cols.appendChild(col1);

		// 中栏：原版纯文本纵向信息列表
		var col2 = document.createElement('div');
		col2.className = 'kfc-prf-col2';
		rows.forEach(function (r) {
			var row = document.createElement('div');
			row.className = 'kfc-prf-row';
			var kSpan = document.createElement('span');
			kSpan.className = 'kfc-prf-row-k';
			kSpan.textContent = r[0] + ':';
			var vSpan = document.createElement('span');
			vSpan.className = 'kfc-prf-row-v' + (r[2] ? ' kfc-prf-red' : '');
			vSpan.textContent = r[1];
			row.appendChild(kSpan);
			row.appendChild(vSpan);
			col2.appendChild(row);
		});
		if (banEl) col2.appendChild(banEl);
		cols.appendChild(col2);

		// 右栏：个性签名
		var col3 = document.createElement('div');
		col3.className = 'kfc-prf-col3';
		var signLbl = document.createElement('div');
		signLbl.className = 'kfc-prf-sign-lbl';
		signLbl.textContent = '个性签名:';
		col3.appendChild(signLbl);
		if (signEl) {
			col3.appendChild(signEl);
		}
		cols.appendChild(col3);

		card.appendChild(cols);
	}

	function mountProfileUserActions(user) {
		if (!KFOL_ENABLED || location.pathname !== '/profile.php') return;
		var isMob = isMobilePage;
		var card = isMob ? document.querySelector('.k_prof') : document.querySelector('.k_prf');
		if (!card || card.dataset.kfcPrfMounted === '1') return;
		if (!isMob) restoreClassicProfile(card);

		var nameEl = card.querySelector(isMob ? '.k_prof_name' : '.k_prf_name');
		var opsEl = card.querySelector(isMob ? '.k_prof_acts' : '.k_prf_ops');
		if (!nameEl || !opsEl) return;

		var targetName = extractProfileUsername(nameEl);
		if (!targetName) return;

		var urlParams = new URLSearchParams(location.search);
		var targetUid = urlParams.get('uid') || '';
		if (!targetUid) {
			var msgLink = opsEl.querySelector('a[href*="touid="], a[href*="authorid="]');
			if (msgLink) {
				var m = (msgLink.getAttribute('href') || '').match(/(?:touid|authorid)=(\d+)/);
				if (m) targetUid = m[1];
			}
		}
		// 本人资料页不显示屏蔽/关注按钮，避免误屏蔽自己
		var isSelf = (user.uid && targetUid && user.uid === targetUid) ||
			(user.name && targetName.toLowerCase() === user.name.toLowerCase());
		if (isSelf) return;

		card.dataset.kfcPrfMounted = '1';
		var btnCls = isMob ? 'k_prof_act' : 'k_prf_btn';

		var blockBtn = document.createElement('button');
		blockBtn.type = 'button';
		blockBtn.className = btnCls + ' kfc-prf-act';

		var followBtn = document.createElement('button');
		followBtn.type = 'button';
		followBtn.className = btnCls + ' kfc-prf-act';

		var memoBtn = document.createElement('button');
		memoBtn.type = 'button';
		memoBtn.className = btnCls + ' kfc-prf-act';

		function syncState() {
			var blocked = parseList(KFOL_CFG.blockUsers).some(function (u) { return u.toLowerCase() === targetName.toLowerCase(); });
			var followed = parseList(KFOL_CFG.followUsers).some(function (u) { return u.toLowerCase() === targetName.toLowerCase(); });
			var curMemo = parseMemoMap(KFOL_CFG.userMemos)[targetName] || '';

			blockBtn.textContent = blocked ? '取消屏蔽' : '屏蔽用户';
			blockBtn.title = blocked ? '从 KFOnline 助手黑名单中移除该用户' : '加入 KFOnline 助手屏蔽黑名单（隐藏其主题与回帖）';
			blockBtn.classList.toggle('kfc-prf-blocked', blocked);

			followBtn.textContent = followed ? '取消关注' : '关注用户';
			followBtn.title = followed ? '取消关注高亮该用户' : '加入关注列表（首页、版块与帖子页均高亮显示）';
			followBtn.classList.toggle('kfc-prf-followed', followed);

			memoBtn.textContent = curMemo ? (isMob ? '改备注' : '修改备注') : (isMob ? '设备注' : '添加备注');
			memoBtn.title = curMemo ? ('当前备注：' + curMemo + '（点击修改或清空）') : '为该用户设置本地备注（帖子页用户名旁显示）';

			// 更新用户名旁的即时状态徽章
			nameEl.querySelectorAll('.kfc-prf-tag-blocked, .kfc-prf-tag-followed, .kfc-kfol-memo').forEach(function (n) { n.remove(); });
			if (blocked) {
				var bt = document.createElement('span');
				bt.className = 'kfc-prf-tag-blocked';
				bt.textContent = '已屏蔽';
				nameEl.appendChild(bt);
			}
			if (followed) {
				var ft = document.createElement('span');
				ft.className = 'kfc-prf-tag-followed';
				ft.textContent = '已关注';
				nameEl.appendChild(ft);
			}
			if (curMemo) {
				var mt = document.createElement('span');
				mt.className = 'kfc-kfol-memo';
				mt.textContent = curMemo;
				mt.title = '用户备注：' + curMemo;
				nameEl.appendChild(mt);
			}
		}

		blockBtn.addEventListener('click', function () {
			var added = toggleUserInCfgList('blockUsers', targetName);
			syncState();
			showToast(added
				? ('已将「' + targetName + '」加入屏蔽黑名单，其主题和回帖将被隐藏。')
				: ('已将「' + targetName + '」移出屏蔽黑名单。')
			);
		});

		followBtn.addEventListener('click', function () {
			var added = toggleUserInCfgList('followUsers', targetName);
			syncState();
			showToast(added
				? ('已关注「' + targetName + '」，首页、版块与帖子页将高亮其内容。')
				: ('已取消关注「' + targetName + '」。')
			);
		});

		memoBtn.addEventListener('click', function () {
			var cur = parseMemoMap(KFOL_CFG.userMemos)[targetName] || '';
			var input = prompt('请输入「' + targetName + '」的用户备注（留空确定可清除备注）：', cur);
			if (input === null) return;
			var saved = setUserMemoInCfg(targetName, input);
			syncState();
			showToast(saved
				? ('已保存「' + targetName + '」的备注：' + saved)
				: ('已清除「' + targetName + '」的备注。')
			);
		});

		opsEl.appendChild(followBtn);
		opsEl.appendChild(blockBtn);
		opsEl.appendChild(memoBtn);
		syncState();
	}

	function initKFOnline() {
		if (!KFOL_ENABLED || kfolInitialized) return;
		kfolInitialized = true;

		var user = getCurrentUserInfo();
		var path = location.pathname;
		var blockedUsers = parseList(KFOL_CFG.blockUsers).map(function (s) { return s.toLowerCase(); });
		var blockedKws = parseList(KFOL_CFG.blockKeywords).map(function (s) { return s.toLowerCase(); });
		var followUsers = parseList(KFOL_CFG.followUsers).map(function (s) { return s.toLowerCase(); });
		var memoMap = parseMemoMap(KFOL_CFG.userMemos);

		// 用户资料页一键屏蔽 / 关注 / 备注（电脑版与手机版通用）
		if (path === '/profile.php') {
			mountProfileUserActions(user);
		}

		// 解除少于2字搜索限制（支持单字/短词搜索，电脑版与手机版通用）
		document.querySelectorAll('form[action^="search.php"]').forEach(function (form) {
			form.addEventListener('submit', function () {
				var kw = form.querySelector('input[name="keyword"]');
				if (kw && kw.value.trim().length === 1) {
					kw.value = kw.value.trim() + ' ';
				}
			});
		});

		if (isMobilePage) {
			initMobileKFOnline(user, path, blockedUsers, blockedKws, followUsers, memoMap);
		} else {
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
						} else {
							copyTextSafe(quotes, '当前页无快速回复框，已将 ' + mqList.length + ' 条引用复制到剪贴板。');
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
						if (uidLink && !floorEl.querySelector('.kfc-kfol-follow-tag')) {
							var flTag = document.createElement('span');
							flTag.className = 'kfc-kfol-follow-tag';
							flTag.textContent = '已关注';
							uidLink.parentNode.appendChild(flTag);
						}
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
								copyTextSafe(directUrl, '已复制 ' + floorLabel + ' 直达链接');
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
									copyTextSafe(codeText, '代码已复制到剪贴板');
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
		}

		// 9. 撰写回复/发帖时防误关页面（电脑版与手机版通用）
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

		// 10. 自动领取每日神秘奖励（如用户在助手设置中手动开启，电脑版与手机版通用）
		if (KFOL_CFG.autoDailyBonus && user.loggedIn && (path === '/' || path === '/index.php')) {
			runDailyBonus(false);
		}

		// 11. 争夺奖励「我的物品」盒子批量打开（kf_fw_ig_mybp.php）
		if (KFOL_CFG.batchOpenBox && path === '/kf_fw_ig_mybp.php') {
			initMyBpBatchOpen();
		}
	}

	function extractMyBpSafeId() {
		var scripts = document.scripts || [];
		for (var i = 0; i < scripts.length; i++) {
			var txt = scripts[i].textContent || '';
			if (!txt) continue;
			var m1 = txt.match(/kf_fw_ig_mybpdt\.php[\s\S]{0,240}?safeid=([a-zA-Z0-9]+)/);
			if (m1) return m1[1];
		}
		for (var j = 0; j < scripts.length; j++) {
			var txt2 = scripts[j].textContent || '';
			var m2 = txt2.match(/safeid=([a-zA-Z0-9]+)/);
			if (m2) return m2[1];
		}
		var safeLink = document.querySelector('a[href*="safeid="]');
		if (safeLink) {
			var m3 = (safeLink.getAttribute('href') || '').match(/[?&]safeid=([a-zA-Z0-9]+)/);
			if (m3) return m3[1];
		}
		return '';
	}

	function parsePlainText(htmlStr) {
		try {
			var doc = new DOMParser().parseFromString(String(htmlStr || ''), 'text/html');
			return ((doc.body && doc.body.textContent) || '').replace(/\s+/g, ' ').trim();
		} catch (e) {
			return String(htmlStr || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
		}
	}

	function initMyBpBatchOpen() {
		var dkhzLinks = document.querySelectorAll('a[onclick*="dkhz("]');
		if (!dkhzLinks || !dkhzLinks.length) return;
		var boxTable = dkhzLinks[0].closest('table');
		if (!boxTable || boxTable.dataset.kfcBatchInit === '1') return;
		boxTable.dataset.kfcBatchInit = '1';

		var boxTextEl = document.getElementById('boxtext');
		var entries = {};
		var actButtons = [];

		dkhzLinks.forEach(function (link) {
			var oc = link.getAttribute('onclick') || '';
			var m = oc.match(/dkhz\(\s*['"]?(\d+)['"]?\s*\)/);
			if (!m) return;
			var hzlv = m[1];
			var td = link.closest('td');
			if (!td || !td.parentElement) return;
			var actionRow = td.parentElement;
			var countRow = actionRow.previousElementSibling;
			var countCell = (countRow && countRow.cells) ? countRow.cells[td.cellIndex] : null;
			var countSpan = null;
			var label = '盒子#' + hzlv;
			if (countCell) {
				var spans = countCell.querySelectorAll('span');
				if (spans.length >= 1 && spans[0].textContent.trim()) {
					label = spans[0].textContent.trim() + '盒子';
				}
				for (var s = 0; s < spans.length; s++) {
					if (/^\s*\d+\s*$/.test(spans[s].textContent || '')) {
						countSpan = spans[s];
						break;
					}
				}
			}

			var entry = { id: hzlv, label: label, countCell: countCell, countSpan: countSpan, td: td };
			entries[hzlv] = entry;

			var sep1 = document.createElement('span');
			sep1.className = 'kfc-box-sep';
			sep1.textContent = '|';

			var customBtn = document.createElement('a');
			customBtn.href = 'javascript:;';
			customBtn.className = 'kfc-box-act';
			customBtn.dataset.kfcBoxId = hzlv;
			customBtn.dataset.kfcBoxMode = 'custom';
			customBtn.textContent = '批量';
			customBtn.title = '按下方「批量数量」连续打开' + label;

			var sep2 = document.createElement('span');
			sep2.className = 'kfc-box-sep';
			sep2.textContent = '|';

			var allBtn = document.createElement('a');
			allBtn.href = 'javascript:;';
			allBtn.className = 'kfc-box-act kfc-box-all';
			allBtn.dataset.kfcBoxId = hzlv;
			allBtn.dataset.kfcBoxMode = 'all';
			allBtn.textContent = '全开';
			allBtn.title = '依次打开当前全部' + label;

			td.appendChild(sep1);
			td.appendChild(customBtn);
			td.appendChild(sep2);
			td.appendChild(allBtn);
			actButtons.push(customBtn, allBtn);
		});

		if (!actButtons.length) return;

		// 在 #boxtext 所在行之前插入批量开盒控制栏
		var barRow = document.createElement('tr');
		barRow.id = 'kfc-mybp-bar-row';
		var barTd = document.createElement('td');
		barTd.colSpan = 5;
		barTd.style.padding = '0';
		barTd.innerHTML =
			'<div class="kfc-mybp-bar" id="kfc-mybp-bar">' +
				'<label>批量数量 <input type="number" id="kfc-mybp-qty" min="1" max="999" value="10"></label>' +
				'<label>间隔 <select id="kfc-mybp-delay">' +
					'<option value="500" selected>0.5秒（推荐）</option>' +
					'<option value="300">0.3秒</option>' +
					'<option value="1000">1秒</option>' +
				'</select></label>' +
				'<span class="kfc-mybp-status" id="kfc-mybp-status">就绪：点击上方「批量」按设定数量开盒，「全开」打开该类全部</span>' +
				'<button type="button" class="kfc-mini-btn" id="kfc-mybp-stop" disabled>停止</button>' +
				'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-mybp-reload" style="display:none;">刷新背包</button>' +
			'</div>';
		barRow.appendChild(barTd);

		var boxTextRow = boxTextEl ? boxTextEl.closest('tr') : null;
		if (boxTextRow && boxTextRow.parentNode) {
			boxTextRow.parentNode.insertBefore(barRow, boxTextRow);
		} else {
			var tbody = boxTable.tBodies[0] || boxTable;
			tbody.appendChild(barRow);
		}

		var qtyInput = barRow.querySelector('#kfc-mybp-qty');
		var delaySelect = barRow.querySelector('#kfc-mybp-delay');
		var statusEl = barRow.querySelector('#kfc-mybp-status');
		var stopBtn = barRow.querySelector('#kfc-mybp-stop');
		var reloadBtn = barRow.querySelector('#kfc-mybp-reload');

		var isRunning = false;
		var stopRequested = false;
		var stopRe = /(盒子不足|没有.*盒子|不足，请刷新|安全验证|safeid|请先登录|还未登录|无权|背包已满|超过上限|已达上限|操作过于频繁|请求错误|参数错误|打开失败)/i;

		function getEntryCount(entry) {
			if (entry.countSpan) {
				var n = parseInt((entry.countSpan.textContent || '').trim(), 10);
				if (!isNaN(n)) return n;
			}
			if (entry.countCell) {
				var m = (entry.countCell.textContent || '').match(/\[\s*(\d+)\s*个\s*\]/);
				if (m) return parseInt(m[1], 10);
			}
			return 0;
		}

		function setEntryCount(entry, n) {
			var safeN = Math.max(0, n);
			if (entry.countSpan) {
				entry.countSpan.textContent = String(safeN);
			}
		}

		function setButtonsDisabled(disabled) {
			actButtons.forEach(function (btn) {
				if (disabled) btn.classList.add('kfc-disabled');
				else btn.classList.remove('kfc-disabled');
			});
			dkhzLinks.forEach(function (lnk) {
				if (disabled) lnk.classList.add('kfc-disabled');
				else lnk.classList.remove('kfc-disabled');
			});
			qtyInput.disabled = disabled;
			delaySelect.disabled = disabled;
			stopBtn.disabled = !disabled;
		}

		function ensureResultUI() {
			if (!boxTextEl) return { sumEl: null, logEl: null };
			boxTextEl.innerHTML = '';
			var sumEl = document.createElement('div');
			sumEl.className = 'kfc-mybp-sum';
			var logEl = document.createElement('div');
			logEl.className = 'kfc-mybp-log';
			boxTextEl.appendChild(sumEl);
			boxTextEl.appendChild(logEl);
			return { sumEl: sumEl, logEl: logEl };
		}

		function appendLog(logEl, text, isErr) {
			if (!logEl) return;
			var line = document.createElement('div');
			line.className = 'kfc-mybp-log-line' + (isErr ? ' kfc-err' : '');
			line.textContent = text;
			logEl.appendChild(line);
			logEl.scrollTop = logEl.scrollHeight;
		}

		function runBatch(hzlv, mode) {
			if (isRunning) {
				showToast('正在批量开盒中，请等待完成或先点击「停止」。');
				return;
			}
			var entry = entries[hzlv];
			if (!entry) return;

			var safeid = extractMyBpSafeId();
			if (!safeid) {
				statusEl.textContent = '未检测到页面 safeid，无法发送开盒请求，请刷新页面重试。';
				showToast('未检测到 safeid，请刷新页面后重试。');
				return;
			}

			var curCount = getEntryCount(entry);
			if (curCount <= 0) {
				statusEl.textContent = '当前没有可打开的【' + entry.label + '】。';
				if (boxTextEl) boxTextEl.textContent = '当前没有可打开的【' + entry.label + '】（剩余 0 个）。';
				return;
			}

			var target = curCount;
			if (mode === 'custom') {
				var reqQty = parseInt(qtyInput.value, 10);
				if (isNaN(reqQty) || reqQty <= 0) {
					statusEl.textContent = '请输入有效的批量数量（≥ 1）。';
					qtyInput.focus();
					return;
				}
				target = Math.min(reqQty, curCount);
			}

			var delayMs = Math.max(150, parseInt(delaySelect.value, 10) || 500);
			isRunning = true;
			stopRequested = false;
			setButtonsDisabled(true);
			reloadBtn.style.display = 'none';

			var ui = ensureResultUI();
			var opened = 0;
			var stopReason = '';
			var rewardMap = {};

			function updateSummary(done) {
				var left = getEntryCount(entry);
				var parts = [];
				Object.keys(rewardMap).forEach(function (k) {
					parts.push(k + ' ×' + rewardMap[k]);
				});
				var head = (done ? '批量开盒结束：' : '正在批量开盒：') +
					'【' + entry.label + '】成功 ' + opened + ' / ' + target + ' 个（剩余 ' + left + ' 个）';
				if (stopReason) head += ' — ' + stopReason;
				if (ui.sumEl) {
					ui.sumEl.textContent = head + (parts.length ? '｜汇总：' + parts.join('，') : '');
				}
				statusEl.textContent = head;
			}

			function recordReward(plain) {
				var kfbMatch = plain.match(/(\d+)\s*KFB/i);
				if (kfbMatch) {
					rewardMap['KFB'] = (rewardMap['KFB'] || 0) + parseInt(kfbMatch[1], 10);
				}
				var expMatch = plain.match(/(\d+)\s*(?:点)?(?:神秘)?经验/);
				if (expMatch) {
					rewardMap['经验'] = (rewardMap['经验'] || 0) + parseInt(expMatch[1], 10);
				}
			}

			function finish() {
				isRunning = false;
				setButtonsDisabled(false);
				if (opened > 0) reloadBtn.style.display = 'inline-block';
				updateSummary(true);
			}

			function step(index) {
				if (stopRequested) {
					stopReason = '已手动停止';
					finish();
					return;
				}
				if (index >= target) {
					stopReason = '全部完成';
					finish();
					return;
				}
				updateSummary(false);

				fetch(location.origin + '/kf_fw_ig_mybpdt.php', {
					method: 'POST',
					credentials: 'same-origin',
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
						'X-Requested-With': 'XMLHttpRequest'
					},
					body: 'do=3&id=' + encodeURIComponent(hzlv) + '&safeid=' + encodeURIComponent(safeid)
				})
					.then(function (res) {
						if (!res.ok) throw new Error('HTTP ' + res.status);
						return res.text();
					})
					.then(function (raw) {
						var plain = parsePlainText(raw);
						if (!plain) {
							stopReason = '服务器返回为空，已自动中止';
							appendLog(ui.logEl, '#' + (index + 1) + ' [中止] 服务器返回为空', true);
							finish();
							return;
						}
						if (stopRe.test(plain)) {
							stopReason = '触发中止条件：' + plain;
							appendLog(ui.logEl, '#' + (index + 1) + ' [中止] ' + plain, true);
							finish();
							return;
						}
						opened += 1;
						setEntryCount(entry, getEntryCount(entry) - 1);
						recordReward(plain);
						appendLog(ui.logEl, '#' + opened + ' ' + plain, false);
						updateSummary(false);

						if (opened >= target || stopRequested) {
							stopReason = stopRequested ? '已手动停止' : '全部完成';
							finish();
						} else {
							setTimeout(function () { step(index + 1); }, delayMs);
						}
					})
					.catch(function (err) {
						stopReason = '请求异常：' + (err && err.message ? err.message : '网络错误');
						appendLog(ui.logEl, '#' + (index + 1) + ' [错误] ' + stopReason, true);
						finish();
					});
			}

			step(0);
		}

		actButtons.forEach(function (btn) {
			btn.addEventListener('click', function (e) {
				e.preventDefault();
				runBatch(btn.dataset.kfcBoxId, btn.dataset.kfcBoxMode);
			});
		});

		stopBtn.addEventListener('click', function () {
			if (!isRunning) return;
			stopRequested = true;
			stopBtn.disabled = true;
			statusEl.textContent = '正在停止，等待当前请求返回…';
		});

		reloadBtn.addEventListener('click', function () {
			location.reload();
		});
	}

	/* =========================================================================
	 * 五、启动样式注入与 DOM 观察器（document-start 同步注入 + 立即清扫新版美化样式）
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
					node.id === 'kfc-m-fastnav-tab' ||
					node.id === 'kfc-m-drawer' ||
					node.id === 'kfc-m-goto' ||
					node.id === 'kfc-m-bg-entry' ||
					node.id === 'kfc-m-cfg-entry' ||
					node.id === 'kfc-mybp-bar-row' ||
					node.id === 'kfc-mybp-bar' ||
					(node.classList && (node.classList.contains('kfc-kfol-end') || node.classList.contains('kfc-kfol-tpages') || node.classList.contains('kfc-kfol-follow-tag') || node.classList.contains('kfc-m-emoji-box') || node.classList.contains('kfc-zd-op') || node.classList.contains('kfc-prf-act') || node.classList.contains('kfc-box-act') || node.classList.contains('kfc-box-sep') || node.classList.contains('kfc-mybp-sum') || node.classList.contains('kfc-mybp-log')))
				) continue;
				cleanBeautifyEffects(node);
				if (CURRENT_THEME.darkMode && !CURRENT_THEME.customUrl && (node.tagName === 'IFRAME' || (node.querySelector && node.querySelector('iframe')))) {
					setTimeout(function () { syncDarkEditorIframes(CURRENT_THEME); }, 60);
				}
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
		if (isMobilePage) {
			mountMobileFastNav();
			mountMobilePenguinPicker();
			if (location.pathname === '/read.php') {
				document.querySelectorAll('.k_read_content img, .tpc_content img').forEach(fixMobilePostImage);
			}
		} else {
			var g26 = document.getElementById('k_g26');
			if (g26) enhanceGame2026(g26);
			var indOps = document.querySelector('.ind_ops');
			if (indOps) mountZhengduoEntry(indOps);
			var ils = document.querySelector('.kf_ils');
			if (ils) mountThemePanel(ils);
			if (location.pathname === '/profile.php') {
				var prfCard = document.querySelector('.k_prf');
				if (prfCard) restoreClassicProfile(prfCard);
			}
			if (location.pathname === '/thread.php') {
				document.querySelectorAll('.thread1 tr').forEach(restoreClassicThreadRow);
			}
		}
		if (KFOL_ENABLED) initKFOnline();
		syncDarkEditorIframes(CURRENT_THEME);
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', onReady);
	} else {
		onReady();
	}
	// 页面加载完成后兜底检查一次（绝不重复迁移 <style> 节点）
	window.addEventListener('load', function () {
		disableBeautifyStyleSheets();
		if (isMobilePage) {
			mountMobileFastNav();
			mountMobilePenguinPicker();
			if (location.pathname === '/read.php') {
				document.querySelectorAll('.k_read_content img, .tpc_content img').forEach(fixMobilePostImage);
			}
		} else {
			var g26 = document.getElementById('k_g26');
			if (g26) enhanceGame2026(g26);
			var indOps = document.querySelector('.ind_ops');
			if (indOps) mountZhengduoEntry(indOps);
		}
		if (KFOL_ENABLED) initKFOnline();
	});
})();
