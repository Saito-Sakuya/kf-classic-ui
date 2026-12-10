// ==UserScript==
// @name         KF 绯月论坛经典旧版界面（融合 KFOnline 助手）
// @namespace    https://bbs.kfpromax.com/
// @version      2.3.6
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

	/* 脚本版本与本次更新日志（右上角更新提示弹窗） */
	var SCRIPT_VERSION = '2.3.6';
	var LAST_VER_STORAGE_KEY = 'kf_classic_last_ver_v1';
	var CURRENT_CHANGELOG = [
		'修复「自动领取每日神秘奖励」在开启后未生效的问题：现已改为任意已登录论坛页面自动触发（不再局限于首页），并统一按论坛北京时间（UTC+8）跨日与 00:20 前退避重试。',
		'修复每日奖励接口异常、登录态失效或网络波动时误写当日已领标记导致全天锁死的问题，新增领取响应结果校验、多标签防并发锁及跨镜像域名状态同步。'
	];

	/* KFOnline 助手子功能配置 */
	var KFOL_STORAGE_KEY = 'kf_classic_kfol_cfg_v1';
	var DEFAULT_KFOL_CFG = {
		navBarAlwaysTop: true,         // 顶部导航栏滚动吸顶
		fastNavMenu: true,             // 顶部快捷导航菜单（含神秘奖励/咕咕镇/迎新档案等）
		autoDailyBonus: false,         // 自动领取每日神秘奖励（每天一次，默认关闭可手动开启）
		batchOpenBox: true,            // 物品争夺全套增强（开盒/熔炼/出售/配点/光环/商店/排行）
		igAlwaysOpenPoint: false,      // 争夺首页默认展开个人属性与配点区
		selfRateEnhance: true,         // 自助评分体积错标高亮/警告与负倒计时自动刷新
		autoBackupPost: true,          // 发帖自动备份正文、引用 BBCode 清理与关键词校验
		blockUserAtTips: true,         // 屏蔽黑名单用户的被 @ 提醒
		saveBuyThreadLog: true,        // 购买帖子自动记录历史并支持批量买帖/楼层统计
		smLevelRankAlert: true,        // 首页神秘等级升级与神秘系数排名变动提醒
		showUpdateNotice: true,        // 版本更新后右上角弹窗提示更新日志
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
	var openUpdateNoticeRef = null;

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
		GM_registerMenuCommand('📋 查看 v' + SCRIPT_VERSION + ' 更新日志', function () {
			if (typeof openUpdateNoticeRef === 'function') {
				openUpdateNoticeRef(true);
			}
		});
	}

	if (!ENABLED) return;

	/* =========================================================================
	 * 一、完整原版风格 CSS
	 *   说明：
	 *   1. 脚本会在 document-start 禁用 ys/kfbeautify.css，并将原版基础骨架
	 *      （原 ys/style211012_7.css 与 ys/21ui_003.css）直接内嵌于本样式最前部，
	 *      不受站方 2026-12-04 合并 kfbeautify.css 移除独立外链的影响；
	 *   2. 同时保留 2026-11 服务端模板改写后的新 DOM 结构布局（如首页右栏
	 *      .ind_panel、新版帖子列表 .k_th*、新版楼层 .k_rd*、新版页脚 .kf_foot、
	 *      最新共享 .kshs_*、个人资料/消息/收藏/评分/进度分/小游戏 #k_g26 等），
	 *      并全部以 100% 原版绯月风格（#FFFBF4 / #FFFFFF / #CCCCFF / #DDDDFF /
	 *      #CCCCCC / #3399FF / #0000CC / #FF60AF / #ff8f45 / #99CC00）重构。
	 * ========================================================================= */
	var CLASSIC_CSS = `
/* ==================== 0. 内嵌原版基础骨架（原 ys/style211012_7.css + ys/21ui_003.css，适配 2026-12-04 站方合并 kfbeautify.css） ==================== */
/* 全局 */
html, body{height:100%;}
header{padding:0;}
body {
	font-size:13px;
	color:#151515;
	margin:0;
	padding:0;
	line-height:20px;
	background:#FFFBF4;
}
a, a:visited{text-decoration:none;color:#0000CC;}
a:hover{text-decoration:underline;}
form{margin:0;padding:0;display:inline;}
img{border:none;}
ul{margin:0;padding:0;}
li{list-style-type:none;}
fieldset{border:1px #000000 solid;}
input[type="submit"],input[type="button"]{cursor:pointer;}
.clear{clear:both;}

/* 分栏布局 */
.drow{margin:0;padding:0;display:block;clear:both;}
.dcol{margin:0;padding:0;position:relative;display:block;box-sizing:border-box;float:left;}
.bdivl{border-left:1px #999999 solid;}
.bdivr{border-right:1px #999999 solid;}
.bdivc{width:100%;height:100%;overflow:hidden;}
.tc{text-align:center;}

/* color */
.red {color:#ff0000;}

/* border */
.bderall {border:1px #CCCCFF solid;}
.bderlr {border-left:1px #CCCCFF solid;border-right:1px #CCCCFF solid;}
/* top */
#alldiv{margin:auto;width:1200px;}
#top80{text-align:center;clear:both;}
.topmenuo{position:relative;height:40px;line-height:40px;clear:both;background:#FFFFFF;}
.topmenuo3{float:left;border-right:1px #EEEEEE solid;}
.topmenuo3 a{line-height:40px;text-align:center;font-size:14px;font-weight:bold;color:#3399FF;display:block;text-decoration:none;}
.topmenuo1 li a:hover{text-decoration:none;color:#6666ff;background-color:#F3F3F3;}
.topmenuo1 > li{font-weight:bold;position:relative;}
.topmenuo2{position:absolute;top:40px;left:-1px;width: 160px;z-index: 1000;box-shadow:1px 3px 2px 1px #999999;display: none;}
.topmenuo2 > li{border-bottom:1px #EEEEFF solid;}
.topmenuo2 > li > a{font-size:12px;text-decoration:none;z-index:1000;}
.topmenuo1 > li:hover > ul, .topmenuo2 > li:hover > ul{display:block;background-color:#ffffff;}
.topmenuo6{float:right;height:40px;}
.topmenuo6 a{line-height:40px;text-align:center;font-size:14px;font-weight:bold;color:#3399FF;display:block;text-decoration:none;}
.topmenuo6 a:hover{text-decoration:none;color:#0000ff;background-color:#FCFCFC;}
.topmenuo7{position:absolute;top:40px;right:0;width:360px;line-height:32px;text-align:center;font-size:14px;z-index: 1000;box-shadow:2px 2px 2px 1px #999999;background:#FFFFFF;display:none;}
.topmenuo7 ul{text-align:center;}
.topmenuo7 li{float:left;padding:3px;}
.topmenuo7 a{line-height:60px;width:80px;display:block;border:1px #DDDDDD solid;}
.topmenuo7 a:hover{text-decoration:none;color:#ff8f45;border:1px #ff8f45 solid;}

/* index */
.indfield li {font-size:14px;}
.indregister{float:left;height:26px;border: solid #de691c 1px;padding:0 20px;background: #ff8f45;color:#FFFFFF;line-height:26px;font-weight:bold;}
.indregister:hover{background:#FFB330;border:solid #ff8f45 1px;text-decoration:none;}
.indregister:visited{color:#FFFFFF;}
.indloginm{float:left;height:28px;border: solid #6ba5CF 1px;padding:0 15px;background:#87c3CF;color:#FFF;margin-right:-1px;font-weight:bold;}
.indloginm:hover{background: #94D5CF;border: solid #87c3CF 1px;}
.indlogin{float:left;height:28px;border: solid #6ba559 1px;padding:0 15px;background:#87c387;color:#FFF;margin-right:-1px;font-weight:bold;}
.indlogin:hover{background: #94D5B7;border: solid #87c387 1px;}
.indbox0{float:left;text-align:center;width:300px;height:25px;border-top:solid #B0B0FF 1px;border-bottom:solid #B0B0FF 1px;line-height:25px;}
.indbox0:hover{border-top:solid #0000FF 1px;border-bottom:solid #0000FF 1px;text-decoration:none;}
.indbox0_1{float:left;text-align:center;color:#FF60AF;font-size:14px;font-weight:bold;height:30px;line-height:30px;padding-left:5px;padding-right:5px;}
.indbox0_1:hover{background:#FFDDFF;text-decoration:none;padding-left:5px;padding-right:5px;}
.indbox0_1:visited{color:#FF60AF;}
.indbox0_2{float:left;text-align:center;width:148px;color:#FF60AF;background:#FFEEFF;font-size:14px;font-weight:bold;height:30px;line-height:30px;border: solid #FFFFFF 1px;}
.indbox0_2:hover{background:#FFDDFF;text-decoration:none;}
.indbox0_2:visited{color:#FF60AF;}
.indbox0_3{float:left;text-align:center;width:98px;color:#FF60AF;background:#FFEEFF;font-size:14px;font-weight:bold;height:30px;line-height:30px;border: solid #FFFFFF 1px;}
.indbox0_3:hover{background:#FFDDFF;text-decoration:none;}
.indbox0_3:visited{color:#FF60AF;}
.indbox1{float:left;text-align:center;width:148px;height:40px;border: solid #FFFFFF 1px;background:#9191FF;color:#FFFFFF;line-height:40px;font-weight:bold;}
.indbox1:hover{background:#B0B0FF;border:solid #FFFFFF 1px;text-decoration:none;}
.indbox1:visited{color:#FFFFFF;}
.indbox2{float:left;text-align:center;width:48px;height:25px;border-top:solid #B0B0FF 1px;border-bottom:solid #B0B0FF 1px;border-left:solid #FFFFFF 1px;border-right:solid #FFFFFF 1px;line-height:25px;}
.indbox2:hover{border:solid #0000FF 1px;text-decoration:none;}
.indbox4{float:left;text-align:center;width:280px;height:25px;border-top:solid #B0B0FF 1px;border-bottom:solid #B0B0FF 1px;border-left:solid #FFFFFF 1px;border-right:solid #FFFFFF 1px;line-height:25px;}
.indbox4:hover{border:solid #0000FF 1px;text-decoration:none;}

.indexlbtit{width:600px;overflow: hidden;line-height:30px;font-size:14px;text-overflow:ellipsis; white-space: nowrap;}
.indexlbtit2 a{line-height:30px;height:30px;width:410px;display:inline-block;border:1px #DDDDDD solid;padding:0 5px;margin-bottom:3px;border-radius:3px;}
.indexlbtit2 a:hover{text-decoration:none;color:#ff8f45;border:1px #ff8f45 solid;}
.indexlbtit2_t{width:340px;display:inline-block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}
.indexlbtit2_s{float:right;width:60px;}
.indexlbtit2tit{font-size:16px;text-align:center;line-height:40px;height:40px;width:410px;display:inline-block;color:#FF60AF;border:1px #FF60AF solid;padding:0 5px;margin-bottom:3px;border-radius:3px;}

.indexlbtc a{color:#FF60AF;font-size:14px;font-weight:bold;letter-spacing:1px;line-height:36px;height:36px;width:630px;display:inline-block;box-shadow:inset 1px 1px 2px 1px #FFDDDD;margin-left:10px;margin-bottom:3px;border-radius:5px;}
.indexlbtc a:hover{color:#ff8f45;box-shadow:inset 1px 1px 2px 1px #FFCCCC;}
.indexlbtc_t{width:530px;display:inline-block;float:left;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}
.indexlbtc_s{display:inline-block;float:left;width:100px;text-align:center;}
.indexlbtc_l{text-align:center;color:#999999;width:50px;display:inline-block;}
.indexlbtc_h{text-align:center;color:#999999;font-size:10px;font-weight:normal;line-height:12px;display:inline-block;border:1px #CCCCCC solid;padding:2px 8px;border-radius:5px;margin-left:5px;}

.indexlbtr a{color:#999999;line-height:32px;height:32px;width:240px;display:inline-block;border:0px #DDDDDD solid;padding:0 5px;margin-bottom:3px;}
.indexlbtr a:hover{text-decoration:none;color:#ff8f45;border-bottom:1px #ff8f45 solid;}
.indexlbtr_t{width:240px;display:inline-block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}
.indexlbtr_d{font-size:16px;text-align:center;line-height:40px;height:40px;width:290px;display:inline-block;color:#000000;border:1px #000000 solid;padding:0 3px;margin-bottom:3px;border-radius:3px;}

/* right */
.rightdiv{width:100%;}
.righttj{width:100%;overflow: hidden;line-height:26px;text-overflow:ellipsis; white-space: nowrap;}
.rightlbtit{}
.rightlbtit a{line-height:30px;height:30px;width:300px;display:inline-block;border:1px #DDDDDD solid;padding:0 5px;margin-bottom:3px;border-radius:3px;}
.rightlbtit a:hover{text-decoration:none;color:#ff8f45;border:1px #ff8f45 solid;}
.rightlbtit_t{width:240px;display:inline-block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}
.rightlbtit_s{float:right;width:60px;}
.rightlbtit_tit{font-size:16px;text-align:center;line-height:40px;height:40px;width:310px;display:inline-block;color:#FF60AF;border:1px #FF60AF solid;margin-bottom:3px;border-radius:3px;}
.rightbox1{float:left;text-align:center;width:310px;height:40px;border: solid #FF60AF 1px;color:#FF0080;line-height:40px;margin-bottom:10px;}
.rightbox1:hover{border:solid #FF0000 1px;text-decoration:none;}
.rightbox1:visited{color:#FF0080;}
.rightbox2{text-align:center;width:33.3%;height:45px;}
.rightbox2:hover{background-color:#999999;text-decoration:none;}
.rightboxa{text-align:left;line-height:26px;border:2px #CCCCCC solid;padding:6px 10px;margin-bottom:10px;}
.rightboxa a:hover{text-decoration:none;color:#ff8f45;}
.righttita{width:210px;display:inline-block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}

/* read */
.read_fds {border:1px #ff0000 solid;color:#ff0000;margin-bottom:20px;}
.readlou {width:100%;margin-top:20px;}
.readtext {font-size:14px;line-height:22px;width:1180px;padding:10px;overflow-x:hidden;float:right;table-layout:fixed;word-wrap:break-word;word-break:break-all;border-radius:5px;}
.readidms {height:290px;width:180px;text-align:center;border-radius:5px;}
.readidmstop {width:180px;height:210px;line-height:210px;text-align:center;border-radius:5px;}
.readidmsbottom {width:180px;text-align:right;line-height:24px;color:#999999;font-weight:900;box-shadow:0px 1px 2px -1px #999999;clear:both;}
.readidmsbottom a{font-size:20px;font-weight:900;text-shadow:1px 1px 1px #CCCCCC;}
.readidmsbottom a:hover{text-decoration:none;}
.readcza{float:right;text-align:center;height:31px;width:80px;color:#000000;background:#DDDDDD;display:inline-block;margin-left:10px;}
.readcza:hover{text-decoration:none;color:#ff6666;background:#EEEEEE;}

/*menu*/
.menu{position:absolute;background:#fff;border:1px solid #76BAC2;}
.menu td, .menu li,.menu ul{background:#fff;padding:0; margin:0}
.menu li{list-style:none;}
.menu a{display:block;padding:3px 15px;background:#fff;}
.menu a:hover{background:#3333aa;text-decoration:none;color:#fff;}
.menu ul.ul1 li a{display:inline;padding:0}
/*pages*/
.pages{line-height:30px;}
.pages *{vertical-align:middle;}
.pages li{float:left;margin-left:3px;}
.pages a{display:block;line-height:30px;border:1px solid #DDDDFF;padding:0 10px;}
.pages a:hover{text-decoration:none;color:#FFCC33;background:#DDDDFF;display:block;line-height:30px;padding:0 10px;}
.main{width:1000px;margin: auto;}
.c{clear:both;height:0px;font:0px/0px Arial;}
.tpc_content{line-height:normal;font-size:12px;padding:10px;overflow-x:hidden;}
.line {line-height:5px;height:5px;width:100%;}
.b_div{width:1000px;margin:auto;border:1px solid #9999ff;}
.b_tit1 a{font-size:16px;line-height:40px;font-weight:bold;color:#3399FF;display:block;height:40px;width:90px;border-left:1px solid #DDDDFF;border-right:1px solid #DDDDFF;}
.b_tit1 a:hover{text-decoration:none;color:#FFCC33;background:#DDDDFF;display:block;}
.b_tit2 li{float:right;margin-right:3px;}
.b_tit2 a{color:#3399FF;display:block;font-size:16px;line-height:30px;font-weight:bold;border:1px solid #DDDDFF;padding:0 10px;}
.b_tit2 a:hover{text-decoration:none;color:#FFCC33;background:#EEEEFF;display:block;font-size:16px;line-height:30px;font-weight:bold;padding:0 10px;}
.b_tit3 {text-align:right;border-bottom:1px dotted #6666FF;font-size:14px;font-weight:bold;}
.b_tit3 a{color:#6666FF;display:block;line-height:30px;padding-left:5px;}
.b_tit3 a:hover{text-decoration:none;color:#FF6666;background:#EEEEFF;display:block;line-height:30px;padding-left:5px;}
.b_tit4 a{display:block;line-height:30px;border-top:1px solid #DDDDFF;padding-left:5px;}
.b_tit4 a:hover{text-decoration:none;color:#FFCC33;background:#DDDDFF;display:block;line-height:30px;padding-left:5px;}
.b_tit4_1 a{display:block;line-height:24px;margin-left:5px;padding-left:5px;}
.b_tit4_1 a:hover{text-decoration:none;color:#FFCC33;background:#DDDDFF;display:block;line-height:24px;margin-left:5px;padding-left:5px;}
.b_tit5 li{float:left;margin-left:3px;}
.b_tit5 a{color:#3399FF;display:block;font-size:16px;line-height:30px;font-weight:bold;padding:0 8px;border:1px solid #DDDDFF;}
.b_tit5 a:hover{text-decoration:none;color:#FFFFFF;background:#CCCCFF;display:block;line-height:30px;padding:0 8px;}
.b_tit6 li{text-algin:center;}
.b_tit6 a{display:block;border-right:1px solid #DDDDFF;border-left:1px solid #DDDDFF;}
.b_tit6 a:hover{text-decoration:none;color:#FFCC33;display:block;}
.kf_text_zihong {color:#FF60AF;}

/* 原 ys/21ui_003.css */
.k_row{margin:0;padding:0;}
.k_row:before{display:table;}
.k_row:after{display:table;content:" ";clear:both;}
.k_col{margin:0;padding:0;position:relative;float:left;}
.k_blk{box-sizing:border-box;display:block;width:100%;}
.k_lab{padding: .2em .6em .2em;font-size: 12px;text-align: center;white-space: nowrap;vertical-align: middle;border-radius:.5em;}
.k_lab_p{color: #ffffff;background-color: #6496ff;border: 1px solid #6496CC;}
.k_f14{font-size:14px;font-weight:bolder;}
.k_f18{font-size:18px;font-weight:bolder;}
.k_f24{font-size:24px;font-weight:bolder;}
.k_f32{font-size:32px;font-weight:bolder;line-height:48px;}
.k_lh30{line-height:30px;}
.k_lh40{line-height:40px;}
.k_lh60{line-height:60px;}
.k_ctit{font-size:12px;color:#999999;}
.k_fch{color:#CCCCCC;}
.k_nw{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.k_fr{float:right;}
.k_tl{text-align:left;}
.k_tr{text-align:right;}
.k_tc{text-align:center;}
.k_p0{padding:0;}
.k_m0{margin:0;}
.k_mp0{margin:0;padding:0;}
.k_mp3{margin:3px;padding:3px;}
.k_mp8{margin:8px;padding:8px;}
.k_inpu, .k_butt{border:2px #CCCCCC solid;border-radius:5px;padding:6px 10px;}
.k_inpu:hover,.k_inpu:focus,.k_inpu:active{background-color:#FFFFFF;border-color:#999999;}
.k_butt{color:#353535;text-align:center;background-color:#f2f2f2;}
.k_butt:hover,.k_butt:focus,.k_butt:active{color:#000000;background-color:#FFFFFF;border-color:#999999;text-decoration:none;}
.k_anbig{padding:10px 20px;}
.k_ansma{border:1px #CCCCCC solid;border-radius:0px;}
.k_butt_green{color:#009900;border:2px #99CC00 solid;background-color:#EEFFEE;}
.k_butt_green:hover,.k_butt_green:focus,.k_butt_green:active{background-color:#FFFFFF;border-color:#99CC00;color:#009900;}
.k_ale{padding:5px;margin-bottom:10px;background-color:#cccccc;}
.k_ale_green{color:#FFFFFF;background-color:#99CC66;}
.k_ale_blue{color:#FFFFFF;background-color:#8899FF;}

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
.thread1, .k_thlist { width: 100%; background: transparent; border-collapse: collapse; table-layout: fixed; }
.thread1 tr td, .k_thlist tr td {
	border-bottom: 1px solid #DDDDFF !important;
	background-color: transparent !important;
	padding: 0 8px !important;
	vertical-align: middle;
}
.thread1 tr:nth-child(even) td, .k_thlist tr:nth-child(even) td { background-color: transparent !important; }
.thread1 tr:hover td, .k_thlist tr:hover td { background-color: #F7F7FF !important; }
.thread1 tr:last-child td, .k_thlist tr:last-child td { border-bottom: none !important; }
.thread1 td:nth-child(2),
.thread1 td:nth-child(4),
.k_thlist td:nth-child(2),
.k_thlist td:nth-child(4) { white-space: nowrap; }
.thread1 td.kfc-thr-open, .k_thlist td.kfc-thr-open {
	width: 36px;
	padding: 0 4px !important;
	text-align: center !important;
	white-space: nowrap;
}
.thread1 td.kfc-thr-open a.kfc-thr-open-a, .k_thlist td.kfc-thr-open a.kfc-thr-open-a {
	display: inline-block;
	padding: 2px 4px;
	font-size: 12px;
	line-height: 20px;
	color: #0000CC;
	text-decoration: none !important;
}
.thread1 td.kfc-thr-open a.kfc-thr-open-a:hover, .k_thlist td.kfc-thr-open a.kfc-thr-open-a:hover {
	color: #ff8f45 !important;
	text-decoration: underline !important;
}
.thread1 td.kfc-thr-open a.kfc-thr-open-a.is-lock, .k_thlist td.kfc-thr-open a.kfc-thr-open-a.is-lock {
	color: #666666 !important;
}
.thread1 td.kfc-thr-open a.kfc-thr-open-a.is-top, .k_thlist td.kfc-thr-open a.kfc-thr-open-a.is-top {
	color: #FF0000 !important;
	font-weight: bold;
}
.thread1 td.kfc-thr-title, .k_thlist td.kfc-thr-title {
	padding: 0 8px 0 4px !important;
	text-align: left !important;
	white-space: normal;
}
.thread1 .threadtit1, .k_thlist .k_tt_box {
	font-size: 13px !important;
	width: auto;
	max-width: 100%;
	letter-spacing: 0 !important;
	text-align: left;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}
.thread1 .threadtit1 a, .k_thlist .k_tt_box a { color: #0000CC; }
.thread1 .threadtit1 a:hover, .k_thlist .k_tt_box a:hover { color: #0000CC; text-decoration: underline !important; }
.thread1 .kfc-thr-moved-mark, .k_thlist .kfc-thr-moved-mark { display: none !important; }
.k_tt_marks {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 4px;
	white-space: nowrap;
}
.k_pk_tag {
	display: inline-block;
	margin-left: 5px;
	padding: 0 5px;
	border: 1px solid #F3C3BC;
	border-radius: 3px;
	background: #FFF1F0;
	color: #C0392B;
	font-size: 11px;
	font-weight: 700;
	line-height: 16px;
	vertical-align: middle;
}
.k_td_pdate {
	margin-top: 1px;
	line-height: 14px;
	font-size: 11px;
	color: #999999;
}
.thread1 ul.pages[style*="float:right"],
.thread1 ul.pages[style*="float: right"],
.k_thlist ul.pages[style*="float:right"],
.k_thlist ul.pages[style*="float: right"] {
	flex-wrap: nowrap !important;
	justify-content: flex-end !important;
}
.thread1 ul.pages[style*="float:right"] li a,
.thread1 ul.pages[style*="float: right"] li a,
.k_thlist ul.pages[style*="float:right"] li a,
.k_thlist ul.pages[style*="float: right"] li a {
	padding: 0 8px !important;
}
.thread1 td.kfc-thr-stat, .k_thlist td.kfc-thr-stat {
	width: 76px;
	padding: 0 !important;
	text-align: center !important;
	white-space: nowrap;
}
.thread1 td.kfc-thr-stat .b_tit6,
.k_thlist td.kfc-thr-stat ul {
	margin: 0 !important;
	padding: 0 !important;
	list-style: none !important;
}
.thread1 td.kfc-thr-stat .b_tit6 a,
.k_thlist td.kfc-thr-stat ul li:first-child a {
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
.thread1 .kfc-thr-rep, .k_thlist .kfc-thr-rep {
	display: block;
	font-size: 12px;
	line-height: 17px;
	color: #0000CC;
}
.thread1 td.kfc-thr-stat .b_tit6 a:hover .kfc-thr-rep,
.k_thlist td.kfc-thr-stat ul li:first-child a:hover .kfc-thr-rep {
	color: #ff8f45;
}
.thread1 .kfc-thr-views, .k_thlist .kfc-thr-views {
	display: block;
	font-size: 11px;
	line-height: 15px;
	color: #BBBBBB;
}
.thread1 td.kfc-thr-meta, .k_thlist td.kfc-thr-meta {
	width: 175px;
	padding: 2px 10px 2px 8px !important;
	text-align: right !important;
	white-space: nowrap;
	line-height: 1.25;
}
.thread1 .kfc-thr-author, .k_thlist .kfc-thr-author {
	display: block;
	font-size: 12px;
	line-height: 17px;
	max-width: 160px;
	margin-left: auto;
	overflow: hidden;
	text-overflow: ellipsis;
}
.thread1 .kfc-thr-author a, .k_thlist .kfc-thr-author a {
	color: #0000CC;
}
.thread1 .kfc-thr-time, .k_thlist .kfc-thr-time {
	display: block;
	font-size: 12px;
	line-height: 16px;
	color: #555555;
}
.thread1 .kfc-thr-time.kfc-kfol-today, .k_thlist .kfc-thr-time.kfc-kfol-today {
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
.k_rdfloor .readidmsbottom:first-of-type { margin-top: 4px !important; }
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

/* ---- 2026-12-02 read.php v4 新版 DOM（.k_head / .readtext.k_flr / .k_fastpost）完整经典还原 ---- */
.k_head {
	position: relative;
	box-sizing: border-box;
	margin: 0 0 8px;
	padding: 10px 16px 12px;
	background: #FFFBF4;
	border: 1px solid #CCCCFF !important;
	border-radius: 0 !important;
	box-shadow: none !important;
}
.k_head_in { position: relative; z-index: 1; }
.k_head_crumb {
	display: inline-block;
	color: #0000CC !important;
	font-size: 14px;
	font-weight: bold;
	text-decoration: none;
}
.k_head_crumb:hover { color: #ff8f45 !important; text-decoration: underline !important; }
.k_head_title {
	margin: 4px 0 0;
	font-size: 18px !important;
	font-weight: bold !important;
	color: #151515 !important;
	line-height: 28px !important;
	letter-spacing: 0 !important;
}
.k_head_meta {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 14px;
	margin-top: 6px;
	padding-top: 6px;
	border-top: 1px solid #DDDDFF !important;
	font-size: 13px;
	color: #666666 !important;
	line-height: 22px;
}
.k_head_m { display: inline-flex; align-items: baseline; gap: 2px; }
.k_head_m em { font-style: normal; color: #666666; }
.k_head_m em::after { content: '：'; }
.k_head_m b { color: #151515; font-weight: bold; }
.k_head_m--date b { font-weight: normal; color: #666666; }
.k_head_meta .k_head_btn, .k_head_meta .k_head_btn:visited {
	height: 22px;
	line-height: 20px;
	padding: 0 8px;
	font-size: 12px;
	color: #3399FF !important;
	border: 1px solid #DDDDFF !important;
	background: #FFFFFF;
}
.k_head_acts {
	position: static;
	flex: 0 0 auto;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
	margin-left: auto;
}
.k_head_btn, .k_head_btn:visited {
	display: inline-block;
	height: 30px;
	line-height: 28px;
	padding: 0 12px;
	border: 1px solid #DDDDFF !important;
	border-radius: 0 !important;
	background: #FFFFFF;
	color: #3399FF !important;
	font-size: 13px;
	text-decoration: none !important;
}
.k_head_btn:hover, .k_head_btn:visited:hover {
	background: #EEEEFF !important;
	border-color: #9191FF !important;
	color: #ff8f45 !important;
}
.k_head_btn--tui, .k_head_btn--tui:visited { color: #ff7777 !important; font-weight: bold; }
.k_head_btn--tui::before { content: none !important; display: none !important; }
.k_head_foot {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	margin-top: 8px;
	padding-top: 8px;
	border-top: 1px dashed #DDDDFF !important;
}
.k_head_pages { flex: 1 1 auto; }
.k_head_admin {
	line-height: 26px;
	font-size: 13px;
	color: #ff0000 !important;
	border-top: 1px dashed #DDDDFF !important;
	margin-top: 8px;
	padding-top: 6px;
}
.k_head_admin a { margin-right: 10px; color: #ff0000; text-decoration: none; }
.k_head_admin a:hover { text-decoration: underline; }
.k_head--foot { margin-top: 12px; padding: 8px 14px; }
.k_head--foot .k_head_foot { margin-top: 0; padding-top: 0; border-top: none !important; }

/* 新版楼层 .readtext.k_flr -> 100% 还原经典白底 + 自选等级色阴影双栏卡片 */
html .readtext.k_flr {
	position: relative !important;
	float: none !important;
	box-sizing: border-box !important;
	width: 100% !important;
	display: flex !important;
	align-items: stretch !important;
	margin: 0 !important;
	padding: 10px !important;
	background: #FFFFFF;
	border: none !important;
	border-radius: 5px !important;
	box-shadow: 1px 1px 2px 2px var(--kfc-floor-color, var(--lv, #CCCCCC)) !important;
	overflow: visible !important;
}
.k_flr_rail {
	position: relative;
	flex: 0 0 184px !important;
	align-self: flex-start;
	width: 184px !important;
	box-sizing: border-box;
	display: flex !important;
	flex-direction: column !important;
	align-items: center;
	padding: 0 2px !important;
	background: transparent !important;
	border-right: none !important;
}
.k_flr_no { display: none !important; }
.k_flr_face {
	width: 180px;
	height: 210px;
	flex: 0 0 210px;
	display: flex;
	align-items: center;
	justify-content: center;
	overflow: hidden;
	margin: 0 auto;
	background: transparent;
}
.k_flr_face a { display: block; line-height: 0; text-align: center; }
.k_flr_face img {
	display: block;
	width: auto !important;
	height: auto !important;
	max-width: 176px !important;
	max-height: 200px !important;
	object-fit: contain;
	border-radius: 0 !important;
}
.k_flr_name {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: 6px;
	width: 100%;
	box-sizing: border-box;
	margin-top: 4px;
	padding: 0 4px 2px;
	line-height: 24px;
	box-shadow: 0px 1px 2px -1px #999999;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	color: var(--kfc-floor-color, var(--lv, #0000CC)) !important;
	font-size: 18px !important;
	font-weight: 900 !important;
	text-shadow: 1px 1px 1px #CCCCCC;
	text-align: right;
	text-decoration: none;
}
.k_flr_name::before {
	content: 'ID:';
	flex: 0 0 auto;
	font-size: 12px;
	font-weight: bold;
	color: #999999;
	text-shadow: none;
}
.k_flr_name:hover { color: var(--kfc-floor-color, var(--lv, #ff8f45)) !important; text-decoration: none !important; }
.k_flr_meta { width: 100%; margin-top: 0; }
.k_flr_m {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: 6px;
	margin-top: 4px;
	padding: 0 4px 2px;
	line-height: 24px;
	color: #999999;
	font-size: 12px;
	font-weight: 900;
	box-shadow: 0px 1px 2px -1px #999999;
}
.k_flr_m em { font-style: normal; color: #999999; font-size: 12px; font-weight: bold; }
.k_flr_m em::after { content: ':'; }
.k_flr_m i {
	font-style: normal;
	color: var(--kfc-floor-color, var(--lv, #353535));
	font-size: 13px;
	font-weight: 900;
	text-shadow: 1px 1px 1px #DDDDDD;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
/* 右栏正文容器：强制覆盖服务端内联 style="background: #FAFAFF;" */
html body .readtext.k_flr .k_flr_main {
	flex: 1 1 auto !important;
	min-width: 0 !important;
	min-height: 280px;
	box-sizing: border-box !important;
	margin-left: 12px !important;
	padding: 10px 14px !important;
	background: transparent !important;
	border-radius: 5px !important;
	box-shadow: inset 1px 1px 2px 1px var(--kfc-floor-color, var(--lv, #CCCCCC)) !important;
	display: flex !important;
	flex-direction: column !important;
}
.k_flr_head {
	display: flex !important;
	align-items: center !important;
	flex-wrap: wrap;
	gap: 8px;
	line-height: 31px !important;
	border-bottom: 1px solid #DDDDFF !important;
	padding-bottom: 4px !important;
	margin-bottom: 10px !important;
	color: #666666 !important;
	font-size: 13px;
}
.k_flr_head .kfc-kfol-floorno {
	font-size: 16px;
	font-weight: bold;
	color: #151515;
}
.k_flr_honor {
	max-width: 260px;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	padding: 0;
	border: none !important;
	background: transparent !important;
	color: #999999;
	font-size: 12px;
	line-height: 20px;
}
.k_flr_time, .k_flr_ip { color: #999999; font-size: 13px; }
.k_pst_acts {
	margin-left: auto;
	display: flex !important;
	flex-direction: row;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
}
.k_flr_head .k_pst_acts .readcza,
.k_flr_head .k_pst_acts .k_act {
	float: none !important;
	display: inline-block !important;
	text-align: center !important;
	height: 26px !important;
	line-height: 26px !important;
	width: auto !important;
	min-width: 52px !important;
	padding: 0 10px !important;
	margin: 0 !important;
	color: #000000 !important;
	background: #DDDDDD !important;
	border: none !important;
	border-radius: 0 !important;
	font-size: 12px !important;
	text-decoration: none !important;
}
.k_flr_head .k_pst_acts .readcza:hover,
.k_flr_head .k_pst_acts .k_act:hover,
.k_flr_head .k_pst_acts .k_act.k_menuon {
	color: #ff6666 !important;
	background: #EEEEEE !important;
	text-decoration: none !important;
}
.k_flr_body {
	margin-top: 4px;
	font-size: 14px !important;
	line-height: 22px !important;
	letter-spacing: normal !important;
	color: #151515 !important;
	word-wrap: break-word;
	word-break: break-word;
}
.k_flr_body img { max-width: 100%; height: auto; }
.k_flr_body a { color: #0000CC; }
.k_flr_body a:hover { color: #ff8f45; }
.k_flr_body blockquote, .k_flr_body .quote {
	margin: 8px 0;
	padding: 8px 12px;
	background: #F7F7FF;
	border-left: 3px solid #CCCCFF;
	color: #444444;
}
.k_flr_hide {
	margin-top: 8px;
	padding: 12px;
	border: 1px dashed #CCCCFF;
	background: #FAFAFF;
	color: #888888;
	font-size: 13px;
	text-align: center;
}
.k_flr_foot { margin-top: auto; padding-top: 0; border-top: none !important; }
.k_flr_kw { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 8px; font-size: 12px; }
.k_flr_kwlab { color: #888888; font-size: 12px; }
.k_flr_kw a {
	display: inline;
	padding: 0;
	border: none !important;
	background: transparent !important;
	color: #0000CC;
	font-size: 12px;
	text-decoration: none;
}
.k_flr_kw a:hover { color: #ff8f45; text-decoration: underline; }
.k_flr fieldset, fieldset.read_fds {
	border: 1px solid #CCCCCC !important;
	background: transparent !important;
	border-radius: 0 !important;
	margin: 8px 0;
	padding: 6px 10px;
	font-size: 13px;
	line-height: 1.75;
}
.k_flr fieldset legend, fieldset.read_fds legend {
	color: #353535 !important;
	font-weight: bold;
	padding: 0 4px;
}
.k_flr .k_gjcfs {
	margin: 8px 0 0;
	background: transparent !important;
	color: #353535;
	font-size: 12px;
}
.k_flr .k_gjcfs a { color: #0000CC; text-decoration: none; }
.k_flr .k_gjcfs a:hover { color: #ff8f45; text-decoration: underline; }
fieldset.read_fds.k_packetip { border-color: #BFD8F7 !important; border-left: 3px solid #2563EB !important; background: #EFF6FF !important; color: #1D4ED8 !important; }
fieldset.read_fds.k_packetip legend { color: #1E40AF !important; }
fieldset.read_fds .k_pk_over { color: #C0392B; font-weight: bold; }

/* 新版快速回复区 .k_fastpost */
.k_fastpost {
	box-sizing: border-box;
	margin: 12px 0 0;
	padding: 12px 16px 14px;
	background: #FFFBF4;
	border: 1px solid #CCCCFF !important;
}
.k_fastpost_tit {
	padding-bottom: 6px;
	margin-bottom: 8px;
	border-bottom: 1px solid #DDDDFF;
	color: #3399FF;
	font-size: 15px;
	font-weight: bold;
}
.k_fastnotice {
	margin: 0 0 8px;
	padding: 6px 10px;
	border-left: 3px solid #9191FF;
	background: #F5F5FF;
	color: #555555;
	font-size: 12px;
	line-height: 1.7;
}
.k_fastrow { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
.k_fastsmile { color: #666666; font-size: 12px; }
.k_smilelink { margin: 0 2px; color: #0000CC; cursor: pointer; }
.k_smilelink:hover { color: #ff8f45; text-decoration: underline; }
.k_fastkw { display: flex; align-items: center; gap: 6px; }
.k_fastkwlabel { color: #666666; font-size: 12px; }
.k_fastkwinput {
	width: 280px;
	height: 26px;
	line-height: 24px;
	padding: 0 8px;
	border: 1px solid #CCCCCC;
	background: #FFFFFF;
	color: #151515;
	font-size: 12px;
}
.k_fastta {
	display: block;
	width: 100%;
	box-sizing: border-box;
	min-height: 140px;
	padding: 8px 10px;
	border: 1px solid #CCCCCC;
	background: #FFFFFF;
	color: #151515;
	font-size: 13px;
	line-height: 1.75;
	resize: vertical;
}
.k_fastact { display: flex; align-items: center; justify-content: flex-end; gap: 10px; margin-top: 8px; }
.k_fastkbd { color: #888888; font-size: 12px; }
.k_fastsubmit {
	height: 30px;
	line-height: 28px;
	padding: 0 18px;
	border: 1px solid #6ba559;
	background: #87c387;
	color: #FFFFFF;
	font-size: 13px;
	font-weight: bold;
	cursor: pointer;
}
.k_fastsubmit:hover { background: #75b375; }

/* 发帖页：贡献红包表单块（2026-12-03） */
.k_packetbox {
	margin: 12px 0 0;
	padding: 10px 12px;
	border: 1px solid #CCCCFF;
	border-left: 3px solid #3399FF;
	background: #F5F5FF;
	font-size: 13px;
	color: #353535;
	line-height: 1.85;
}
.k_packetbox .k_packethead label { font-weight: bold; color: #0000CC; cursor: pointer; }
.k_packetbox .k_packetrow { margin-top: 4px; }
.k_packetbox .k_packetrow label { margin-right: 12px; cursor: pointer; }
.k_packetbox .k_packetinp { width: 70px; height: 22px; line-height: 20px; padding: 0 5px; border: 1px solid #CCCCCC; background: #FFFFFF; color: #151515; font-size: 13px; }
.k_packetbox .k_packetunit { color: #888888; font-size: 12px; }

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
.k_gjc_title a { color: #0000CC; font-weight: bold; text-decoration: none; }
.k_gjc_title a:hover { color: #ff8f45; text-decoration: underline; }
.k_gjc_time, .k_gjc_from { color: #666666; font-size: 12px; white-space: nowrap; }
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
.k_fav_title a { color: #0000CC; font-weight: bold; text-decoration: none; }
.k_fav_title a:hover { color: #ff8f45; text-decoration: underline; }
.k_fav_forum a, .k_fav_author a { color: #666666; font-size: 12px; text-decoration: none; }
.k_fav_forum a:hover, .k_fav_author a:hover { color: #ff8f45; text-decoration: underline; }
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
html body .k_rdfloor.kfc-kfol-follow,
html body .readtext.k_flr.kfc-kfol-follow {
	border: 2px solid #ff8f45 !important;
	box-shadow: 0 0 6px 2px rgba(255, 143, 69, 0.55) !important;
	background: #FFFAF3 !important;
}
html body .k_rdfloor.kfc-kfol-follow .k_floormain,
html body .readtext.k_flr.kfc-kfol-follow .k_flr_main {
	background: transparent !important;
	box-shadow: inset 1px 1px 2px 1px #ff8f45 !important;
}
html body .k_rdfloor.kfc-kfol-follow .k_floorhead,
html body .readtext.k_flr.kfc-kfol-follow .k_flr_head {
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
html body .thread1 tr.kfc-kfol-follow td,
html body .k_thlist tr.kfc-kfol-follow td {
	background-color: #FFF6E8 !important;
}
html body .thread1 tr.kfc-kfol-follow td:first-child,
html body .k_thlist tr.kfc-kfol-follow td:first-child {
	box-shadow: inset 3px 0 0 0 #ff8f45 !important;
}
html body .thread1 tr.kfc-kfol-follow .kfc-thr-author a,
html body .thread1 tr.kfc-kfol-follow td a.bl,
html body .k_thlist tr.kfc-kfol-follow .kfc-thr-author a,
html body .k_thlist tr.kfc-kfol-follow td a.bl {
	color: #D95B00 !important;
	font-weight: bold !important;
}
html body .kfc-kfol-blocked,
html body .readtext.k_flr.kfc-kfol-blocked,
html body .k_rdfloor.kfc-kfol-blocked,
html body .k_thlist tr.kfc-kfol-blocked,
html body .thread1 tr.kfc-kfol-blocked,
html body .indexlbtc.kfc-kfol-blocked,
html body .kf_ils .rightboxa a.kfc-kfol-blocked,
html body .kf_ils .rightboxa a.kfc-kfol-blocked + br,
html body .readlou.kfc-kfol-blocked,
html body .k_read_floor.kfc-kfol-blocked,
html body .k_midx.kfc-kfol-blocked,
html body .k_tl_row.kfc-kfol-blocked {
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
/* 物品争夺全套助手 UI（我的物品 / 争夺首页 / 光环 / 商店 / 排行） */
.kfc-ig-bar {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 6px 8px;
	padding: 6px 10px;
	background: #F6F6FF;
	border: 1px solid #9999FF;
	border-top: none;
	font-size: 12px;
	line-height: 20px;
	text-align: left;
	box-sizing: border-box;
}
.kfc-ig-bar label {
	color: #333333;
	display: inline-flex;
	align-items: center;
	gap: 4px;
}
.kfc-ig-bar input[type="number"],
.kfc-ig-bar select {
	height: 22px;
	padding: 0 5px;
	border: 1px solid #9191FF;
	background: #FFFFFF;
	color: #151515;
	font-size: 12px;
	box-sizing: border-box;
}
.kfc-ig-bar input[type="number"] {
	width: 58px;
}
.kfc-ig-danger {
	color: #CC2222 !important;
	border-color: #E08888 !important;
}
.kfc-ig-danger:hover {
	background: #FFEAEA !important;
	border-color: #CC2222 !important;
}
.kfc-ig-chk {
	margin-right: 4px;
	vertical-align: middle;
	cursor: pointer;
}
.kfc-arm-equipped td {
	background-color: #EEF2FF !important;
}
.kfc-arm-badge {
	display: inline-block;
	padding: 0 5px;
	margin-right: 4px;
	font-size: 11px;
	line-height: 17px;
	border-radius: 2px;
	background: #DDE6FF;
	color: #2040AA;
	font-weight: bold;
}
.kfc-arm-id {
	color: #888888;
	font-size: 11px;
	font-style: normal;
	margin-right: 4px;
}
.kfc-arm-score {
	display: inline-block;
	padding: 0 4px;
	margin-left: 5px;
	font-size: 11px;
	line-height: 16px;
	border: 1px solid #CCCCEE;
	background: #F5F7FF;
	color: #336699;
	border-radius: 2px;
}
.kfc-arm-score.is-good {
	border-color: #66BB6A;
	background: #EEFFEE;
	color: #1B7A24;
	font-weight: bold;
}
.kfc-arm-memo {
	display: inline-block;
	padding: 0 5px;
	margin-left: 5px;
	font-size: 11px;
	line-height: 16px;
	border: 1px solid #FFCC80;
	background: #FFF6E8;
	color: #B85A00;
	border-radius: 2px;
}
.kfc-arm-memo-btn {
	margin-left: 5px;
	font-size: 11px;
	color: #666699 !important;
	cursor: pointer;
}
.kfc-arm-useless {
	color: #AAAAAA !important;
	text-decoration: line-through;
}
.kfc-arm-final {
	display: block;
	margin-top: 3px;
	padding: 2px 6px;
	background: #FFFBF0;
	border-left: 3px solid #FF8F45;
	color: #7A4400;
	font-size: 12px;
}
.kfc-item-lv {
	display: inline-block;
	margin-right: 5px;
	padding: 0 4px;
	font-size: 11px;
	line-height: 16px;
	border: 1px solid #D0D4E8;
	background: #F4F5FB;
	color: #556080;
	border-radius: 2px;
}
.kf_fw_ig3 td:has(.kfc-ig-expdiff) {
	white-space: nowrap;
}
.kf_fw_ig3 td:has(.kfc-ig-expdiff) input[type="text"] {
	width: calc(100% - 46px) !important;
	min-width: 110px;
	box-sizing: border-box;
}
.kfc-ig-expdiff {
	margin-left: 4px;
	font-size: 11px;
	color: #008800;
	white-space: nowrap;
}
.kfc-ig-ptbar {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 6px 8px;
	padding: 6px 8px;
	background: #F6F6FF;
	font-size: 12px;
	line-height: 22px;
}
.kfc-ig-ptsum {
	font-weight: bold;
	color: #224488;
	margin-right: 4px;
}
.kfc-ig-ptsum.is-over {
	color: #DD2222;
}
.kfc-ig-ptprev {
	margin-left: 8px;
	font-size: 12px;
	color: #336699;
}
.kfc-ig-qswap {
	margin-top: 6px;
	padding: 6px 8px;
	background: #FFFBF4;
	border: 1px dashed #CCCCFF;
	font-size: 12px;
	line-height: 20px;
}
.kfc-ig-qswap-row {
	display: flex;
	align-items: flex-start;
	gap: 8px;
	padding: 4px 0;
	border-bottom: 1px dotted #DDDDFF;
}
.kfc-ig-qswap-row:last-child {
	border-bottom: none;
}
.kfc-ig-pkme td {
	background-color: #FFF4E5 !important;
	font-weight: bold !important;
}
.kfc-ig-mat {
	list-style: none;
	margin: 6px 0;
	padding: 0;
}
.kfc-ig-mat li {
	padding: 4px 0;
	border-bottom: 1px dotted #E0E0F0;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 6px 10px;
}
.kfc-ig-mat li:last-child {
	border-bottom: none;
}
.kfc-ig-mat-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 6px 10px;
	margin: 6px 0;
}
.kfc-ig-mat-grid label,
.kfc-ig-mat label {
	display: inline-flex;
	align-items: center;
	gap: 4px;
	cursor: pointer;
}
.kfc-ig-reswrap {
	margin-top: 4px;
}
.kfc-ig-shop-info {
	margin-left: 8px;
	font-size: 12px;
	font-weight: normal;
}
.kfc-ig-logbar {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
	padding: 5px 10px;
	background: #F6F6FF;
	border-bottom: 1px solid #CCCCFF;
	font-size: 12px;
	color: #333366;
}
/* 右上角版本更新日志提示卡片 */
.kfc-upd-card {
	position: fixed;
	top: 52px;
	right: 16px;
	z-index: 10005;
	width: 392px;
	max-width: calc(100vw - 24px);
	background: #FFFBF4;
	border: 2px solid #9191FF;
	box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22);
	color: #151515;
	font-size: 12px;
	line-height: 1.55;
	box-sizing: border-box;
	text-align: left;
}
.kfc-upd-h {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	padding: 7px 10px;
	background: #EEEEFE;
	border-bottom: 1px solid #CCCCFF;
	color: #224499;
	font-weight: bold;
	font-size: 13px;
}
.kfc-upd-x {
	background: transparent;
	border: 1px solid transparent;
	color: #666699;
	font-size: 15px;
	line-height: 1;
	padding: 2px 6px;
	cursor: pointer;
}
.kfc-upd-x:hover {
	color: #CC2222;
	background: #FFFFFF;
	border-color: #CCCCFF;
}
.kfc-upd-b {
	padding: 8px 12px;
	max-height: 400px;
	overflow-y: auto;
}
.kfc-upd-list {
	margin: 0;
	padding-left: 16px;
}
.kfc-upd-list li {
	margin-bottom: 5px;
	color: #222222;
}
.kfc-upd-list li:last-child {
	margin-bottom: 0;
}
.kfc-upd-f {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	padding: 6px 10px;
	background: #F6F6FF;
	border-top: 1px solid #DDDDFF;
}
.kfc-upd-f label {
	display: inline-flex;
	align-items: center;
	gap: 4px;
	color: #555555;
	cursor: pointer;
	user-select: none;
}
/* 自助评分 / 发帖护栏 / 读帖工具 / 银行批量转账 样式 */
.kfc-rate-err {
	color: #DD2222 !important;
	font-weight: bold !important;
}
.kfc-rate-warn {
	color: #D97706 !important;
	font-weight: bold !important;
}
.kfc-rate-badge {
	display: inline-block;
	margin-left: 4px;
	padding: 0 4px;
	font-size: 11px;
	line-height: 16px;
	border-radius: 2px;
	background: #FFEAEA;
	border: 1px solid #F5A0A0;
	color: #CC2222;
}
.kfc-rate-badge.is-warn {
	background: #FFF6E5;
	border-color: #F5C67A;
	color: #B45309;
}
.kfc-post-helper {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 6px;
	margin-top: 6px;
	padding: 5px 8px;
	background: #F6F6FF;
	border: 1px dashed #CCCCFF;
	font-size: 12px;
	color: #444466;
}
.kfc-kw-warn {
	margin-top: 4px;
	font-size: 12px;
	color: #CC3300;
	line-height: 1.5;
}
.kfc-read-tools {
	display: inline-flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 4px;
	margin-left: 6px;
	vertical-align: middle;
}
.kfc-bank-batch {
	margin-top: 14px;
	padding: 12px 14px;
	background: #F6F6FF;
	border: 1px solid #CCCCFF;
	border-radius: 4px;
	font-size: 12px;
	line-height: 1.6;
}
.kfc-bank-batch textarea {
	width: 100%;
	box-sizing: border-box;
	margin: 6px 0;
	padding: 6px 8px;
	border: 1px solid #9999CC;
	background: #FFFFFF;
	color: #151515;
	font-family: Consolas, Menlo, monospace;
	font-size: 12px;
}
.kfc-stat-tbl {
	width: 100%;
	border-collapse: collapse;
	font-size: 12px;
	margin-top: 6px;
}
.kfc-stat-tbl th, .kfc-stat-tbl td {
	border: 1px solid #DDDDFF;
	padding: 4px 6px;
	text-align: left;
}
.kfc-stat-tbl th {
	background: #F2F2FF;
	color: #224488;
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
.kf_fw_ig1 td, .kf_fw_ig3 td, .kf_fw_ig4 td {
	height: auto !important;
	line-height: 1.55 !important;
	padding: 6px 5px !important;
	word-break: break-word;
}
.kfc-ig-bar, .kfc-ig-ptbar, .kfc-mybp-bar, .kfc-ig-logbar {
	padding: 6px !important;
	gap: 5px !important;
	font-size: 12px !important;
}
.kfc-ig-mat-grid {
	grid-template-columns: 1fr !important;
}
.kfc-ig-ptprev {
	display: block;
	margin-left: 0 !important;
	margin-top: 2px;
	font-size: 11px;
}
.kfc-upd-card {
	top: 46px !important;
	right: 10px !important;
	width: calc(100vw - 20px) !important;
	max-width: 360px !important;
}
.kf_fw_ig3 td {
	padding: 3px 2px !important;
	white-space: normal !important;
}
.kf_fw_ig3 td input[type="text"],
.kf_fw_ig3 td:has(.kfc-ig-expdiff) input[type="text"] {
	width: 100% !important;
	min-width: 0 !important;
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
					'.kfc-mybp-bar, .kfc-mybp-sum, .kfc-ig-bar, .kfc-ig-ptbar, .kfc-ig-logbar { background-color: #242834 !important; border-color: #3A4150 !important; color: ' + darkTxt + ' !important; }' +
					'.kfc-mybp-log, .kfc-ig-qswap { background-color: #1A1D24 !important; border-color: #343A46 !important; color: ' + darkTxt + ' !important; }' +
					'.kfc-ig-bar label, .kfc-arm-id, .kfc-arm-memo-btn { color: ' + darkMuted + ' !important; }' +
					'.kfc-arm-equipped td { background-color: #272E42 !important; }' +
					'.kfc-arm-badge { background-color: #2E3D66 !important; color: #9CCBFF !important; }' +
					'.kfc-arm-score { background-color: #262C3A !important; border-color: #3E4860 !important; color: #8AB4F8 !important; }' +
					'.kfc-arm-score.is-good { background-color: #1E3324 !important; border-color: #3D7A48 !important; color: #8CE884 !important; }' +
					'.kfc-arm-memo { background-color: #32261A !important; border-color: #6B4D2B !important; color: #FFB86C !important; }' +
					'.kfc-arm-useless { color: #61697A !important; }' +
					'.kfc-arm-final { background-color: #27231C !important; border-left-color: #FFB366 !important; color: #FFD08A !important; }' +
					'.kfc-item-lv { background-color: #262A35 !important; border-color: #3C4354 !important; color: #9DA7BA !important; }' +
					'.kfc-ig-expdiff { color: #6EDB7C !important; }' +
					'.kfc-ig-ptsum, .kfc-ig-ptprev { color: #7BB8FF !important; }' +
					'.kfc-ig-ptsum.is-over { color: #FF7878 !important; }' +
					'html body button.kfc-ig-danger, .kfc-ig-danger { color: #FF8888 !important; border-color: #7A3B42 !important; background-color: #2B1F23 !important; }' +
					'html body button.kfc-ig-danger:hover, .kfc-ig-danger:hover { background-color: #3D2024 !important; border-color: #B84A50 !important; color: #FFB8B8 !important; }' +
					'.kfc-ig-pkme td { background-color: #32261A !important; }' +
					'.kfc-ig-mat li, .kfc-ig-qswap-row { border-bottom-color: #2E3442 !important; }' +
					'.kfc-upd-card { background-color: #1E222B !important; border-color: #46506A !important; color: ' + darkTxt + ' !important; box-shadow: 0 6px 22px rgba(0,0,0,0.6) !important; }' +
					'.kfc-upd-h { background-color: #262B38 !important; border-bottom-color: #3A4254 !important; color: #7BB8FF !important; }' +
					'.kfc-upd-x { color: ' + darkMuted + ' !important; }' +
					'.kfc-upd-x:hover { background-color: #343B49 !important; border-color: #4D5668 !important; color: #FF7B7B !important; }' +
					'.kfc-upd-list li { color: ' + darkTxt + ' !important; }' +
					'.kfc-upd-f { background-color: #242834 !important; border-top-color: #3A4254 !important; }' +
					'.kfc-upd-f label { color: ' + darkMuted + ' !important; }' +
					'.kfc-rate-err { color: #FF7878 !important; }' +
					'.kfc-rate-warn { color: #FFB86C !important; }' +
					'.kfc-rate-badge { background-color: #3B2024 !important; border-color: #7A3B42 !important; color: #FF9494 !important; }' +
					'.kfc-rate-badge.is-warn { background-color: #332718 !important; border-color: #7A5A2B !important; color: #FFD08A !important; }' +
					'.kfc-post-helper, .kfc-bank-batch { background-color: #242834 !important; border-color: #3A4150 !important; color: ' + darkTxt + ' !important; }' +
					'.kfc-kw-warn { color: #FF8888 !important; }' +
					'.kfc-stat-tbl th { background-color: #262A34 !important; border-color: #3A4150 !important; color: #7BB8FF !important; }' +
					'.kfc-stat-tbl td { border-color: #2F3542 !important; color: ' + darkTxt + ' !important; }' +
					'.k_bank_head, .k_bank_card { background-color: #20232A !important; border-color: #343A46 !important; color: ' + darkTxt + ' !important; box-shadow: none !important; }' +
					'.k_bank_tit, .k_bank_sec { color: #7BB8FF !important; }' +
					'.k_bank_tip, .k_bank_stats span { color: ' + darkMuted + ' !important; border-color: #2F3542 !important; }' +
					'.k_bank_note { background-color: #242834 !important; color: ' + darkMuted + ' !important; border-color: #343A46 !important; }' +
					'.k_bank_mine { background-color: #262C38 !important; border-color: #3A4458 !important; color: ' + darkTxt + ' !important; }' +
					'.k_bank_stats b, .k_bank_mine b { color: #FFB86C !important; }' +
					'.k_bank_btn { background-color: #2E6B47 !important; border-color: #3D885B !important; color: #FFFFFF !important; }' +
					'.kf_no11, .kf_no11 tr, .kf_no11 td { background-color: #20232A !important; border-color: #343A46 !important; color: ' + darkTxt + ' !important; }' +
					'.kf_no11 tr:hover td { background-color: #282D38 !important; }' +
					'.kf_no11 a { color: #7BB8FF !important; }' +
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
					'.k_thhead, .thread1, .thread1 th, .thread1 td, .k_thlist, .k_thlist th, .k_thlist td,' +
					'.k_rdhead, .k_head, .k_head--foot, html body .k_rdfloor, html body .k_floormain,' +
					'html body .readtext.k_flr, .k_fastpost, .k_packetbox,' +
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
					'fieldset, html body .k_rdfloor fieldset, html body .k_flr fieldset, .kfc-kfol-dlg-b fieldset {' +
						'background-color: #191C22 !important;' +
						'border: 1px solid #3D4556 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'fieldset legend, html body .k_rdfloor fieldset legend, html body .k_flr fieldset legend, .kfc-kfol-dlg-b legend {' +
						'color: #7BB8FF !important;' +
						'background-color: transparent !important;' +
					'}' +
					'html body .k_rdfloor .k_gjcfs, html body .k_rdfloor fieldset.read_fds,' +
					'html body .k_flr .k_gjcfs, html body .k_flr fieldset.read_fds, html body fieldset.read_fds {' +
						'background-color: #1A1D24 !important;' +
						'border: 1px solid #384050 !important;' +
						'color: ' + darkMuted + ' !important;' +
					'}' +
					'html body fieldset.read_fds.k_packetip { background-color: #192438 !important; border-color: #345282 !important; border-left: 3px solid #4A88FF !important; color: #8AC0FF !important; }' +
					'html body fieldset.read_fds.k_packetip legend, html body fieldset.read_fds.k_packetip b { color: #9CCBFF !important; }' +
					'html body .k_rdfloor .k_gjcfs a, html body .k_rdfloor fieldset a, html body .k_rdfloor .k_floorfoot a,' +
					'html body .k_flr .k_gjcfs a, html body .k_flr .k_flr_kw a, html body .k_flr fieldset a, html body .k_flr .k_flr_foot a {' +
						'color: #7BB8FF !important;' +
					'}' +
					'html body .k_flr .k_flr_kw a { background-color: transparent !important; border: none !important; }' +
					'html body .k_rdfloor .k_gjcfs a:hover, html body .k_rdfloor fieldset a:hover, html body .k_rdfloor .k_floorfoot a:hover,' +
					'html body .k_flr .k_gjcfs a:hover, html body .k_flr .k_flr_kw a:hover, html body .k_flr fieldset a:hover, html body .k_flr .k_flr_foot a:hover {' +
						'color: #FFB366 !important;' +
					'}' +
					'blockquote, .blockquote, html body .k_rdfloor blockquote, html body .k_flr blockquote, html body .k_flr .quote {' +
						'background-color: #191C22 !important;' +
						'border-color: #3D4556 !important;' +
						'border-left: 3px solid #6B78C4 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					/* 帖子页楼层发帖人、统计数、菜单与助手小标签 */
					'html body .k_rdfloor .k_uidlink, html body .k_flr .k_flr_name { color: var(--kfc-floor-color, var(--lv, #7BB8FF)) !important; text-shadow: none !important; }' +
					'html body .k_rdfloor .k_uidval, html body .k_flr .k_flr_m i { color: var(--kfc-floor-color, var(--lv, ' + darkTxt + ')) !important; text-shadow: none !important; }' +
					'html body .k_rdfloor .readidmsbottom, html body .k_flr .k_flr_name, html body .k_flr .k_flr_m { box-shadow: 0 1px 0 0 #343A46 !important; }' +
					'html body .k_flr .k_flr_name::before, html body .k_flr .k_flr_m, html body .k_flr .k_flr_m em { color: ' + darkMuted + ' !important; }' +
					'html body .k_flr .k_flr_no { background-color: #262A34 !important; border-color: #3A4150 !important; color: ' + darkMuted + ' !important; }' +
					'html body .k_flr .k_flr_honor { border: none !important; color: ' + darkMuted + ' !important; }' +
					'html body .k_flr .k_flr_hide { background-color: #191C22 !important; border-color: #3A4150 !important; color: ' + darkMuted + ' !important; }' +
					'html body .k_flr .k_flr_foot { border-top-color: #343A46 !important; }' +
					'html body .k_rdhead .k_rdnum, html body .k_head_m b { color: ' + darkTxt + ' !important; }' +
					'html body .k_head_m em, html body .k_head_m--date b, html body .k_flr_time, html body .k_flr_ip, html body .k_flr_kwlab { color: ' + darkMuted + ' !important; }' +
					'html body .k_head_meta, html body .k_head_foot { border-top-color: #343A46 !important; }' +
					'html body .k_rdhead_admin, html body .k_head_admin, html body .k_head_admin a { color: #FF7878 !important; border-top-color: #343A46 !important; }' +
					'html body .k_rdfloor .k_floorhead .readcza.k_menuon, html body .k_flr_head .k_pst_acts .k_act.k_menuon, html body .k_floormenu .readcza:hover { background-color: #343B49 !important; color: #FFB366 !important; }' +
					/* 快速回复 & 贡献红包暗黑适配 */
					'html body .k_fastpost_tit { color: #7BB8FF !important; border-bottom-color: #343A46 !important; }' +
					'html body .k_fastnotice { background-color: #191C22 !important; border-left-color: #6B78C4 !important; color: ' + darkMuted + ' !important; }' +
					'html body .k_fastsmile, html body .k_fastkwlabel, html body .k_fastkbd, html body .k_packetbox .k_packetunit { color: ' + darkMuted + ' !important; }' +
					'html body .k_smilelink, html body .k_packetbox .k_packethead label { color: #7BB8FF !important; }' +
					'html body .k_smilelink:hover { color: #FFB366 !important; }' +
					'html body .k_fastkwinput, html body .k_fastta, html body .k_packetbox .k_packetinp { background-color: #191C22 !important; border-color: #3E4554 !important; color: ' + darkTxt + ' !important; }' +
					'html body .k_fastsubmit { background-color: #2E6B47 !important; border-color: #3D885B !important; color: #FFFFFF !important; }' +
					'html body .k_fastsubmit:hover { background-color: #388257 !important; }' +
					'html body .k_pk_tag { background-color: #2E1F23 !important; border-color: #5C323B !important; color: #FF7B7B !important; }' +
					'html body .k_td_pdate { color: ' + darkMuted + ' !important; }' +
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
					'html body .topmenuo1 > li > a, html body .topmenuo2 > li > a, html body .topmenuo7 a, .rightboxa a, .thread1 td a, .k_thlist td a,' +
					'html body .kf_idx .indexlbtit2 a, html body .indexlbtit2 a, html body .k_rdforum, html body .k_rdforum a, html body .k_head_crumb,' +
					'.k_rdhead a, .k_head a, .k_content a, .k_flr_body a, .k_gjc_title a, .k_fav_title a, .k_prf_btn, .k_msg_tab, .k_pf_tab, .pages a, .katt_row .abtn {' +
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
					'html body .k_rdforum a:hover, html body .k_head_crumb:hover, html body .thread1 .threadtit1 a:hover, html body .k_thlist .k_tt_box a:hover { color: #FFB366 !important; }' +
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
					'html body .thread1 tr.kfc-kfol-follow td, html body .k_thlist tr.kfc-kfol-follow td { background-color: #2C241B !important; }' +
					'html body .thread1 tr.kfc-kfol-follow .kfc-thr-author a, html body .thread1 tr.kfc-kfol-follow td a.bl, html body .k_thlist tr.kfc-kfol-follow .kfc-thr-author a, html body .k_thlist tr.kfc-kfol-follow td a.bl { color: #FFB366 !important; font-weight: bold !important; }' +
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
					'.thread1 tr:hover td, .k_thlist tr:hover td { background-color: #262A34 !important; }' +
					'.thread1 td.kfc-thr-open a.kfc-thr-open-a, .k_thlist td.kfc-thr-open a.kfc-thr-open-a { color: #7BB8FF !important; }' +
					'.thread1 td.kfc-thr-open a.kfc-thr-open-a.is-lock, .k_thlist td.kfc-thr-open a.kfc-thr-open-a.is-lock { color: ' + darkMuted + ' !important; }' +
					'.thread1 td.kfc-thr-open a.kfc-thr-open-a.is-top, .k_thlist td.kfc-thr-open a.kfc-thr-open-a.is-top { color: #FF6B6B !important; }' +
					'.thread1 td.kfc-thr-stat .b_tit6 a, .k_thlist td.kfc-thr-stat ul li:first-child a { border-color: #343A46 !important; }' +
					'.thread1 .kfc-thr-rep, .k_thlist .kfc-thr-rep { color: #7BB8FF !important; }' +
					'.thread1 .kfc-thr-views, .k_thlist .kfc-thr-views { color: #767E90 !important; }' +
					'.thread1 .kfc-thr-time, .k_thlist .kfc-thr-time { color: ' + darkMuted + ' !important; }' +
					'.thread1 .kfc-thr-time.kfc-kfol-today, .k_thlist .kfc-thr-time.kfc-kfol-today, .kfc-kfol-today { color: #FF4DA6 !important; font-weight: bold !important; }' +
					'html body .k_rdfloor.kfc-kfol-follow, html body .readtext.k_flr.kfc-kfol-follow { background-color: #26211B !important; }' +
					'html body .k_rdfloor.kfc-kfol-follow .k_floorhead, html body .readtext.k_flr.kfc-kfol-follow .k_flr_head { background-color: #32281E !important; border-bottom-color: #5E452C !important; }' +
					'.ind_op_tx b, .k_rdhead_tit, .k_head_title, .k_prf_name, .k_prf_item b, html body .k_rdfloor .k_content, html body .k_flr .k_flr_body,' +
					'html body .k_rdfloor .k_floorhead, html body .k_rdfloor .k_floorhead > span:first-child, html body .k_flr .k_flr_head, html body .k_flr .kfc-kfol-floorno,' +
					'html body .k_rdfloor .k_floorhead .kfc-kfol-floorlink, html body .k_flr .k_flr_head .kfc-kfol-floorlink, html body .k_rdhead_meta b, html body .k_rdhead_meta strong,' +
					'html body .k_rdhead_meta span, html body .k_g26_tit, html body .kfc-kfol-goto, .kfc-theme-title .k_f18,' +
					'.ped_section, .ped_label {' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'.ind_op_tx i, .ind_prog_head, .k_fch, html body .k_rdhead_meta, .k_prf_meta, .k_prf_item span, .k_gjc_time, .k_gjc_from, .k_fav_forum a, .k_fav_author a,' +
					'html body .k_rdfloor .k_floorhead span[style*="999"], html body .k_rdfloor .k_floorfoot,' +
					'.kfc-custom-row label, .kfc-custom-val, .kfc-color-hex, .kfc-custom-tip, .kfc-kfol-opt, .kfc-kfol-inp-row label,' +
					'.ped_section small, .ped_field .ped_hint, .ped_statusbar {' +
						'color: ' + darkMuted + ' !important;' +
					'}' +
					'html body .k_rdfloor .k_floorhead, html body .k_flr .k_flr_head, .k_msg_tbl th, .kfc-kfol-dlg-h,' +
					'html body .k_rdfloor .k_floorhead .readcza, html body .k_rdfloor .readcza, html body .k_flr_head .k_pst_acts .k_act, html body .k_flr .readcza,' +
					'html body .k_rdfloor .kfc-kfol-mq-chk, html body .k_flr .kfc-kfol-mq-chk, html body .pages a, html body .k_rdfavor, html body .k_head_btn,' +
					'html body .k_rdhead_btns a, html body .k_rdreply, html body #read_tui, html body .k_g26_round,' +
					'html body .kfc-g26-link, html body .kfc-g26-btn, .kfc-mini-btn, .kfc-kfol-goto button,' +
					'.ped-draftbtn, input[type="submit"]:not(.ped_submit), input[type="button"],' +
					'button:not(.kfc-preset-btn):not(.kfc-preset-del):not(.kfc-preset-add):not(.k_prf_btn) {' +
						'background-color: #282D37 !important;' +
						'border-color: #3E4554 !important;' +
						'color: ' + darkTxt + ' !important;' +
					'}' +
					'html body .k_rdfloor .k_floorhead .readcza:hover, html body .k_rdfloor .readcza:hover, html body .k_flr_head .k_pst_acts .k_act:hover, html body .k_flr .readcza:hover,' +
					'html body .pages a:hover, html body .k_rdfavor:hover, html body .k_head_btn:hover, html body .k_rdreply:hover,' +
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
					'html body .k_rdfloor .k_content [style*="rgb(0, 0, 0)"], html body .k_rdfloor .k_content [style*="rgb(0,0,0)"],' +
					'html body .k_flr .k_flr_body font[color="black"], html body .k_flr .k_flr_body [style*="color:#000"], html body .k_flr .k_flr_body [style*="color: #000"],' +
					'html body .k_flr .k_flr_body [style*="color:#111"], html body .k_flr .k_flr_body [style*="color:#222"], html body .k_flr .k_flr_body [style*="color:#333"],' +
					'html body .k_flr .k_flr_body [style*="rgb(0, 0, 0)"], html body .k_flr .k_flr_body [style*="rgb(0,0,0)"] { color: ' + darkTxt + ' !important; }' +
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
					'.kf_fw_ig1, .kf_fw_ig2, .kf_fw_ig3, .kf_fw_ig4, .kf_fw_ig5, .kf_fw_ig1 td, .kf_fw_ig2 td, .kf_fw_ig3 td, .kf_fw_ig4 td, .kf_fw_ig5 td, .kf_fw_ig_title2, #boxtext { background-color: #20232A !important; border-color: #343A46 !important; color: ' + darkTxt + ' !important; }' +
					'.kf_fw_ig_title1, .kf_fw_ig_title4 { background-color: #2B3350 !important; color: #E2E8F8 !important; }' +
					'.kf_fw_ig_title2 a, .kf_fw_ig1 a:not(.kfc-box-all):not(.indregister):not(.ind01), .kf_fw_ig4 a { color: #7BB8FF !important; }' +
					'.kf_fw_ig_title2 a[style*="ff0000" i], .kf_fw_ig3 span[style*="ff0000" i], .kf_fw_ig1 a[style*="ff0f00" i] { color: #FF7B7B !important; }' +
					'.kf_fw_ig1 span[style*="0000CC" i], .kf_fw_ig1 span[style*="0000FF" i], .kf_fw_ig3 span[style*="0000FF" i], .kf_fw_ig4 span[style*="0000FF" i] { color: #7BB8FF !important; }' +
					'.kf_fw_ig1 span[style*="009900" i] { color: #6EDB7C !important; }' +
					'.kfc-mybp-bar, .kfc-mybp-sum, .kfc-ig-bar, .kfc-ig-ptbar, .kfc-ig-logbar { background-color: #242834 !important; border-color: #3A4150 !important; color: ' + darkTxt + ' !important; }' +
					'.kfc-mybp-bar label, .kfc-mybp-status, .kfc-ig-bar label, .kfc-arm-id, .kfc-arm-memo-btn { color: ' + darkMuted + ' !important; }' +
					'.kfc-mybp-log, .kfc-ig-qswap { background-color: #1A1D24 !important; border-color: #343A46 !important; color: ' + darkTxt + ' !important; }' +
					'.kfc-mybp-log-line, .kfc-ig-mat li, .kfc-ig-qswap-row { border-bottom-color: #2C313E !important; }' +
					'.kfc-arm-equipped td { background-color: #272E42 !important; }' +
					'.kfc-arm-badge { background-color: #2E3D66 !important; color: #9CCBFF !important; }' +
					'.kfc-arm-score { background-color: #262C3A !important; border-color: #3E4860 !important; color: #8AB4F8 !important; }' +
					'.kfc-arm-score.is-good { background-color: #1E3324 !important; border-color: #3D7A48 !important; color: #8CE884 !important; }' +
					'.kfc-arm-memo { background-color: #32261A !important; border-color: #6B4D2B !important; color: #FFB86C !important; }' +
					'.kfc-arm-useless { color: #61697A !important; }' +
					'.kfc-arm-final { background-color: #27231C !important; border-left-color: #FFB366 !important; color: #FFD08A !important; }' +
					'.kfc-item-lv { background-color: #262A35 !important; border-color: #3C4354 !important; color: #9DA7BA !important; }' +
					'.kfc-ig-expdiff { color: #6EDB7C !important; }' +
					'.kfc-ig-ptsum, .kfc-ig-ptprev { color: #7BB8FF !important; }' +
					'.kfc-ig-ptsum.is-over { color: #FF7878 !important; }' +
					'html body button.kfc-ig-danger, .kfc-ig-danger { color: #FF8888 !important; border-color: #7A3B42 !important; background-color: #2B1F23 !important; }' +
					'html body button.kfc-ig-danger:hover, .kfc-ig-danger:hover { background-color: #3D2024 !important; border-color: #B84A50 !important; color: #FFB8B8 !important; }' +
					'.kfc-ig-pkme td { background-color: #32261A !important; }' +
					'.kfc-upd-card { background-color: #1E222B !important; border-color: #46506A !important; color: ' + darkTxt + ' !important; box-shadow: 0 6px 22px rgba(0,0,0,0.6) !important; }' +
					'.kfc-upd-h { background-color: #262B38 !important; border-bottom-color: #3A4254 !important; color: #7BB8FF !important; }' +
					'.kfc-upd-x { color: ' + darkMuted + ' !important; }' +
					'.kfc-upd-x:hover { background-color: #343B49 !important; border-color: #4D5668 !important; color: #FF7B7B !important; }' +
					'.kfc-upd-list li { color: ' + darkTxt + ' !important; }' +
					'.kfc-upd-f { background-color: #242834 !important; border-top-color: #3A4254 !important; }' +
					'.kfc-upd-f label { color: ' + darkMuted + ' !important; }' +
					'.kfc-rate-err { color: #FF7878 !important; }' +
					'.kfc-rate-warn { color: #FFB86C !important; }' +
					'.kfc-rate-badge { background-color: #3B2024 !important; border-color: #7A3B42 !important; color: #FF9494 !important; }' +
					'.kfc-rate-badge.is-warn { background-color: #332718 !important; border-color: #7A5A2B !important; color: #FFD08A !important; }' +
					'.kfc-post-helper, .kfc-bank-batch { background-color: #242834 !important; border-color: #3A4150 !important; color: ' + darkTxt + ' !important; }' +
					'.kfc-kw-warn { color: #FF8888 !important; }' +
					'.kfc-stat-tbl th { background-color: #262A34 !important; border-color: #3A4150 !important; color: #7BB8FF !important; }' +
					'.kfc-stat-tbl td { border-color: #2F3542 !important; color: ' + darkTxt + ' !important; }' +
					'.k_bank_head, .k_bank_card { background-color: #20232A !important; border-color: #343A46 !important; color: ' + darkTxt + ' !important; box-shadow: none !important; }' +
					'.k_bank_tit, .k_bank_sec { color: #7BB8FF !important; }' +
					'.k_bank_tip, .k_bank_stats span { color: ' + darkMuted + ' !important; border-color: #2F3542 !important; }' +
					'.k_bank_note { background-color: #242834 !important; color: ' + darkMuted + ' !important; border-color: #343A46 !important; }' +
					'.k_bank_mine { background-color: #262C38 !important; border-color: #3A4458 !important; color: ' + darkTxt + ' !important; }' +
					'.k_bank_stats b, .k_bank_mine b { color: #FFB86C !important; }' +
					'.k_bank_btn { background-color: #2E6B47 !important; border-color: #3D885B !important; color: #FFFFFF !important; }' +
					'.kf_no11, .kf_no11 tr, .kf_no11 td { background-color: #20232A !important; border-color: #343A46 !important; color: ' + darkTxt + ' !important; }' +
					'.kf_no11 tr:hover td { background-color: #282D38 !important; }' +
					'.kf_no11 a { color: #7BB8FF !important; }' +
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
			if (isMobilePage) {
				css.push(
					'html body .k_tl_head, html body .k_read_head, html body .k_fp,' +
					'html body .k_msg_tip, html body .k_att_row, html body .katt_row,' +
					'html body .read_fds:not(.k_packetip), html body .k_read_content blockquote, html body blockquote,' +
					'html body #smiliebox, html body .kfc-m-emoji-box, html body .indfield td,' +
					'html body .topthread a[style*="FF6666" i],' +
					'html body .kfc-kfol-dlg, html body .kfc-kfol-toast, html body .kfc-kfol-memo {' +
						'background-color: ' + customColor + ' !important;' +
					'}'
				);
			} else {
				css.push(
					'html body .k_head, html body .k_rdhead, html body .k_fastpost, html body .kf_flink,' +
					'html body .k_g26_arena, html body .kshs_body, html body .k_gme .card,' +
					'html body .k_msgbox, html body .k_prf, html body .k_msg, html body .k_pf,' +
					'html body .k_gjc, html body .k_fav, html body .k_pm, html body .k_lv2_card,' +
					'html body .katt_box, html body .kf_auth_box, html body .k_fav_catea, html body .k_pf_tab_adm,' +
					'html body .kfc-kfol-dlg, html body .kfc-kfol-toast, html body .kfc-upd-box,' +
					'html body .kfc-mybp-sum, html body .kfc-ig-qswap, html body .kfc-kfol-memo,' +
					'html body .kfc-g26-btn:hover, html body .kfc-g26-link:hover,' +
					'html body .kf_idx .indexlbtc a.kfc-kfol-end:hover, html body .indexlbtc a.kfc-kfol-end:hover {' +
						'background-color: ' + customColor + ' !important;' +
					'}'
				);
			}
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
					'html #alldiv:has(.k_rdfloor), html #alldiv:has(.k_flr) { background-color: ' + readMainBg + ' !important; }' +
					'html body .k_rdfloor, html body .readtext.k_flr { background-color: ' + postWhiteBg + ' !important; }' +
					'html body .k_rdfloor.kfc-kfol-follow, html body .readtext.k_flr.kfc-kfol-follow { background-color: ' + postFollowBg + ' !important; }' +
					'html body .k_rdfloor .k_floormain, html body .readtext.k_flr .k_flr_main { background-color: transparent !important; }' +
					'html body .k_rdhead, html body .k_head, html body .k_fastpost { background-color: ' + postCreamBg + ' !important; }' +
					'html body form[name="FORM"] textarea[name="atc_content"], html body form[name="FORM"] input.input, html body .k_fastta, html body .k_fastkwinput { background-color: ' + postInputBg + ' !important; }'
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
						'html body .thread1 tr.kfc-kfol-follow td, html body .k_thlist tr.kfc-kfol-follow td {' +
							'background-color: ' + fSoftBg + ' !important;' +
						'}' +
						'html body .thread1 tr.kfc-kfol-follow td:first-child, html body .k_thlist tr.kfc-kfol-follow td:first-child {' +
							'box-shadow: inset 3px 0 0 0 ' + followFc + ' !important;' +
						'}' +
						'html body .thread1 tr.kfc-kfol-follow .kfc-thr-author a,' +
						'html body .thread1 tr.kfc-kfol-follow td a.bl,' +
						'html body .k_thlist tr.kfc-kfol-follow .kfc-thr-author a,' +
						'html body .k_thlist tr.kfc-kfol-follow td a.bl {' +
							'color: ' + followFc + ' !important;' +
							'font-weight: bold !important;' +
						'}' +
						'html body .k_rdfloor.kfc-kfol-follow, html body .readtext.k_flr.kfc-kfol-follow {' +
							'border: 2px solid ' + followFc + ' !important;' +
							'box-shadow: 0 0 6px 2px ' + fGlow + ' !important;' +
							'background-color: ' + fFloorBg + ' !important;' +
						'}' +
						'html body .k_rdfloor.kfc-kfol-follow .k_floormain, html body .readtext.k_flr.kfc-kfol-follow .k_flr_main {' +
							'box-shadow: inset 1px 1px 2px 1px ' + followFc + ' !important;' +
						'}' +
						'html body .k_rdfloor.kfc-kfol-follow .k_floorhead, html body .readtext.k_flr.kfc-kfol-follow .k_flr_head {' +
							'background-color: ' + fTagBg + ' !important;' +
							'border-bottom-color: ' + fBorder + ' !important;' +
						'}'
					);
				}
			}
		}

		if (hasCustomFont) {
			css.push('.k_rdfloor .k_content, .k_flr .k_flr_body, .k_read_content, .tpc_content { font-size: ' + KFOL_CFG.threadFontSize + 'px !important; line-height: 1.65 !important; }');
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
						if (root.id === 'kf_information' || (root.querySelector && root.querySelector('#kf_information'))) {
							syncMyTopicsLinks();
						}
					}
					// 左侧栏（最新被推帖 / 最新主题帖）流式解析即刻过滤（标题关键词 + 本地被动缓存屏蔽用户）
					if ((root.classList && (root.classList.contains('kf_ils') || (root.classList.contains('rightboxa') && !root.classList.contains('kfc-theme-box')))) ||
						(root.tagName === 'A' && root.closest && root.closest('.kf_ils .rightboxa:not(.kfc-theme-box)')) ||
						(root.querySelector && root.querySelector('.kf_ils .rightboxa:not(.kfc-theme-box)'))) {
						filterSidebarThreads(root);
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
						var btnsHost = (root.classList && (root.classList.contains('k_rdhead_btns') || root.classList.contains('k_head_acts')))
							? root
							: root.querySelector('.k_rdhead_btns, .k_head_acts');
						if (btnsHost) mountGotoFloorBox(btnsHost);
					}
					if (location.pathname === '/thread.php') {
						if (root.tagName === 'TR' && root.closest && root.closest('.thread1, .k_thlist')) {
							enhanceThreadRow(root);
						} else if (root.tagName === 'TD' && root.parentNode && root.parentNode.tagName === 'TR' && root.closest && root.closest('.thread1, .k_thlist')) {
							enhanceThreadRow(root.parentNode);
						} else {
							var trs = root.querySelectorAll('.thread1 tr, .k_thlist tr');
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

			// 9. 版块列表页 (.thread1 / .k_thlist) 流式还原旧版结构（不依赖内建助手开关）
			if (location.pathname === '/thread.php') {
				if (root.tagName === 'TR' && root.closest && root.closest('.thread1, .k_thlist')) {
					restoreClassicThreadRow(root);
				} else if (root.tagName === 'TD' && root.parentNode && root.parentNode.tagName === 'TR' && root.closest && root.closest('.thread1, .k_thlist')) {
					restoreClassicThreadRow(root.parentNode);
				} else if (root.querySelectorAll) {
					var cTrs = root.querySelectorAll('.thread1 tr, .k_thlist tr');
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

	/* 多重引用摘要提取与编辑器写入（兼容第三方表情贴纸增强插件 Stickers_PlusPlus 可视化编辑） */
	function extractCleanQuoteSnippet(contentEl) {
		if (!contentEl) return '';
		var clone = contentEl.cloneNode(true);
		clone.querySelectorAll('fieldset, blockquote, .quote, .k_flr_kw, .k_gjcfs, .k_flr_hide, script, style').forEach(function (n) {
			if (n.parentNode) n.parentNode.removeChild(n);
		});
		var txt = (clone.textContent || '').replace(/\s+/g, ' ').trim();
		if (!txt) {
			txt = (contentEl.textContent || '').replace(/\s+/g, ' ').trim();
		}
		txt = txt
			.replace(/\[(?:attachment|upload)=\d+\]/gi, '[附件]')
			.replace(/\[\/?(?:quote|code)\]/gi, '');
		return txt.slice(0, 120);
	}

	function insertMultiQuotesToReply(ta, mqList) {
		var quotes = mqList.map(function (item) {
			return '[quote]引用 ' + item.floor + ' (' + item.author + '):\n' + item.snippet + '[/quote]\n';
		}).join('\n');
		if (!ta) {
			copyTextSafe(quotes, '当前页无快速回复框，已将 ' + mqList.length + ' 条引用复制到剪贴板。');
			return;
		}
		ta.value = (ta.value ? ta.value + '\n' : '') + quotes;
		ta.dispatchEvent(new Event('input', { bubbles: true }));
		ta.dispatchEvent(new Event('change', { bubbles: true }));
		var sppEd = document.querySelector('.StickerPPHtmlEditer');
		var sppPanel = sppEd ? (sppEd.closest('.StickerPPHtmlEditerP') || sppEd) : null;
		var sppVisible = !!(sppPanel && getComputedStyle(sppPanel).display !== 'none');
		if (sppVisible && sppEd) {
			var htmlQuotes = mqList.map(function (item) {
				return '<fieldset><legend>quote:</legend>引用 ' + escapeHtml(item.floor) + ' (' + escapeHtml(item.author) + '):<br>' + escapeHtml(item.snippet) + '</fieldset><br>';
			}).join('');
			sppEd.innerHTML += htmlQuotes;
			sppEd.focus();
			sppEd.scrollIntoView({ behavior: 'smooth', block: 'center' });
		} else {
			ta.focus();
			ta.scrollIntoView({ behavior: 'smooth', block: 'center' });
		}
		showToast('已插入 ' + mqList.length + ' 条楼层引用到回复框。');
	}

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

	function getForumNowParts() {
		var d = new Date(Date.now() + 8 * 3600 * 1000);
		return {
			dateStr: d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'),
			minutesOfDay: d.getUTCHours() * 60 + d.getUTCMinutes()
		};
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
		var hasDesktopQuit = !!document.querySelector('#kf_information a[href*="login.php?action=quit"]');
		var hasMobileQuit = !!document.querySelector('#top_thread a[href*="login.php?action=quit"]');
		return { name: name, uid: uid, loggedIn: !!(uid || hasDesktopQuit || (isMobilePage && hasMobileQuit)) };
	}

	var DAILY_BONUS_STATE_KEY = 'kf_classic_kfol_bonus_state_v2';

	function loadDailyBonusMap() {
		var map = null;
		try {
			var raw = hasGM ? GM_getValue(DAILY_BONUS_STATE_KEY, null) : null;
			if (!raw && typeof localStorage !== 'undefined') {
				raw = localStorage.getItem(DAILY_BONUS_STATE_KEY);
			}
			if (typeof raw === 'string' && raw) map = JSON.parse(raw);
			else if (raw && typeof raw === 'object') map = raw;
		} catch (e) {}
		return (map && typeof map === 'object' && !Array.isArray(map)) ? map : {};
	}

	function saveDailyBonusMap(map) {
		var str = JSON.stringify(map || {});
		try {
			if (hasGM) GM_setValue(DAILY_BONUS_STATE_KEY, str);
		} catch (e) {}
		try {
			if (typeof localStorage !== 'undefined') localStorage.setItem(DAILY_BONUS_STATE_KEY, str);
		} catch (e) {}
	}

	function getDailyBonusUserKey(userOpt) {
		var u = userOpt || getCurrentUserInfo();
		return (u && u.uid) ? ('u' + u.uid) : 'default';
	}

	function updateDailyBonusState(userKey, patch) {
		var map = loadDailyBonusMap();
		var cur = (map[userKey] && typeof map[userKey] === 'object') ? map[userKey] : {};
		map[userKey] = Object.assign({}, cur, patch);
		// 仅保留最近少量账号记录，避免冗余膨胀
		var keys = Object.keys(map);
		if (keys.length > 10) {
			for (var i = 0; i < keys.length - 10; i++) delete map[keys[i]];
		}
		saveDailyBonusMap(map);
	}

	function clearDailyBonusBackoff(userOpt) {
		var userKey = getDailyBonusUserKey(userOpt);
		var map = loadDailyBonusMap();
		if (map[userKey]) {
			delete map[userKey];
			saveDailyBonusMap(map);
		}
	}

	function extractDailyBonusClaimInfo(html) {
		var href = '';
		var rewardText = '';
		try {
			var doc = new DOMParser().parseFromString(html, 'text/html');
			var links = doc.querySelectorAll('a[href*="kf_growup.php"]');
			for (var i = 0; i < links.length; i++) {
				var rawHref = (links[i].getAttribute('href') || '').trim();
				if (!rawHref) continue;
				var resolved = new URL(rawHref, location.origin + '/');
				if (/\/kf_growup\.php$/i.test(resolved.pathname) &&
					resolved.searchParams.get('ok') === '3' &&
					resolved.searchParams.get('safeid')) {
					href = resolved.pathname.replace(/^\/+/, '') + resolved.search;
					rewardText = (links[i].textContent || '').trim();
					break;
				}
			}
		} catch (e) {}
		if (!href) {
			var m = html.match(/href=["']([^"']*kf_growup\.php\?(?:ok=3&(?:amp;)?safeid=[^"'&\s]+|safeid=[^"'&\s]+&(?:amp;)?ok=3)[^"']*)["']/i);
			if (m) {
				href = m[1].replace(/&amp;/g, '&').replace(/^\/+/, '');
				var rm = html.match(/你可以领取\s*([^<]+)/);
				if (rm) rewardText = rm[1].trim();
			}
		}
		if (rewardText) {
			rewardText = rewardText.replace(/^你可以领取\s*/, '').replace(/请点击这里/g, '').trim();
		}
		return href ? { href: href, rewardText: rewardText } : null;
	}

	function runDailyBonus(manual, userOpt) {
		var nowMs = Date.now();
		var forumNow = getForumNowParts();
		var today = forumNow.dateStr;
		var userKey = getDailyBonusUserKey(userOpt);

		if (!manual) {
			var st = loadDailyBonusMap()[userKey];
			if (st) {
				if (st.doneDate === today) return;
				if (st.nextTryAt && nowMs < st.nextTryAt) return;
			}
			// 写入 60 秒并发锁，避免多标签同时打开时重复请求
			updateDailyBonusState(userKey, { nextTryAt: nowMs + 60 * 1000 });
		}

		var growupUrl = location.origin + '/kf_growup.php?t=' + Date.now();
		fetch(growupUrl, { credentials: 'same-origin', cache: 'no-store' })
			.then(function (r) {
				if (!r.ok) throw new Error('HTTP ' + r.status);
				var finalUrl = r.url || '';
				return r.text().then(function (html) {
					return { html: html, finalUrl: finalUrl };
				});
			})
			.then(function (res) {
				var html = res.html || '';
				if (/\/login\.php\b/i.test(res.finalUrl) || /name=["']pwpwd["']/i.test(html)) {
					updateDailyBonusState(userKey, { nextTryAt: Date.now() + 5 * 60 * 1000 });
					if (manual) showToast('KFOnline 助手：未检测到登录状态，请先登录后再领取。');
					return;
				}

				var claimInfo = extractDailyBonusClaimInfo(html);
				if (claimInfo) {
					var sep = claimInfo.href.indexOf('?') === -1 ? '?' : '&';
					var claimUrl = location.origin + '/' + claimInfo.href.replace(/^\/+/, '') + sep + 't=' + Date.now();
					return fetch(claimUrl, { credentials: 'same-origin', cache: 'no-store' })
						.then(function (r2) {
							if (!r2.ok) throw new Error('HTTP ' + r2.status);
							var finalClaimUrl = r2.url || '';
							return r2.text().then(function (claimHtml) {
								return { claimHtml: claimHtml, finalClaimUrl: finalClaimUrl };
							});
						})
						.then(function (claimRes) {
							var claimHtml = claimRes.claimHtml || '';
							var isLoginOrErr = /\/login\.php\b/i.test(claimRes.finalClaimUrl) ||
								/name=["']pwpwd["']|安全码错误|错误的安全码|安全验证失败|还未登录|请先登录|操作过于频繁/i.test(claimHtml);
							var isSuccess = !isLoginOrErr && /领取成功|今天的每日奖励已经领过了|每日奖励[^<]{0,20}已经领过/i.test(claimHtml);
							if (isSuccess) {
								updateDailyBonusState(userKey, { doneDate: today, nextTryAt: 0 });
								if (location.pathname === '/kf_growup.php') {
									document.querySelectorAll('a[href*="kf_growup.php"][href*="ok=3"]').forEach(function (a) {
										a.setAttribute('href', 'javascript:;');
										a.textContent = '今天的每日奖励已经领过了（已由助手自动领取）。';
									});
								}
								showToast(
									'KFOnline 助手：已自动领取今日神秘奖励' + (claimInfo.rewardText ? '（' + claimInfo.rewardText + '）' : '！'),
									5000
								);
							} else {
								updateDailyBonusState(userKey, { nextTryAt: Date.now() + 5 * 60 * 1000 });
								if (manual) showToast('KFOnline 助手：领取请求未返回成功提示，请稍后重试或手动前往神秘奖励页确认。', 4500);
							}
						});
				} else if (/今天的每日奖励已经领过了|每日奖励[^<]{0,20}已经领过/i.test(html)) {
					// 北京时间 00:00~00:19 可能尚未完成跨日结算，短退避 10 分钟；00:20 后确认今日已领
					if (forumNow.minutesOfDay >= 20) {
						updateDailyBonusState(userKey, { doneDate: today, nextTryAt: 0 });
					} else {
						updateDailyBonusState(userKey, { nextTryAt: Date.now() + 10 * 60 * 1000 });
					}
					if (manual) showToast('KFOnline 助手：今日神秘奖励已领取。');
				} else {
					// 页面异常（如临时维护/风控页/结构未加载）：绝不写死当日已领，5 分钟后自动重试
					updateDailyBonusState(userKey, { nextTryAt: Date.now() + 5 * 60 * 1000 });
					if (manual) showToast('KFOnline 助手：未能识别神秘奖励页面状态，请稍后重试或手动前往神秘奖励页查看。', 4500);
				}
			})
			.catch(function () {
				updateDailyBonusState(userKey, { nextTryAt: Date.now() + 5 * 60 * 1000 });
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
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="autoDailyBonus"> 自动领取每日神秘奖励（每日一次，任意已登录页面自动检测）</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="batchOpenBox"> 物品争夺全套增强（开盒一条龙/熔炼/出售/配点/光环/商店/排行）</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="igAlwaysOpenPoint"> 争夺首页默认展开个人属性与配点区</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="selfRateEnhance"> 自助评分体积错标高亮/警告与负倒计时自动刷新</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="smLevelRankAlert"> 首页神秘等级升级与神秘系数排名变动提醒</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="showUpdateNotice"> 版本更新后右上角弹出更新日志提示</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="turnPageViaKeyboard"> 左右方向键快捷翻页</label>' +
						'<div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:6px;">' +
							'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-kfol-bonus-now">立即检测并领取今日神秘奖励</button>' +
							'<button type="button" class="kfc-mini-btn" id="kfc-kfol-view-upd">查看 v' + SCRIPT_VERSION + ' 更新日志</button>' +
						'</div>' +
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
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="saveBuyThreadLog"> 买帖自动记录历史 + 帖子页「楼层统计 / 批量买帖 / 购买记录」</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="autoBackupPost"> 提交发帖自动备份正文 + 引用 BBCode 修复 + 关键词校验</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="autoReplaceManualImg"> 自动展开手动点击图片链接</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="modifyOtherDomain"> 统一站内其它绯月域名链接</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="copyCodeLink"> 代码块一键复制按钮</label>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="preventCloseWhenEdit"> 撰写回复时防误关页面</label>' +
						'<div class="kfc-kfol-inp-row"><label>每页楼层数</label><input type="number" data-n="perPageFloorNum" min="5" max="100" style="max-width:90px;"> <span style="color:#888;">（与个人资料每页回复数一致，默认 20）</span></div>' +
						'<div class="kfc-kfol-inp-row"><label>正文自定义字号</label><input type="number" data-n="threadFontSize" min="0" max="28" style="max-width:90px;"> <span style="color:#888;">px（0 为默认 14px）</span></div>' +
						'<div class="kfc-kfol-inp-row"><label>自定义本人等级色</label><input type="text" data-s="customMySmColor" placeholder="留空不改，例如 #009CFF（仅自己可见）"></div>' +
					'</fieldset>' +
					'<fieldset><legend>屏蔽 / 关注 / 用户备注</legend>' +
						'<label class="kfc-kfol-opt"><input type="checkbox" data-k="blockUserAtTips"> 屏蔽被拉黑用户的「被 @ 提醒」记录</label>' +
						'<div class="kfc-kfol-inp-row"><label>屏蔽用户名</label><textarea rows="2" data-s="blockUsers" placeholder="逗号/换行分隔；支持版块限定如 用户名@fid:5,56 或 用户名@!fid:16；兼容旧版 KFOL JSON"></textarea></div>' +
						'<div class="kfc-kfol-inp-row"><label>屏蔽标题关键词</label><input type="text" data-s="blockKeywords" placeholder="逗号分隔；支持正则 /词A.*词B/i 与版块限定 词@fid:5 或 词@!fid:16"></div>' +
						'<div style="color:#777;font-size:11px;margin:-2px 0 6px;">说明：左侧栏（最新被推帖/最新主题帖）自动生效标题关键词屏蔽，并通过本地零请求被动缓存同步隐藏已浏览过的屏蔽用户帖子。</div>' +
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
		var viewUpdBtn = mask.querySelector('#kfc-kfol-view-upd');
		if (viewUpdBtn) {
			viewUpdBtn.addEventListener('click', function () {
				mask.remove();
				showUpdateNoticePopup(true);
			});
		}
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
			var wasAutoDailyBonus = !!KFOL_CFG.autoDailyBonus;
			KFOL_CFG = next;
			saveKfolCfg(KFOL_CFG);
			if (next.autoDailyBonus && !wasAutoDailyBonus) {
				clearDailyBonusBackoff();
			}
			location.reload();
		});
	}
	openKfolDialogRef = openKfolDialog;

	var kfolBlockedUsers = parseList(KFOL_CFG.blockUsers).map(function (s) { return s.toLowerCase(); });
	var kfolBlockedKws = parseList(KFOL_CFG.blockKeywords).map(function (s) { return s.toLowerCase(); });
	var kfolFollowUsers = parseList(KFOL_CFG.followUsers).map(function (s) { return s.toLowerCase(); });

	function getCurrentPageFid() {
		var m = (location.search || '').match(/[?&]fid=(\d+)/);
		if (m) return m[1];
		var forumA = document.querySelector('.k_rdforum a[href*="thread.php?fid="], .k_read_fname[href*="thread.php?fid="]');
		if (forumA) {
			var m2 = (forumA.getAttribute('href') || '').match(/fid=(\d+)/);
			if (m2) return m2[1];
		}
		return '';
	}

	function parseScopedRule(rawStr) {
		var s = String(rawStr || '').trim();
		var mode = 'all';
		var fids = [];
		var scopeM = s.match(/^(.*?)@(!?)fid:([\d,|]+)$/i);
		if (scopeM) {
			s = scopeM[1].trim();
			mode = scopeM[2] === '!' ? 'exclude' : 'include';
			fids = scopeM[3].split(/[,|]/).filter(Boolean);
		}
		var re = null;
		var reM = s.match(/^\/(.+)\/([gimsuy]*)$/);
		if (reM) {
			try { re = new RegExp(reM[1], reM[2] || 'i'); } catch (e) { re = null; }
		}
		return { text: s.toLowerCase(), re: re, mode: mode, fids: fids };
	}

	var kfolBlockedUserRules = parseList(KFOL_CFG.blockUsers).map(parseScopedRule);
	var kfolBlockedKwRules = parseList(KFOL_CFG.blockKeywords).map(parseScopedRule);

	function ruleAppliesToFid(rule, fid) {
		if (rule.mode === 'all') return true;
		if (!fid) return rule.mode === 'exclude';
		var inList = rule.fids.indexOf(String(fid)) !== -1;
		return rule.mode === 'include' ? inList : !inList;
	}

	function isBlockedUserInFid(uname, fid) {
		var u = String(uname || '').trim().toLowerCase();
		if (!u) return false;
		for (var i = 0; i < kfolBlockedUserRules.length; i++) {
			var r = kfolBlockedUserRules[i];
			if (!ruleAppliesToFid(r, fid)) continue;
			if (r.re ? r.re.test(u) : (r.text && r.text === u)) return true;
		}
		return false;
	}

	function matchesBlockedKw(title, fid) {
		var t = String(title || '');
		var tl = t.toLowerCase();
		for (var i = 0; i < kfolBlockedKwRules.length; i++) {
			var r = kfolBlockedKwRules[i];
			if (!ruleAppliesToFid(r, fid)) continue;
			if (r.re) {
				if (r.re.test(t)) return true;
			} else if (r.text && tl.indexOf(r.text) !== -1) {
				return true;
			}
		}
		return false;
	}

	/* 左侧栏（最新被推帖 / 最新主题帖）关键词屏蔽 + 方案 A 零请求本地被动缓存（tid -> 作者 / fid） */
	var TID_AUTHOR_CACHE_KEY = 'kf_classic_tid_author_v1';
	var TID_AUTHOR_CACHE_MAX = 800;
	var tidAuthorCache = null;
	var tidAuthorCacheDirty = false;
	var tidAuthorSaveTimer = null;
	var sidebarRefilterTimer = null;

	function loadTidAuthorCache() {
		if (tidAuthorCache) return tidAuthorCache;
		var map = Object.create(null);
		var raw = null;
		try {
			raw = hasGM ? GM_getValue(TID_AUTHOR_CACHE_KEY, null) : null;
			if (!raw && typeof localStorage !== 'undefined') {
				raw = localStorage.getItem(TID_AUTHOR_CACHE_KEY);
			}
			var parsed = typeof raw === 'string' ? JSON.parse(raw) : (raw && typeof raw === 'object' ? raw : null);
			if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
				var keys = Object.keys(parsed);
				var start = keys.length > TID_AUTHOR_CACHE_MAX ? keys.length - TID_AUTHOR_CACHE_MAX : 0;
				for (var i = start; i < keys.length; i++) {
					var k = keys[i];
					if (!/^t\d+$/.test(k)) continue;
					var v = parsed[k];
					if (typeof v === 'string' && v) {
						map[k] = v;
					} else if (Array.isArray(v) && typeof v[0] === 'string' && v[0]) {
						map[k] = v[1] ? [v[0], String(v[1])] : v[0];
					}
				}
			}
		} catch (e) {}
		tidAuthorCache = map;
		return tidAuthorCache;
	}

	function flushTidAuthorCache() {
		if (tidAuthorSaveTimer) {
			clearTimeout(tidAuthorSaveTimer);
			tidAuthorSaveTimer = null;
		}
		if (!tidAuthorCacheDirty || !tidAuthorCache) return;
		tidAuthorCacheDirty = false;
		var keys = Object.keys(tidAuthorCache);
		if (keys.length > TID_AUTHOR_CACHE_MAX) {
			var excess = keys.length - TID_AUTHOR_CACHE_MAX;
			for (var i = 0; i < excess; i++) delete tidAuthorCache[keys[i]];
		}
		var str = '';
		try { str = JSON.stringify(tidAuthorCache); } catch (e) { return; }
		try { if (hasGM) GM_setValue(TID_AUTHOR_CACHE_KEY, str); } catch (e) {}
		try { if (typeof localStorage !== 'undefined') localStorage.setItem(TID_AUTHOR_CACHE_KEY, str); } catch (e) {}
	}

	function scheduleTidAuthorSave() {
		tidAuthorCacheDirty = true;
		if (tidAuthorSaveTimer) return;
		tidAuthorSaveTimer = setTimeout(flushTidAuthorCache, 180);
	}

	try { window.addEventListener('pagehide', flushTidAuthorCache); } catch (e) {}

	function extractTidFromHref(href) {
		var m = String(href || '').match(/[?&]tid=(\d+)/i);
		return m ? m[1] : '';
	}

	function getTidAuthor(tid) {
		if (!tid || !/^\d+$/.test(String(tid))) return null;
		var cache = loadTidAuthorCache();
		var val = cache['t' + tid];
		if (!val) return null;
		if (typeof val === 'string') return { u: val, f: '' };
		if (Array.isArray(val) && val[0]) return { u: val[0], f: val[1] ? String(val[1]) : '' };
		return null;
	}

	function scheduleSidebarRefilter() {
		if (isMobilePage || sidebarRefilterTimer) return;
		sidebarRefilterTimer = setTimeout(function () {
			sidebarRefilterTimer = null;
			filterSidebarThreads();
		}, 0);
	}

	function recordTidAuthor(tid, author, fid) {
		if (!KFOL_ENABLED) return;
		var cleanTid = String(tid || '').trim();
		var cleanAuthor = String(author || '').trim().toLowerCase();
		var cleanFid = String(fid || '').trim();
		if (!/^\d+$/.test(cleanTid) || !cleanAuthor) return;
		var cache = loadTidAuthorCache();
		var key = 't' + cleanTid;
		var prev = cache[key];
		var prevU = typeof prev === 'string' ? prev : (Array.isArray(prev) ? prev[0] : '');
		var prevF = Array.isArray(prev) && prev[1] ? String(prev[1]) : '';
		var nextF = cleanFid || prevF;
		var changed = (prevU !== cleanAuthor) || (prevF !== nextF);
		if (prev) delete cache[key];
		cache[key] = nextF ? [cleanAuthor, nextF] : cleanAuthor;
		if (changed || !prev) {
			scheduleTidAuthorSave();
		}
		if (!isMobilePage && isBlockedUserInFid(cleanAuthor, nextF)) {
			scheduleSidebarRefilter();
		}
	}

	function filterSidebarLink(a) {
		if (!KFOL_ENABLED || isMobilePage || !a) return;
		var titEl = a.querySelector('.righttita');
		var title = (titEl ? titEl.textContent : '') || a.getAttribute('title') || a.textContent || '';
		var tid = extractTidFromHref(a.getAttribute('href'));
		var cached = tid ? getTidAuthor(tid) : null;
		var cachedUser = cached ? cached.u : '';
		var cachedFid = cached ? cached.f : '';
		var shouldBlock = false;
		if (matchesBlockedKw(title, cachedFid)) {
			shouldBlock = true;
		} else if (cachedUser && isBlockedUserInFid(cachedUser, cachedFid)) {
			shouldBlock = true;
		}
		a.classList.toggle('kfc-kfol-blocked', shouldBlock);
	}

	function filterSidebarThreads(root) {
		if (!KFOL_ENABLED || isMobilePage) return;
		var scope = root || document;
		if (!scope || !scope.querySelectorAll) return;
		if (scope.tagName === 'A' && scope.closest && scope.closest('.kf_ils .rightboxa:not(.kfc-theme-box)')) {
			if (/[?&]tid=\d+/i.test(scope.getAttribute('href') || '')) filterSidebarLink(scope);
			return;
		}
		var boxes = [];
		if (scope.classList && scope.classList.contains('rightboxa') && !scope.classList.contains('kfc-theme-box') && scope.closest && scope.closest('.kf_ils')) {
			boxes = [scope];
		} else {
			boxes = scope.querySelectorAll('.kf_ils .rightboxa:not(.kfc-theme-box)');
		}
		for (var i = 0; i < boxes.length; i++) {
			var links = boxes[i].querySelectorAll('a[href*="read.php"]');
			for (var j = 0; j < links.length; j++) {
				filterSidebarLink(links[j]);
			}
		}
	}

	var UID_CACHE_KEY = 'kf_classic_uid_v1';

	function resolveMyTopicsHref() {
		var u = getCurrentUserInfo();
		if (u && u.uid) {
			try { localStorage.setItem(UID_CACHE_KEY, u.uid); } catch (e) {}
			return 'search.php?authorid=' + encodeURIComponent(u.uid);
		}
		var hasLoginEntry = !!document.querySelector('#kf_topuser a[href^="login.php"], #kf_information a[href^="login.php"], #top_thread a[href^="login.php"]');
		if (hasLoginEntry) {
			try { localStorage.removeItem(UID_CACHE_KEY); } catch (e) {}
			return 'login.php';
		}
		try {
			var cached = localStorage.getItem(UID_CACHE_KEY);
			if (cached && /^\d+$/.test(cached)) {
				return 'search.php?authorid=' + encodeURIComponent(cached);
			}
		} catch (e) {}
		return 'javascript:;';
	}

	function syncMyTopicsLinks() {
		var href = resolveMyTopicsHref();
		var ids = ['kfc-kfol-fastnav-mytopics', 'kfc-m-fastnav-mytopics'];
		for (var i = 0; i < ids.length; i++) {
			var a = document.getElementById(ids[i]);
			if (a) a.setAttribute('href', href);
		}
		return href;
	}

	function bindMyTopicsClick(a) {
		if (!a) return;
		a.addEventListener('click', function (e) {
			var prev = a.getAttribute('href') || '';
			var href = syncMyTopicsLinks();
			if (!href || href === 'javascript:;') {
				e.preventDefault();
				showToast('请先登录后查看我的主题');
			} else if (prev === 'javascript:;' && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
				e.preventDefault();
				window.location.href = href;
			}
		});
	}

	function mountFastNavMenu(navUl) {
		if (!KFOL_ENABLED || !KFOL_CFG.fastNavMenu || !navUl) return;
		if (document.getElementById('kfc-kfol-fastnav')) {
			syncMyTopicsLinks();
			return;
		}
		var myTopicsHref = resolveMyTopicsHref();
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
				'<li><a href="' + myTopicsHref + '" id="kfc-kfol-fastnav-mytopics">我的主题</a></li>' +
				'<li><a href="profile.php?action=favor">我的收藏夹</a></li>' +
				'<li><a href="message.php">我的短消息</a></li>' +
				'<li><a href="hack.php?H_name=bank">贡献转账</a></li>' +
				'<li><a href="javascript:;" id="kfc-kfol-fastnav-cfg">助手设置…</a></li>' +
			'</ul>';
		bindMyTopicsClick(fnLi.querySelector('#kfc-kfol-fastnav-mytopics'));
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
		var title = a.getAttribute('title') || a.textContent || '';
		var idxTid = extractTidFromHref(a.getAttribute('href'));
		if (idxTid && uname) recordTidAuthor(idxTid, uname, '');
		if (isBlockedUserInFid(uname, '') || matchesBlockedKw(title, '')) {
			row.classList.add('kfc-kfol-blocked');
			return;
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

		// 0. 若是 2026-12-05 新版 table.k_thlist，先将 <colgroup> 列宽同步重排为经典 4 列（36px / 自适应 / 76px / 175px）
		var parentTbl = tr.closest && tr.closest('table.k_thlist');
		if (parentTbl && parentTbl.dataset.kfcColFixed !== '1') {
			var cols = parentTbl.querySelectorAll('colgroup col');
			if (cols.length >= 4) {
				cols[0].style.width = '36px';
				cols[1].style.width = '';
				cols[2].style.width = '76px';
				cols[3].style.width = '175px';
			}
			parentTbl.dataset.kfcColFixed = '1';
		}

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

		var titDiv = tds[0].querySelector('.threadtit1, .k_tt_box');
		if (!titDiv) {
			var w0 = tds[0].getAttribute('width');
			if (w0 === '550' || w0 === '500') {
				tds[0].setAttribute('width', '36');
				tds[1].setAttribute('width', '604');
				tds[2].setAttribute('width', '76');
				tds[3].setAttribute('width', '175');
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

		// A. 构造最左侧「新/锁/顶」新窗口打开列（兼容 2026-12-05 将状态标记移入 origRepTd .k_tt_marks 的变化）
		var threadHref = titleA.getAttribute('href') || '#';
		var lockDot = titDiv.querySelector('.k_lockdot') || origRepTd.querySelector('.k_lockdot');
		var statusMark = titDiv.querySelector('.k_statusmark') || origRepTd.querySelector('.k_statusmark');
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

		// B. 标题列（若 2026-12-05 .k_tt_marks 中有评分绿点或贡献红包角标，迁回标题右侧）
		origTitleTd.classList.add('kfc-thr-title');
		var marksWrap = origRepTd.querySelector('.k_tt_marks');
		if (marksWrap) {
			marksWrap.querySelectorAll('.k_markdot, .k_pk_tag').forEach(function (badge) {
				titDiv.appendChild(badge);
			});
			var marksLi = marksWrap.closest('li');
			if (marksLi) marksLi.style.display = 'none';
		}

		// C. 回复 / 阅读 双行统计列（从 title="回复 X · 阅读 Y" 提取阅读数还原旧版两行显示）
		origRepTd.classList.add('kfc-thr-stat');
		var repA = origRepTd.querySelector('.b_tit6 a, ul > li:first-child > a');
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

		// D. 右侧作者 / 时间双行融合列（保留高亮类，发表日期收进 tooltip 保持两行紧凑）
		origAuthorTd.classList.add('kfc-thr-meta');
		origAuthorTd.style.textAlign = 'right';
		var pdateEl = origAuthorTd.querySelector('.k_td_pdate');
		var pdateTxt = pdateEl ? pdateEl.textContent.trim() : '';
		if (pdateEl && pdateEl.parentNode) pdateEl.parentNode.removeChild(pdateEl);
		var authorBox = document.createElement('div');
		authorBox.className = 'kfc-thr-author';
		while (origAuthorTd.firstChild) {
			authorBox.appendChild(origAuthorTd.firstChild);
		}
		var timeBox = document.createElement('div');
		timeBox.className = 'kfc-thr-time';
		if (pdateTxt) timeBox.title = '发表于 ' + pdateTxt;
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
		var titDiv = tr.querySelector('.threadtit1, .k_tt_box');
		if (!titDiv) return;
		var a = titDiv.querySelector('a[href^="read.php"]');
		if (!a) return;
		tr.dataset.kfcTrDone = '1';
		var authorEl = tr.querySelector('.kfc-thr-author a') || tr.querySelector('td a.bl') || tr.querySelector('td:nth-child(3) a');
		var author = authorEl ? authorEl.textContent.trim().toLowerCase() : '';
		var title = a.textContent || '';
		var curFid = getCurrentPageFid();
		var thrTid = extractTidFromHref(a.getAttribute('href'));
		if (thrTid && author) recordTidAuthor(thrTid, author, curFid);
		if (isBlockedUserInFid(author, curFid) || matchesBlockedKw(title, curFid)) {
			tr.classList.add('kfc-kfol-blocked');
			return;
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

		if (document.getElementById('kfc-m-fastnav-tab')) {
			syncMyTopicsLinks();
			return;
		}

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
			'<a href="' + resolveMyTopicsHref() + '" id="kfc-m-fastnav-mytopics">我的主题</a>' +
			'<a href="profile.php?action=favor">我的收藏</a>' +
			'<a href="message.php">短消息</a>' +
			'<a href="hack.php?H_name=bank">贡献转账</a>' +
			'<div class="kfc-m-drawer-hd">旧版插件与助手</div>' +
			'<button type="button" class="kfc-m-accent" id="kfc-m-act-bonus">领神秘奖励</button>' +
			'<button type="button" id="kfc-m-act-bg">自定义背景</button>' +
			'<button type="button" id="kfc-m-act-cfg">助手设置…</button>' +
			'<a href="javascript:;" class="kfc-m-close" id="kfc-m-drawer-close">关闭快捷菜单</a>';
		topmenu.appendChild(drawer);
		bindMyTopicsClick(drawer.querySelector('#kfc-m-fastnav-mytopics'));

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
			if (willOpen) syncMyTopicsLinks();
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
		var mIdxTid = extractTidFromHref(a.getAttribute('href'));
		if (mIdxTid && uname) recordTidAuthor(mIdxTid, uname, '');
		if (isBlockedUserInFid(uname, '') || matchesBlockedKw(title, '')) {
			row.classList.add('kfc-kfol-blocked');
			return;
		}
		if (metaText && kfolBlockedUserRules.length) {
			for (var u = 0; u < kfolBlockedUserRules.length; u++) {
				var ur = kfolBlockedUserRules[u];
				if (ur.mode !== 'all') continue;
				if (ur.text && metaText.indexOf(ur.text) !== -1) {
					row.classList.add('kfc-kfol-blocked');
					return;
				}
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
		var title = a.textContent || '';
		var curMFid = getCurrentPageFid();
		var mThrTid = extractTidFromHref(a.getAttribute('href'));
		if (mThrTid && author) recordTidAuthor(mThrTid, author, curMFid);
		if (isBlockedUserInFid(author, curMFid) || matchesBlockedKw(title, curMFid)) {
			row.classList.add('kfc-kfol-blocked');
			return;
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
					insertMultiQuotesToReply(ta, mqList);
				});
			}

			document.querySelectorAll('.k_read_floor').forEach(function (floorEl, idx) {
				restoreMobileFloorColor(floorEl);
				var unameEl = floorEl.querySelector('.k_read_uname a, a.k_read_uname, .k_read_uname');
				var uidLink = floorEl.querySelector('.k_read_user a[href*="uid="]');
				var authorName = unameEl ? unameEl.textContent.trim() : '';
				var authorLower = authorName.toLowerCase();
				var mLouEl = floorEl.querySelector('.k_read_lou');
				if (tid && authorName && mLouEl && mLouEl.textContent.trim().indexOf('楼主') === 0) {
					recordTidAuthor(tid, authorName, getCurrentPageFid());
				}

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
							var snippet = extractCleanQuoteSnippet(contentEl);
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
						var origBuyInfo = (btn.closest('fieldset') ? btn.closest('fieldset').textContent : btn.value || '').trim();
						btn.dataset.kfcBuyUrl = buyUrl;
						btn.dataset.kfcBuyInfo = origBuyInfo;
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
										recordBuyThreadLog(buyUrl, origBuyInfo);
										showToast('购买成功，已原地刷新本楼内容！');
									} else {
										recordBuyThreadLog(buyUrl, origBuyInfo);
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
		kfolBlockedUserRules = parseList(KFOL_CFG.blockUsers).map(parseScopedRule);
		kfolFollowUsers = parseList(KFOL_CFG.followUsers).map(function (s) { return s.toLowerCase(); });
		filterSidebarThreads();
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
				document.querySelectorAll('.thread1 tr, .k_thlist tr').forEach(enhanceThreadRow);
			}

			// 8. 帖子阅读页功能（read.php 2026-11 旧版与 2026-12-02 v4 双栏版完整适配）
			if (path === '/read.php') {
				var urlParams = new URLSearchParams(location.search);
				var tid = urlParams.get('tid') || '';
				var sf = urlParams.get('sf') || '';
				var perPageFloor = KFOL_CFG.perPageFloorNum || 20;

				// 8.1 正文自定义字号已在 document-start 同步写入主题样式表，此处无需延迟追加

				// 8.2 电梯直达指定楼层（兜底补齐）
				if (KFOL_CFG.fastGotoFloor) {
					mountGotoFloorBox(document.querySelector('.k_rdhead_btns, .k_head_acts'));
					// 如果 URL 带 kfcfloor=N，自动滚动定位到目标楼层
					var targetFloorParam = urlParams.get('kfcfloor');
					if (targetFloorParam !== null) {
						var wantLabel = targetFloorParam === '0' ? '楼主' : (targetFloorParam + '楼');
						document.querySelectorAll('.k_rdfloor, .k_flr').forEach(function (flEl) {
							var flNoEl = flEl.querySelector('.k_flr_no');
							var headSpan = flEl.querySelector('.k_floorhead > span:first-child, .k_flr_head > .kfc-kfol-floorno');
							var matched = (flNoEl && flNoEl.getAttribute('data-no') === targetFloorParam) ||
								(headSpan && headSpan.textContent.trim().indexOf(wantLabel) === 0);
							if (matched) {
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
						insertMultiQuotesToReply(ta, mqList);
					});
				}

				// 8.4 遍历所有楼层（兼容 .k_rdfloor 与 2026-12-02 .k_flr）
				var curReadFid = getCurrentPageFid();
				if (!curReadFid) {
					var crumbA = document.querySelector('.k_head_crumb a[href*="thread.php?fid="], .k_rdhead a[href*="thread.php?fid="]');
					if (crumbA) {
						var cfm = (crumbA.getAttribute('href') || '').match(/[?&]fid=(\d+)/i);
						if (cfm) curReadFid = cfm[1];
					}
				}
				document.querySelectorAll('.k_rdfloor, .k_flr').forEach(function (floorEl) {
					var uidLink = floorEl.querySelector('.k_uidlink, .k_flr_name');
					var authorName = uidLink ? uidLink.textContent.trim() : '';
					var authorLower = authorName.toLowerCase();
					var floorHead = floorEl.querySelector('.k_floorhead, .k_flr_head');
					var flNoEl = floorEl.querySelector('.k_flr_no');
					var floorSpan = floorHead ? floorHead.querySelector('span:first-child') : null;
					var floorLabel = '';
					if (flNoEl) {
						var flNoVal = (flNoEl.getAttribute('data-no') || '').trim();
						floorLabel = flNoVal === '0' ? '楼主' : (flNoVal ? flNoVal + '楼' : flNoEl.textContent.trim());
						if (floorHead && !floorHead.querySelector('.kfc-kfol-floorno')) {
							floorSpan = document.createElement('span');
							floorSpan.className = 'kfc-kfol-floorno';
							floorSpan.textContent = floorLabel;
							floorHead.insertBefore(floorSpan, floorHead.firstChild);
						} else if (floorHead) {
							floorSpan = floorHead.querySelector('.kfc-kfol-floorno');
						}
					} else {
						floorLabel = floorSpan ? floorSpan.textContent.trim() : '';
					}

					// 被动缓存当前帖楼主（仅记录「楼主」/ 0楼，绝不把回帖人误记为楼主）
					if (tid && authorName && floorLabel.indexOf('楼主') === 0) {
						recordTidAuthor(tid, authorName, curReadFid);
					}

					// 屏蔽用户楼层（兼容全局与版块限定规则，同步隐藏楼层上方空白间隔 .readlou）
					if (authorLower && (blockedUsers.indexOf(authorLower) !== -1 || isBlockedUserInFid(authorName, curReadFid))) {
						floorEl.classList.add('kfc-kfol-blocked');
						var prevSib = floorEl.previousElementSibling;
						if (prevSib && prevSib.classList.contains('readlou')) {
							prevSib.classList.add('kfc-kfol-blocked');
						}
						return;
					}
					// 关注用户高亮
					if (authorLower && followUsers.indexOf(authorLower) !== -1) {
						floorEl.classList.add('kfc-kfol-follow');
						if (uidLink && !floorEl.querySelector('.kfc-kfol-follow-tag')) {
							var flTag = document.createElement('span');
							flTag.className = 'kfc-kfol-follow-tag';
							flTag.textContent = '已关注';
							if (floorEl.classList.contains('k_flr') && floorSpan) {
								floorSpan.insertAdjacentElement('afterend', flTag);
							} else {
								uidLink.insertAdjacentElement('afterend', flTag);
							}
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
						if (floorEl.classList.contains('k_flr') && floorHead) {
							var anchorTag = floorHead.querySelector('.kfc-kfol-follow-tag') || floorSpan;
							if (anchorTag) anchorTag.insertAdjacentElement('afterend', memoEl);
							else uidLink.insertAdjacentElement('afterend', memoEl);
						} else {
							uidLink.insertAdjacentElement('afterend', memoEl);
						}
					}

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
								var contentEl = floorEl.querySelector('.k_content, .k_flr_body');
								var snippet = extractCleanQuoteSnippet(contentEl);
								mqList.push({ id: fid, floor: floorLabel, author: authorName, snippet: snippet });
							} else {
								mqList = mqList.filter(function (x) { return x.id !== fid; });
							}
							if (mqBar) {
								mqBar.querySelector('#kfc-mq-cnt').textContent = '已选 ' + mqList.length + ' 楼';
								mqBar.classList.toggle('kfc-show', mqList.length > 0);
							}
						});
						var actsWrap = floorHead.querySelector('.k_pst_acts');
						if (actsWrap) {
							actsWrap.insertBefore(mqLbl, actsWrap.firstChild);
						} else {
							floorHead.appendChild(mqLbl);
						}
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
						floorEl.querySelectorAll('.k_content a[href], .k_flr_body a[href]').forEach(function (a) {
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
						floorEl.querySelectorAll('.k_content a[href], .k_flr_body a[href]').forEach(function (a) {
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
							var origBuyInfo = (btn.closest('fieldset') ? btn.closest('fieldset').textContent : btn.value || '').trim();
							btn.dataset.kfcBuyUrl = buyUrl;
							btn.dataset.kfcBuyInfo = origBuyInfo;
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
										var freshContent = fresh ? fresh.querySelector('.k_content, .k_flr_body') : null;
										var curContent = floorEl.querySelector('.k_content, .k_flr_body');
										if (freshContent && curContent) {
											curContent.innerHTML = freshContent.innerHTML;
											recordBuyThreadLog(buyUrl, origBuyInfo);
											showToast('购买成功，已原地刷新本楼内容！');
										} else {
											recordBuyThreadLog(buyUrl, origBuyInfo);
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

			// 8.5 收藏夹被动记录 tid -> 作者/版块（零额外请求）
			if (path === '/profile.php' && /[?&]action=favor\b/.test(location.search || '')) {
				document.querySelectorAll('.k_fav_tbl tr.k_fav_r').forEach(function (tr) {
					var titA = tr.querySelector('.k_fav_title a[href*="read.php"]');
					var autA = tr.querySelector('.k_fav_author a');
					var frmA = tr.querySelector('.k_fav_forum a[href*="fid="]');
					if (!titA || !autA) return;
					var favTid = extractTidFromHref(titA.getAttribute('href'));
					var favFidM = frmA ? (frmA.getAttribute('href') || '').match(/[?&]fid=(\d+)/i) : null;
					var favFid = favFidM ? favFidM[1] : '';
					if (favTid) recordTidAuthor(favTid, autA.textContent.trim(), favFid);
				});
			}

			// 8.6 兜底过滤左侧栏（最新被推帖 / 最新主题帖：关键词 + 本页/历史被动缓存屏蔽用户）
			filterSidebarThreads();
			flushTidAuthorCache();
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

		// 10. 自动领取每日神秘奖励（如用户在助手设置中手动开启，电脑版与手机版任意已登录页面通用）
		var isSkipDailyBonusPath = /^\/(login|register|findme)\.php$/i.test(path) ||
			(path === '/kf_growup.php' && /[?&]ok=/i.test(location.search || ''));
		if (KFOL_CFG.autoDailyBonus && user.loggedIn && !isSkipDailyBonusPath) {
			runDailyBonus(false, user);
		}

		// 11. 物品争夺全套增强（我的物品 / 争夺首页 / 战力光环 / 物品商店 / 争夺排行）
		if (KFOL_CFG.batchOpenBox && path.indexOf('/kf_fw_ig_') === 0) {
			initItemGameSuite(path, user);
		}

		// 12. 首页神秘等级升级与神秘系数排名变动提醒
		if (KFOL_CFG.smLevelRankAlert && user.loggedIn && (path === '/' || path === '/index.php')) {
			initHomeSmAlert();
		}

		// 13. 自助评分错标体积高亮 / 提交警告 / 负倒计时自动刷新
		if (KFOL_CFG.selfRateEnhance && path === '/kf_fw_1wkfb.php') {
			initSelfRateEnhance();
		}

		// 14. 发帖防丢备份 + 引用不配对 BBCode 清理 + 关键词校验
		if (KFOL_CFG.autoBackupPost && (path === '/post.php' || path === '/read.php')) {
			initPostGuardAndTools(path);
		}

		// 15. 帖子页进阶工具（楼层统计 / 批量买帖 / 购买帖子历史记录）
		if (KFOL_CFG.saveBuyThreadLog && path === '/read.php') {
			initReadAdvancedTools();
		}

		// 16. 短消息批量筛选（未读 / 系统 / 反选）与银行直达
		if (path === '/message.php') {
			initMessageEnhance();
		}

		// 17. 关键词 / 被 @ 记录页：屏蔽黑名单用户提醒 + 用户名资料链接
		if (path === '/guanjianci.php') {
			initGuanJianCiEnhance();
		}

		// 18. 会员排行页用户名直达个人资料 + 高亮本人
		if (path === '/kf_no1.php') {
			initForumRankEnhance(user);
		}

		// 19. 个人资料修改页：修改每页回复数时自动同步助手配置
		if (path === '/profile.php' && /[?&]action=modify\b/.test(location.search || '')) {
			initModifyPerPageSync();
		}

		// 20. 贡献银行页批量转账给多人
		if (path === '/hack.php' && /[?&]H_name=bank\b/i.test(location.search || '')) {
			initBankBatchTransfer();
		}
	}

	/* =========================================================================
	 * 四点五、物品争夺全套助手（对应原版 KFOnline Item.js + Loot.js）
	 * ========================================================================= */
	var IG_PREFS_KEY = 'kf_classic_ig_prefs_v1';
	var IG_BOX_TYPES = [
		{ id: '1', name: '普通盒子', short: '普通' },
		{ id: '2', name: '幸运盒子', short: '幸运' },
		{ id: '3', name: '稀有盒子', short: '稀有' },
		{ id: '4', name: '传奇盒子', short: '传奇' }
	];
	var IG_ARM_GROUPS = ['长剑', '短弓', '法杖', '铠甲', '皮甲', '布甲'];
	var IG_ARM_PREFIXES = ['普通', '幸运', '稀有', '传奇'];
	var IG_ITEM_LEVELS = {
		'零时迷子的碎片': 1, '被遗弃的告白信': 1,
		'学校天台的钥匙': 2, 'TMA最新作压缩包': 2,
		'LOLI的钱包': 3, '棒棒糖': 3,
		'蕾米莉亚同人漫画': 4, '十六夜同人漫画': 4,
		'档案室钥匙': 5, '傲娇LOLI娇蛮音CD': 5,
		'整形优惠卷': 6, '消逝之药': 6
	};
	var IG_ITEM_LIST = [
		'蕾米莉亚同人漫画', '十六夜同人漫画', '档案室钥匙', '傲娇LOLI娇蛮音CD', '整形优惠卷', '消逝之药',
		'零时迷子的碎片', '被遗弃的告白信', '学校天台的钥匙', 'TMA最新作压缩包', 'LOLI的钱包', '棒棒糖'
	];
	var IG_ARM_PROP_KEYS = {
		'增加攻击力': 'ATK', '增加暴击伤害': 'CRT', '增加技能伤害': 'SKL', '穿透对方意志': 'BRC', '生命夺取': 'LCH', '增加速度': 'SPD',
		'攻击': 'ATK', '暴击': 'CRT', '技能': 'SKL', '穿透': 'BRC', '吸血': 'LCH', '速度': 'SPD',
		'被攻击回血100+': 'HEL', '获得无护甲魔法盾500+': 'SLD', '每减少5%生命值获得额外意志': 'AMR',
		'反弹对方实际伤害15%+': 'RFL', '减少来自暴击的伤害10%+': 'CRD', '减少来自技能的伤害10%+': 'SRD',
		'回血': 'HEL', '护盾': 'SLD', '加防': 'AMR', '反伤': 'RFL', '暴减': 'CRD', '技减': 'SRD'
	};

	function getDefaultSmeltTypes() {
		var list = [];
		for (var i = 0; i < IG_ARM_GROUPS.length; i++) {
			for (var j = 0; j < 3; j++) { // 默认仅勾选 普通/幸运/稀有，不默认勾选传奇
				list.push(IG_ARM_PREFIXES[j] + '的' + IG_ARM_GROUPS[i]);
			}
		}
		return list;
	}

	function loadIgPrefs() {
		var def = {
			delayMs: 500,
			smeltTypes: getDefaultSmeltTypes(),
			skipMemoOnSmelt: true,
			useItemTypes: ['蕾米莉亚同人漫画', '十六夜同人漫画', '档案室钥匙', '傲娇LOLI娇蛮音CD'],
			sellItemTypes: ['整形优惠卷', '消逝之药'],
			armMemos: {},
			pointPresets: []
		};
		var raw = null;
		try {
			raw = hasGM ? GM_getValue(IG_PREFS_KEY, null) : null;
			if (!raw && typeof localStorage !== 'undefined') raw = localStorage.getItem(IG_PREFS_KEY);
		} catch (e) {}
		if (!raw) return def;
		try {
			var parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
			if (parsed && typeof parsed === 'object') {
				if (typeof parsed.delayMs === 'number' && parsed.delayMs >= 150) def.delayMs = parsed.delayMs;
				if (Array.isArray(parsed.smeltTypes)) def.smeltTypes = parsed.smeltTypes;
				if (typeof parsed.skipMemoOnSmelt === 'boolean') def.skipMemoOnSmelt = parsed.skipMemoOnSmelt;
				if (Array.isArray(parsed.useItemTypes)) def.useItemTypes = parsed.useItemTypes;
				if (Array.isArray(parsed.sellItemTypes)) def.sellItemTypes = parsed.sellItemTypes;
				if (parsed.armMemos && typeof parsed.armMemos === 'object') def.armMemos = parsed.armMemos;
				if (Array.isArray(parsed.pointPresets)) def.pointPresets = parsed.pointPresets;
			}
		} catch (e2) {}
		return def;
	}

	function saveIgPrefs(prefs) {
		try {
			var str = JSON.stringify(prefs);
			if (hasGM) GM_setValue(IG_PREFS_KEY, str);
			if (typeof localStorage !== 'undefined') localStorage.setItem(IG_PREFS_KEY, str);
		} catch (e) {}
	}

	function extractIgSafeId() {
		var scripts = document.scripts || [];
		for (var i = 0; i < scripts.length; i++) {
			var txt = scripts[i].textContent || '';
			if (!txt) continue;
			var m1 = txt.match(/kf_fw_ig_(?:mybpdt|shop|intel|halo)\.php[\s\S]{0,240}?safeid=([a-zA-Z0-9]+)/);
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

	function escapeHtml(str) {
		return String(str == null ? '' : str)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#39;');
	}

	function parsePlainText(htmlStr) {
		try {
			var doc = new DOMParser().parseFromString(String(htmlStr || ''), 'text/html');
			return ((doc.body && doc.body.textContent) || '').replace(/\s+/g, ' ').trim();
		} catch (e) {
			return String(htmlStr || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
		}
	}

	function getArmClassByGroup(groupName) {
		if (groupName === '长剑' || groupName === '短弓' || groupName === '法杖') return '武器';
		if (groupName === '铠甲' || groupName === '皮甲' || groupName === '布甲') return '护甲';
		if (groupName && groupName.indexOf('项链') !== -1) return '项链';
		return '其他';
	}

	function parseArmMetaFromHtml(html) {
		var nameMatch = html.match(/<span[^>]*>([^<>]+?的[^<>]+?)<\/span>/);
		var fullName = nameMatch ? nameMatch[1].trim() : '';
		var parts = fullName.split('的');
		var prefix = parts.length >= 2 ? parts[0] : '';
		var group = parts.length >= 2 ? parts[1] : '';
		var armClass = getArmClassByGroup(group);

		var mainKeys = {};
		var mainMatch = html.match(/主属性：([\s\S]*?)(?:<br\s*\/?>|$)/);
		if (mainMatch) {
			var mainItems = mainMatch[1].split('。');
			for (var i = 0; i < mainItems.length; i++) {
				var seg = mainItems[i].replace(/<[^>]*>/g, '').trim();
				if (!seg) continue;
				var pName = seg.split('(')[0].trim();
				if (IG_ARM_PROP_KEYS[pName]) mainKeys[IG_ARM_PROP_KEYS[pName]] = true;
			}
		}

		var validSub = 0;
		var totalSub = 0;
		var highlightedHtml = html;
		var subMatch = html.match(/从属性：([\s\S]*?)(<br\s*\/?>|$)/);
		if (subMatch) {
			var subParts = subMatch[1].split('。');
			var outSub = '';
			for (var j = 0; j < subParts.length; j++) {
				var rawSub = subParts[j];
				var cleanSub = rawSub.replace(/<[^>]*>/g, '').trim();
				if (!cleanSub) continue;
				totalSub++;
				var sm = cleanSub.match(/^([^()]+)\(/);
				var key = sm ? IG_ARM_PROP_KEYS[sm[1].trim()] : null;
				if (key && !mainKeys[key]) {
					outSub += '<span class="kfc-arm-useless" title="无对应主属性，此从属性不生效">' + rawSub + '</span>。';
				} else {
					validSub++;
					outSub += rawSub + '。';
				}
			}
			highlightedHtml = html.replace(subMatch[0], '从属性：' + outSub + subMatch[2]);
		}

		return {
			fullName: fullName,
			prefix: prefix,
			group: group,
			armClass: armClass,
			validSub: validSub,
			totalSub: totalSub,
			highlightedHtml: highlightedHtml
		};
	}

	function createIgModal(title, bodyHtml, footerHtml) {
		var old = document.getElementById('kfc-ig-modal-mask');
		if (old) old.remove();
		var mask = document.createElement('div');
		mask.id = 'kfc-ig-modal-mask';
		mask.className = 'kfc-kfol-mask';
		mask.innerHTML =
			'<div class="kfc-kfol-dlg" style="width:520px;">' +
				'<div class="kfc-kfol-dlg-h">' +
					'<span>' + escapeHtml(title) + '</span>' +
					'<button type="button" class="kfc-mini-btn" data-kfc-close="1">关闭</button>' +
				'</div>' +
				'<div class="kfc-kfol-dlg-b">' + bodyHtml + '</div>' +
				'<div class="kfc-kfol-dlg-f">' + footerHtml + '</div>' +
			'</div>';
		function close() {
			if (mask.parentNode) mask.parentNode.removeChild(mask);
		}
		mask.addEventListener('click', function (e) {
			if (e.target === mask || (e.target.closest && e.target.closest('[data-kfc-close="1"]'))) close();
		});
		document.body.appendChild(mask);
		return { mask: mask, close: close };
	}

	function postIgForm(endpoint, params) {
		var pairs = [];
		Object.keys(params).forEach(function (k) {
			pairs.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
		});
		return fetch(location.origin + '/' + endpoint, {
			method: 'POST',
			credentials: 'same-origin',
			headers: {
				'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
				'X-Requested-With': 'XMLHttpRequest'
			},
			body: pairs.join('&')
		}).then(function (res) {
			if (!res.ok) throw new Error('HTTP ' + res.status);
			return res.text();
		});
	}

	function linkifyIgRankTable(table, currentUserName) {
		if (!table || table.dataset.kfcRankInit === '1') return null;
		table.dataset.kfcRankInit = '1';
		var myRow = null;
		var myRank = '';
		var rows = table.querySelectorAll('tr');
		for (var i = 0; i < rows.length; i++) {
			var cells = rows[i].cells;
			if (!cells || cells.length < 3) continue;
			var rankTxt = (cells[0].textContent || '').trim();
			if (!/^\d+$/.test(rankTxt)) continue;
			var nameTd = cells[1];
			var uname = (nameTd.textContent || '').trim();
			if (!uname) continue;
			if (!nameTd.querySelector('a')) {
				var a = document.createElement('a');
				a.href = 'profile.php?action=show&username=' + encodeURIComponent(uname);
				a.target = '_blank';
				a.rel = 'noopener';
				a.textContent = uname;
				nameTd.textContent = '';
				nameTd.appendChild(a);
			}
			if (currentUserName && uname === currentUserName) {
				rows[i].classList.add('kfc-ig-pkme');
				myRow = rows[i];
				myRank = rankTxt;
			}
		}
		return myRow ? { row: myRow, rank: myRank } : null;
	}

	function initItemGameSuite(path, user) {
		if (path === '/kf_fw_ig_mybp.php') {
			initItemGameMyBp();
		} else if (path === '/kf_fw_ig_index.php') {
			initItemGameIndex();
		} else if (path === '/kf_fw_ig_halo.php') {
			initItemGameHalo(user);
		} else if (path === '/kf_fw_ig_shop.php') {
			initItemGameShop(user);
		} else if (path === '/kf_fw_ig_pklist.php') {
			initItemGamePkList(user);
		}
	}

	/* -------------------- 1. 我的物品（kf_fw_ig_mybp.php）：开盒 + 装备熔炼/管理 + 道具使用/出售 -------------------- */
	function initItemGameMyBp() {
		var dkhzLinks = document.querySelectorAll('a[onclick*="dkhz("]');
		if (!dkhzLinks || !dkhzLinks.length) return;
		var boxTable = dkhzLinks[0].closest('table');
		if (!boxTable || boxTable.dataset.kfcBatchInit === '1') return;
		boxTable.dataset.kfcBatchInit = '1';

		var prefs = loadIgPrefs();
		var armTable = document.querySelector('table.kf_fw_ig4');
		var itemTable = null;
		var allIg1 = document.querySelectorAll('table.kf_fw_ig1');
		for (var tIdx = 0; tIdx < allIg1.length; tIdx++) {
			if (allIg1[tIdx] !== boxTable && (allIg1[tIdx].textContent || '').indexOf('我的道具背包') !== -1) {
				itemTable = allIg1[tIdx];
				break;
			}
		}

		// 共享忙碌锁，避免同时并发触发 KF「操作过快」
		var activeTask = null; // { name, stopFn }
		var runSmeltArmsFn = null;
		var runItemBatchFn = null;
		function requestStopActive() {
			if (activeTask && typeof activeTask.stopFn === 'function') activeTask.stopFn();
		}

		function makeLogBox(container) {
			container.innerHTML = '';
			var sumEl = document.createElement('div');
			sumEl.className = 'kfc-mybp-sum';
			var logEl = document.createElement('div');
			logEl.className = 'kfc-mybp-log';
			container.appendChild(sumEl);
			container.appendChild(logEl);
			return { sumEl: sumEl, logEl: logEl };
		}

		function appendLogLine(logEl, text, isErr) {
			if (!logEl) return;
			var line = document.createElement('div');
			line.className = 'kfc-mybp-log-line' + (isErr ? ' kfc-err' : '');
			line.textContent = text;
			logEl.appendChild(line);
			logEl.scrollTop = logEl.scrollHeight;
		}

		function getCurrentDelay() {
			var sel = document.getElementById('kfc-mybp-delay');
			var v = sel ? parseInt(sel.value, 10) : prefs.delayMs;
			return Math.max(150, isNaN(v) ? 500 : v);
		}

		/* ---------- A. 盒子批量打开（单类批量/全开 + 一键多选全开） ---------- */
		var boxTextEl = document.getElementById('boxtext');
		var boxEntries = {};
		var boxActButtons = [];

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
			boxEntries[hzlv] = { id: hzlv, label: label, countCell: countCell, countSpan: countSpan, td: td };

			var sep1 = document.createElement('span'); sep1.className = 'kfc-box-sep'; sep1.textContent = '|';
			var customBtn = document.createElement('a');
			customBtn.href = 'javascript:;'; customBtn.className = 'kfc-box-act';
			customBtn.dataset.kfcBoxId = hzlv; customBtn.dataset.kfcBoxMode = 'custom';
			customBtn.textContent = '批量'; customBtn.title = '按下方「批量数量」连续打开' + label;

			var sep2 = document.createElement('span'); sep2.className = 'kfc-box-sep'; sep2.textContent = '|';
			var allBtn = document.createElement('a');
			allBtn.href = 'javascript:;'; allBtn.className = 'kfc-box-act kfc-box-all';
			allBtn.dataset.kfcBoxId = hzlv; allBtn.dataset.kfcBoxMode = 'all';
			allBtn.textContent = '全开'; allBtn.title = '依次打开当前全部' + label;

			td.appendChild(sep1); td.appendChild(customBtn); td.appendChild(sep2); td.appendChild(allBtn);
			boxActButtons.push(customBtn, allBtn);
		});

		var barRow = document.createElement('tr');
		barRow.id = 'kfc-mybp-bar-row';
		var barTd = document.createElement('td');
		barTd.colSpan = 5;
		barTd.style.padding = '0';
		barTd.innerHTML =
			'<div class="kfc-mybp-bar" id="kfc-mybp-bar">' +
				'<label>批量数量 <input type="number" id="kfc-mybp-qty" min="1" max="999" value="10"></label>' +
				'<label>全局间隔 <select id="kfc-mybp-delay">' +
					'<option value="300"' + (prefs.delayMs === 300 ? ' selected' : '') + '>0.3秒</option>' +
					'<option value="500"' + (prefs.delayMs === 500 ? ' selected' : '') + '>0.5秒（推荐）</option>' +
					'<option value="1000"' + (prefs.delayMs === 1000 ? ' selected' : '') + '>1秒</option>' +
				'</select></label>' +
				'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-mybp-open-multi">一键全开多种</button>' +
				'<span class="kfc-mybp-status" id="kfc-mybp-status">就绪：单类可点「批量/全开」，或点「一键全开多种」</span>' +
				'<button type="button" class="kfc-mini-btn" id="kfc-mybp-stop" disabled>停止</button>' +
				'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-mybp-reload" style="display:none;">拉取最新背包</button>' +
			'</div>';
		barRow.appendChild(barTd);

		var boxTextRow = boxTextEl ? boxTextEl.closest('tr') : null;
		if (boxTextRow && boxTextRow.parentNode) {
			boxTextRow.parentNode.insertBefore(barRow, boxTextRow);
		} else {
			(boxTable.tBodies[0] || boxTable).appendChild(barRow);
		}

		var qtyInput = barRow.querySelector('#kfc-mybp-qty');
		var delaySelect = barRow.querySelector('#kfc-mybp-delay');
		var openMultiBtn = barRow.querySelector('#kfc-mybp-open-multi');
		var boxStatusEl = barRow.querySelector('#kfc-mybp-status');
		var boxStopBtn = barRow.querySelector('#kfc-mybp-stop');
		var boxReloadBtn = barRow.querySelector('#kfc-mybp-reload');

		delaySelect.addEventListener('change', function () {
			prefs.delayMs = getCurrentDelay();
			saveIgPrefs(prefs);
		});

		function getBoxCount(entry) {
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
		function setBoxCount(entry, n) {
			if (entry.countSpan) entry.countSpan.textContent = String(Math.max(0, n));
		}

		function setBoxUiDisabled(disabled) {
			boxActButtons.forEach(function (b) { b.classList.toggle('kfc-disabled', disabled); });
			dkhzLinks.forEach(function (l) { l.classList.toggle('kfc-disabled', disabled); });
			qtyInput.disabled = disabled;
			openMultiBtn.disabled = disabled;
			boxStopBtn.disabled = !disabled;
		}

		var boxStopRe = /(盒子不足|没有.*盒子|不足，请刷新|安全验证|错误的安全码|safeid|请先登录|还未登录|无权|背包已满|超过上限|已达上限|操作过于频繁|请求错误|参数错误|打开失败)/i;

		function runBoxQueue(queueItems, autoPullAfter, chainOpts) {
			if (activeTask) {
				showToast('当前正在执行「' + activeTask.name + '」，请等待完成或先点击停止。');
				return;
			}
			var safeid = extractIgSafeId();
			if (!safeid) {
				boxStatusEl.textContent = '未检测到页面 safeid，请刷新页面重试。';
				showToast('未检测到 safeid，请刷新页面后重试。');
				return;
			}
			// 过滤掉剩余 0 个的条目
			var plan = [];
			var totalTarget = 0;
			for (var q = 0; q < queueItems.length; q++) {
				var ent = boxEntries[queueItems[q].id];
				if (!ent) continue;
				var avail = getBoxCount(ent);
				var want = Math.min(queueItems[q].count, avail);
				if (want > 0) {
					plan.push({ entry: ent, count: want, done: 0 });
					totalTarget += want;
				}
			}
			if (!plan.length) {
				boxStatusEl.textContent = '所选盒子当前剩余数量均为 0。';
				if (boxTextEl) boxTextEl.textContent = '所选盒子当前剩余数量均为 0。';
				return;
			}

			var stopRequested = false;
			activeTask = {
				name: '批量开盒',
				stopFn: function () {
					stopRequested = true;
					boxStopBtn.disabled = true;
					boxStatusEl.textContent = '正在停止，等待当前请求返回…';
				}
			};
			setBoxUiDisabled(true);
			boxReloadBtn.style.display = 'none';

			var ui = boxTextEl ? makeLogBox(boxTextEl) : { sumEl: null, logEl: null };
			var opened = 0;
			var stopReason = '';
			var stats = { kfb: 0, exp: 0, arm: 0, item: 0 };
			var planIdx = 0;

			function updateSummary(done) {
				var parts = [];
				if (stats.kfb) parts.push('KFB +' + stats.kfb);
				if (stats.exp) parts.push('经验 +' + stats.exp);
				if (stats.arm) parts.push('装备 ×' + stats.arm);
				if (stats.item) parts.push('道具 ×' + stats.item);
				var curLabel = plan[planIdx] ? plan[planIdx].entry.label : plan[plan.length - 1].entry.label;
				var head = (done ? '批量开盒结束：' : '正在开【' + curLabel + '】：') +
					'成功 ' + opened + ' / ' + totalTarget + ' 个';
				if (stopReason) head += ' — ' + stopReason;
				if (ui.sumEl) ui.sumEl.textContent = head + (parts.length ? '｜汇总：' + parts.join('，') : '');
				boxStatusEl.textContent = head;
			}

			function recordBoxReward(plain) {
				var kfbM = plain.match(/(\d+)\s*KFB/i);
				if (kfbM) stats.kfb += parseInt(kfbM[1], 10);
				var expM = plain.match(/(\d+)\s*(?:点)?(?:神秘)?经验/);
				if (expM) stats.exp += parseInt(expM[1], 10);
				if (/装备|长剑|短弓|法杖|铠甲|皮甲|布甲|项链/.test(plain)) stats.arm += 1;
				else if (/漫画|钥匙|CD|优惠卷|消逝之药|碎片|告白信|压缩包|钱包|棒棒糖|道具/.test(plain)) stats.item += 1;
			}

			function finish() {
				activeTask = null;
				setBoxUiDisabled(false);
				if (opened > 0) boxReloadBtn.style.display = 'inline-block';
				updateSummary(true);
				var hasChain = chainOpts && (chainOpts.smelt || chainOpts.use || chainOpts.sell);
				if ((opened > 0 || hasChain) && (autoPullAfter || hasChain)) {
					fetchNextMyBpObjects('both', function (added) {
						if (added.arms || added.items) {
							showToast('已自动拉取最新背包（装备 +' + added.arms + '，道具 +' + added.items + '）');
						}
						if (!hasChain || stopRequested) return;
						var steps = [];
						if (chainOpts.smelt && runSmeltArmsFn) {
							steps.push(function (next) {
								var tSet = {};
								(prefs.smeltTypes || []).forEach(function (n) { tSet[n] = true; });
								runSmeltArmsFn({ typeSet: tSet, skipMemo: prefs.skipMemoOnSmelt !== false }, next);
							});
						}
						if (chainOpts.use && runItemBatchFn) {
							steps.push(function (next) {
								var uSet = {};
								(prefs.useItemTypes || []).forEach(function (n) { uSet[n] = true; });
								runItemBatchFn('use', { typeSet: uSet }, next);
							});
						}
						if (chainOpts.sell && runItemBatchFn) {
							steps.push(function (next) {
								var sSet = {};
								(prefs.sellItemTypes || []).forEach(function (n) { sSet[n] = true; });
								runItemBatchFn('sell', { typeSet: sSet }, next);
							});
						}
						var sIdx = 0;
						function runNextChain(wasStopped) {
							if (wasStopped || sIdx >= steps.length) {
								if (!wasStopped && steps.length) showToast('开盒一条龙全部执行完毕！', 4000);
								return;
							}
							var fn = steps[sIdx++];
							setTimeout(function () { fn(runNextChain); }, getCurrentDelay());
						}
						runNextChain(false);
					});
				}
			}

			function nextStep() {
				if (stopRequested) { stopReason = '已手动停止'; finish(); return; }
				while (planIdx < plan.length && plan[planIdx].done >= plan[planIdx].count) planIdx++;
				if (planIdx >= plan.length) { stopReason = '全部完成'; finish(); return; }
				var cur = plan[planIdx];
				updateSummary(false);

				postIgForm('kf_fw_ig_mybpdt.php', { do: '3', id: cur.entry.id, safeid: safeid })
					.then(function (raw) {
						var plain = parsePlainText(raw);
						if (!plain) {
							stopReason = '服务器返回为空，已自动中止';
							appendLogLine(ui.logEl, '#' + (opened + 1) + ' [中止] 服务器返回为空', true);
							finish();
							return;
						}
						if (boxStopRe.test(plain)) {
							if (/盒子不足|没有.*盒子/.test(plain) && planIdx < plan.length - 1) {
								appendLogLine(ui.logEl, '[' + cur.entry.label + '] ' + plain + '，切换下一类', true);
								setBoxCount(cur.entry, 0);
								cur.done = cur.count;
								setTimeout(nextStep, getCurrentDelay());
								return;
							}
							stopReason = '触发中止：' + plain;
							appendLogLine(ui.logEl, '#' + (opened + 1) + ' [中止] ' + plain, true);
							finish();
							return;
						}
						opened++;
						cur.done++;
						setBoxCount(cur.entry, getBoxCount(cur.entry) - 1);
						recordBoxReward(plain);
						appendLogLine(ui.logEl, '#' + opened + ' [' + cur.entry.label + '] ' + plain, false);
						updateSummary(false);
						setTimeout(nextStep, getCurrentDelay());
					})
					.catch(function (err) {
						stopReason = '请求异常：' + (err && err.message ? err.message : '网络错误');
						appendLogLine(ui.logEl, '#' + (opened + 1) + ' [错误] ' + stopReason, true);
						finish();
					});
			}

			nextStep();
		}

		boxActButtons.forEach(function (btn) {
			btn.addEventListener('click', function (e) {
				e.preventDefault();
				var id = btn.dataset.kfcBoxId;
				var ent = boxEntries[id];
				if (!ent) return;
				var avail = getBoxCount(ent);
				var cnt = avail;
				if (btn.dataset.kfcBoxMode === 'custom') {
					var req = parseInt(qtyInput.value, 10);
					if (isNaN(req) || req <= 0) {
						boxStatusEl.textContent = '请输入有效的批量数量（≥ 1）。';
						qtyInput.focus();
						return;
					}
					cnt = Math.min(req, avail);
				}
				runBoxQueue([{ id: id, count: cnt }], true);
			});
		});

		openMultiBtn.addEventListener('click', function () {
			var rowsHtml = '';
			IG_BOX_TYPES.forEach(function (bt) {
				var ent = boxEntries[bt.id];
				var cnt = ent ? getBoxCount(ent) : 0;
				rowsHtml +=
					'<label style="display:flex;align-items:center;gap:6px;padding:3px 0;">' +
						'<input type="checkbox" name="kfc-mb-chk" value="' + bt.id + '"' + (cnt > 0 ? ' checked' : '') + '> ' +
						'<b>' + bt.name + '</b>（当前剩余 ' + cnt + ' 个）' +
					'</label>';
			});
			var body =
				'<div style="margin-bottom:6px;">选择要依次全部打开的盒子种类：</div>' +
				'<div>' + rowsHtml + '</div>' +
				'<hr style="border:none;border-top:1px dashed #CCCCFF;margin:8px 0;">' +
				'<div style="margin-bottom:4px;font-weight:bold;">开盒后一条龙自动操作（使用各自上次保存的预设种类）：</div>' +
				'<label style="display:flex;align-items:center;gap:6px;padding:2px 0;">' +
					'<input type="checkbox" id="kfc-mb-autopull" checked> 开完自动拉取最新装备与道具背包' +
				'</label>' +
				'<label style="display:flex;align-items:center;gap:6px;padding:2px 0;">' +
					'<input type="checkbox" id="kfc-mb-csmelt"' + (prefs.chainSmelt ? ' checked' : '') + '> 串联：按预设批量熔炼装备（默认跳过传奇与备注装备，共 ' + (prefs.smeltTypes || []).length + ' 种）' +
				'</label>' +
				'<label style="display:flex;align-items:center;gap:6px;padding:2px 0;">' +
					'<input type="checkbox" id="kfc-mb-cuse"' + (prefs.chainUse ? ' checked' : '') + '> 串联：按预设批量使用道具（共 ' + (prefs.useItemTypes || []).length + ' 种）' +
				'</label>' +
				'<label style="display:flex;align-items:center;gap:6px;padding:2px 0;">' +
					'<input type="checkbox" id="kfc-mb-csell"' + (prefs.chainSell ? ' checked' : '') + '> 串联：按预设批量出售道具（共 ' + (prefs.sellItemTypes || []).length + ' 种）' +
				'</label>';
			var footer =
				'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-mb-go">开始全开</button>' +
				'<button type="button" class="kfc-mini-btn" data-kfc-close="1">取消</button>';
			var modal = createIgModal('一键全开多种盒子（支持开盒一条龙）', body, footer);
			modal.mask.querySelector('#kfc-mb-go').addEventListener('click', function () {
				var q = [];
				modal.mask.querySelectorAll('input[name="kfc-mb-chk"]:checked').forEach(function (chk) {
					var ent = boxEntries[chk.value];
					if (ent) q.push({ id: chk.value, count: getBoxCount(ent) });
				});
				var autoPull = !!modal.mask.querySelector('#kfc-mb-autopull').checked;
				var cSmelt = !!modal.mask.querySelector('#kfc-mb-csmelt').checked;
				var cUse = !!modal.mask.querySelector('#kfc-mb-cuse').checked;
				var cSell = !!modal.mask.querySelector('#kfc-mb-csell').checked;
				prefs.chainSmelt = cSmelt;
				prefs.chainUse = cUse;
				prefs.chainSell = cSell;
				saveIgPrefs(prefs);
				modal.close();
				if (q.length) runBoxQueue(q, autoPull, { smelt: cSmelt, use: cUse, sell: cSell });
			});
		});

		boxStopBtn.addEventListener('click', requestStopActive);
		boxReloadBtn.addEventListener('click', function () {
			fetchNextMyBpObjects('both', function (added) {
				showToast('背包已刷新（新拉取装备 ' + added.arms + ' 件，道具 ' + added.items + ' 件）');
			});
		});

		/* ---------- B. 装备背包增强（标注无效从属性/备注/排序/熔炼所选/按种类批量熔炼/最终加成） ---------- */
		var armUi = null;
		function enhanceArmRow(tr) {
			if (!tr || tr.dataset.kfcArmInit === '1') return;
			// 识别「装备中」行（<tr id="wp_xxx"><td colspan="3">（装备中）...）
			if (tr.id && /^wp_\d+$/.test(tr.id) && tr.cells.length === 1 && (tr.textContent || '').indexOf('（装备中）') !== -1) {
				var eqId = tr.id.replace('wp_', '');
				var eqTd = tr.cells[0];
				var eqMeta = parseArmMetaFromHtml(eqTd.innerHTML);
				tr.dataset.kfcArmInit = '1';
				tr.dataset.kfcArmId = eqId;
				tr.dataset.kfcArmName = eqMeta.fullName;
				tr.dataset.kfcArmGroup = eqMeta.group;
				tr.dataset.kfcArmClass = eqMeta.armClass;
				tr.dataset.kfcArmEquipped = '1';
				tr.classList.add('kfc-arm-equipped');

				var eqHtml = eqMeta.highlightedHtml.replace('（装备中）', '<span class="kfc-arm-badge">装备中</span><i class="kfc-arm-id">[ID:' + eqId + ']</i>');
				eqTd.innerHTML = eqHtml;
				appendArmBadges(eqTd, eqId, eqMeta);
				return;
			}
			// 识别普通未装备行（<tr><td id="wp_xxx">装备</td><td>熔炼</td><td>名称...</td></tr>）
			var wpTd = tr.querySelector('td[id^="wp_"]');
			if (!wpTd || tr.cells.length < 3) return;
			var armId = wpTd.id.replace('wp_', '');
			var descTd = tr.cells[2];
			var meta = parseArmMetaFromHtml(descTd.innerHTML);

			tr.dataset.kfcArmInit = '1';
			tr.dataset.kfcArmId = armId;
			tr.dataset.kfcArmName = meta.fullName;
			tr.dataset.kfcArmGroup = meta.group;
			tr.dataset.kfcArmClass = meta.armClass;
			tr.dataset.kfcArmEquipped = '0';

			if (!wpTd.querySelector('.kfc-arm-chk')) {
				var chk = document.createElement('input');
				chk.type = 'checkbox';
				chk.className = 'kfc-ig-chk kfc-arm-chk';
				chk.value = armId;
				wpTd.insertBefore(chk, wpTd.firstChild);
			}
			descTd.innerHTML = '<i class="kfc-arm-id">[ID:' + armId + ']</i>' + meta.highlightedHtml;
			appendArmBadges(descTd, armId, meta);
		}

		function appendArmBadges(td, armId, meta) {
			// 在第一行（名称后、第一个 <br> 前）插入有效从属性计数与备注按钮
			var firstBr = td.querySelector('br');
			var frag = document.createDocumentFragment();
			if (meta.totalSub > 0) {
				var sc = document.createElement('span');
				sc.className = 'kfc-arm-score' + (meta.validSub >= 6 || meta.validSub === meta.totalSub ? ' is-good' : '');
				sc.textContent = '有效 ' + meta.validSub + '/' + meta.totalSub;
				sc.title = '与主属性匹配并生效的从属性数量';
				frag.appendChild(sc);
			}
			var memoSpan = document.createElement('span');
			memoSpan.className = 'kfc-arm-memo';
			memoSpan.dataset.kfcMemoId = armId;
			var curMemo = prefs.armMemos[armId] || '';
			memoSpan.textContent = curMemo ? ('备注: ' + curMemo) : '';
			memoSpan.style.display = curMemo ? '' : 'none';
			frag.appendChild(memoSpan);

			var memoBtn = document.createElement('a');
			memoBtn.href = 'javascript:;';
			memoBtn.className = 'kfc-arm-memo-btn';
			memoBtn.textContent = curMemo ? '[改备注]' : '[备注]';
			memoBtn.title = '添加备注后，按种类批量熔炼将默认保护跳过该装备';
			memoBtn.addEventListener('click', function (e) {
				e.preventDefault();
				var val = prompt('请输入装备 [ID:' + armId + '] ' + (meta.fullName || '') + ' 的备注（留空删除备注）：', prefs.armMemos[armId] || '');
				if (val === null) return;
				val = val.trim();
				if (val) prefs.armMemos[armId] = val;
				else delete prefs.armMemos[armId];
				saveIgPrefs(prefs);
				memoSpan.textContent = val ? ('备注: ' + val) : '';
				memoSpan.style.display = val ? '' : 'none';
				memoBtn.textContent = val ? '[改备注]' : '[备注]';
			});
			frag.appendChild(memoBtn);

			if (firstBr && firstBr.parentNode === td) td.insertBefore(frag, firstBr);
			else td.appendChild(frag);
		}

		function getArmDataRows() {
			if (!armTable) return [];
			var out = [];
			armTable.querySelectorAll('tr[data-kfc-arm-id]').forEach(function (tr) { out.push(tr); });
			return out;
		}

		function sortArmTable(mode) {
			if (!armTable) return;
			var rows = getArmDataRows();
			if (rows.length < 2) return;
			var tbody = rows[0].parentNode;
			var footRow = tbody.querySelector('tr:last-child');
			var hasFoot = footRow && !footRow.dataset.kfcArmId && (footRow.textContent || '').indexOf('不显示超过') !== -1;
			rows.sort(function (a, b) {
				var eqA = a.dataset.kfcArmEquipped === '1' ? 0 : 1;
				var eqB = b.dataset.kfcArmEquipped === '1' ? 0 : 1;
				if (eqA !== eqB) return eqA - eqB;
				if (mode === 'group') {
					var gA = IG_ARM_GROUPS.indexOf(a.dataset.kfcArmGroup);
					var gB = IG_ARM_GROUPS.indexOf(b.dataset.kfcArmGroup);
					if (gA < 0) gA = 99;
					if (gB < 0) gB = 99;
					if (gA !== gB) return gA - gB;
				}
				return parseInt(b.dataset.kfcArmId, 10) - parseInt(a.dataset.kfcArmId, 10);
			});
			rows.forEach(function (r) {
				if (hasFoot) tbody.insertBefore(r, footRow);
				else tbody.appendChild(r);
			});
			showToast(mode === 'group' ? '已按装备组别排序（装备中置顶）' : '已按装备 ID 降序排列');
		}

		if (armTable) {
			armTable.querySelectorAll('tr').forEach(enhanceArmRow);

			var armBar = document.createElement('div');
			armBar.className = 'kfc-ig-bar';
			armBar.id = 'kfc-ig-arm-bar';
			armBar.innerHTML =
				'<button type="button" class="kfc-mini-btn" data-act="sel-all">全选</button>' +
				'<button type="button" class="kfc-mini-btn" data-act="sel-inv">反选</button>' +
				'<button type="button" class="kfc-mini-btn" data-act="sort-group">按组别排序</button>' +
				'<button type="button" class="kfc-mini-btn" data-act="sort-id">按ID排序</button>' +
				'<button type="button" class="kfc-mini-btn" data-act="pull">拉取下一批</button>' +
				'<button type="button" class="kfc-mini-btn" data-act="final" title="临时穿戴读取最终加成并自动还原（请勿在战斗途中使用）">显示最终加成</button>' +
				'<button type="button" class="kfc-mini-btn kfc-ig-danger" data-act="smelt-sel">熔炼所选</button>' +
				'<button type="button" class="kfc-mini-btn kfc-ig-danger" data-act="smelt-batch">按种类批量熔炼</button>' +
				'<button type="button" class="kfc-mini-btn" data-act="stop" disabled>停止</button>' +
				'<span class="kfc-mybp-status" data-role="status">提示：勾选装备可「熔炼所选」，或点「按种类批量熔炼」自动翻批清空</span>';
			var armResWrap = document.createElement('div');
			armResWrap.className = 'kfc-ig-reswrap';
			armTable.parentNode.insertBefore(armBar, armTable.nextSibling);
			armBar.parentNode.insertBefore(armResWrap, armBar.nextSibling);

			var armStatusEl = armBar.querySelector('[data-role="status"]');
			var armStopBtn = armBar.querySelector('[data-act="stop"]');
			armUi = { bar: armBar, resWrap: armResWrap, statusEl: armStatusEl, stopBtn: armStopBtn };

			function setArmBusy(busy) {
				armBar.querySelectorAll('button[data-act]').forEach(function (b) {
					if (b.dataset.act === 'stop') b.disabled = !busy;
					else b.disabled = busy;
				});
			}

			function runSmeltArms(opts, onComplete) {
				// opts: { idList: [...] } 或 { typeSet: {name:true}, skipMemo: true }
				if (activeTask) {
					showToast('当前正在执行「' + activeTask.name + '」，请等待完成或先点击停止。');
					if (typeof onComplete === 'function') onComplete(true);
					return;
				}
				var safeid = extractIgSafeId();
				if (!safeid) {
					armStatusEl.textContent = '未检测到 safeid，请刷新页面重试。';
					if (typeof onComplete === 'function') onComplete(true);
					return;
				}
				var stopRequested = false;
				activeTask = {
					name: '批量熔炼装备',
					stopFn: function () {
						stopRequested = true;
						armStopBtn.disabled = true;
						armStatusEl.textContent = '正在停止熔炼，等待当前请求完成…';
					}
				};
				setArmBusy(true);
				var ui = makeLogBox(armResWrap);
				var totalDone = 0;
				var totalExp = 0;
				var classExp = { '武器': 0, '护甲': 0, '项链': 0, '其他': 0 };
				var stopReason = '';
				var triedIds = {};

				function updateSum(finished) {
					var parts = [];
					if (classExp['武器']) parts.push('武器经验 +' + classExp['武器']);
					if (classExp['护甲']) parts.push('护甲经验 +' + classExp['护甲']);
					if (classExp['项链']) parts.push('项链经验 +' + classExp['项链']);
					if (!parts.length && totalExp) parts.push('总经验 +' + totalExp);
					var txt = (finished ? '批量熔炼结束：' : '正在批量熔炼：') +
						'已熔炼 ' + totalDone + ' 件' + (parts.length ? '｜' + parts.join('，') : '') +
						(stopReason ? ' — ' + stopReason : '');
					ui.sumEl.textContent = txt;
					armStatusEl.textContent = txt;
				}

				function finish() {
					activeTask = null;
					setArmBusy(false);
					updateSum(true);
					if (typeof onComplete === 'function') onComplete(stopRequested);
				}

				function collectBatch() {
					var list = [];
					getArmDataRows().forEach(function (tr) {
						if (tr.dataset.kfcArmEquipped === '1') return;
						var id = tr.dataset.kfcArmId;
						if (!id || triedIds[id]) return;
						var name = tr.dataset.kfcArmName || '';
						if (opts.idList) {
							if (opts.idList.indexOf(id) !== -1) list.push({ tr: tr, id: id, name: name, armClass: tr.dataset.kfcArmClass || '其他' });
						} else if (opts.typeSet) {
							if (opts.skipMemo && prefs.armMemos[id]) return;
							if (opts.typeSet[name]) list.push({ tr: tr, id: id, name: name, armClass: tr.dataset.kfcArmClass || '其他' });
						}
					});
					return list;
				}

				function runBatchList(batch, idx) {
					if (stopRequested) { stopReason = '已手动停止'; finish(); return; }
					if (idx >= batch.length) {
						if (opts.typeSet) {
							armStatusEl.textContent = '当前批次已熔完，正在自动拉取下一批隐藏装备…';
							fetchNextMyBpObjects('arm', function (added) {
								if (stopRequested) { stopReason = '已手动停止'; finish(); return; }
								var nextBatch = collectBatch();
								if (nextBatch.length > 0) {
									appendLogLine(ui.logEl, '--- 自动拉取新装备 ' + added.arms + ' 件，继续熔炼匹配项 (' + nextBatch.length + ' 件) ---', false);
									setTimeout(function () { runBatchList(nextBatch, 0); }, getCurrentDelay());
								} else {
									stopReason = '所有匹配装备已清空';
									finish();
								}
							});
						} else {
							stopReason = '所选装备已全部熔炼完毕';
							fetchNextMyBpObjects('arm');
							finish();
						}
						return;
					}

					var item = batch[idx];
					triedIds[item.id] = true;
					updateSum(false);
					postIgForm('kf_fw_ig_mybpdt.php', { do: '5', id: item.id, safeid: safeid })
						.then(function (raw) {
							var plain = parsePlainText(raw);
							if (/错误的安全码|请先登录|安全验证/.test(plain)) {
								stopReason = plain;
								appendLogLine(ui.logEl, '[中止] ' + plain, true);
								finish();
								return;
							}
							if (/操作过快|频繁/.test(plain)) {
								delete triedIds[item.id];
								appendLogLine(ui.logEl, '[提示] 操作过快，稍候自动重试 ID:' + item.id, true);
								setTimeout(function () { runBatchList(batch, idx); }, Math.max(1000, getCurrentDelay() * 2));
								return;
							}
							var expM = plain.match(/获得对应装备经验\[\+(\d+)\]/);
							if (expM) {
								var gain = parseInt(expM[1], 10);
								totalDone++;
								totalExp += gain;
								classExp[item.armClass] = (classExp[item.armClass] || 0) + gain;
								if (prefs.armMemos[item.id]) {
									delete prefs.armMemos[item.id];
									saveIgPrefs(prefs);
								}
							} else if (/装备消失|成功/.test(plain)) {
								totalDone++;
							}
							appendLogLine(ui.logEl, '#' + totalDone + ' [' + (item.name || ('ID:' + item.id)) + '] ' + plain, false);
							if (item.tr && item.tr.parentNode) item.tr.parentNode.removeChild(item.tr);
							updateSum(false);
							setTimeout(function () { runBatchList(batch, idx + 1); }, getCurrentDelay());
						})
						.catch(function (err) {
							appendLogLine(ui.logEl, '[错误] ID:' + item.id + ' ' + (err && err.message || '网络异常'), true);
							setTimeout(function () { runBatchList(batch, idx + 1); }, getCurrentDelay());
						});
				}

				var firstBatch = collectBatch();
				if (!firstBatch.length) {
					stopReason = '当前背包没有符合条件的未装备物品';
					finish();
					return;
				}
				runBatchList(firstBatch, 0);
			}

			runSmeltArmsFn = runSmeltArms;

			function runShowFinalAddition() {
				if (activeTask) {
					showToast('当前正在执行「' + activeTask.name + '」，请等待完成或先点击停止。');
					return;
				}
				var safeid = extractIgSafeId();
				if (!safeid) { showToast('未检测到 safeid，请刷新页面。'); return; }
				var targets = [];
				var checked = armTable.querySelectorAll('.kfc-arm-chk:checked');
				if (checked.length > 0) {
					checked.forEach(function (c) {
						var tr = c.closest('tr[data-kfc-arm-id]');
						if (tr) targets.push(tr);
					});
				} else {
					getArmDataRows().forEach(function (tr) {
						if (tr.dataset.kfcArmEquipped !== '1') targets.push(tr);
					});
				}
				if (!targets.length) { showToast('没有可检测的未穿戴装备。'); return; }
				var oriEquipped = [];
				getArmDataRows().forEach(function (tr) {
					if (tr.dataset.kfcArmEquipped === '1') {
						oriEquipped.push({ id: tr.dataset.kfcArmId, armClass: tr.dataset.kfcArmClass });
					}
				});
				if (!confirm('将依次临时穿戴 ' + targets.length + ' 件装备读取最终加成，结束后自动换回原装备。\n警告：请勿在争夺战斗途中使用此功能！确定继续？')) return;

				var stopRequested = false;
				activeTask = {
					name: '读取最终加成',
					stopFn: function () { stopRequested = true; armStopBtn.disabled = true; }
				};
				setArmBusy(true);
				var idx = 0;

				function restoreOriginals(rIdx) {
					if (rIdx >= oriEquipped.length) {
						activeTask = null;
						setArmBusy(false);
						armStatusEl.textContent = '最终加成读取完成，已自动还原原有装备。';
						return;
					}
					armStatusEl.textContent = '正在还原原有装备 (' + (rIdx + 1) + '/' + oriEquipped.length + ')…';
					postIgForm('kf_fw_ig_mybpdt.php', { do: '4', id: oriEquipped[rIdx].id, safeid: safeid })
						.finally(function () { setTimeout(function () { restoreOriginals(rIdx + 1); }, getCurrentDelay()); });
				}

				function checkNext() {
					if (stopRequested || idx >= targets.length) {
						restoreOriginals(0);
						return;
					}
					var tr = targets[idx];
					var armId = tr.dataset.kfcArmId;
					var armClass = tr.dataset.kfcArmClass;
					armStatusEl.textContent = '正在读取第 ' + (idx + 1) + '/' + targets.length + ' 件装备最终加成 (ID:' + armId + ')…';
					postIgForm('kf_fw_ig_mybpdt.php', { do: '4', id: armId, safeid: safeid })
						.then(function () {
							return fetch(location.origin + '/kf_fw_ig_index.php?t=' + Date.now(), { credentials: 'same-origin' });
						})
						.then(function (r) { return r.text(); })
						.then(function (html) {
							var re = armClass === '武器' ? />(攻击伤害\+[^<>]+)</ : />(受伤回血\+[^<>]+)</;
							var m = html.match(re);
							if (m && tr.cells[2]) {
								var old = tr.cells[2].querySelector('.kfc-arm-final');
								if (old) old.remove();
								var span = document.createElement('span');
								span.className = 'kfc-arm-final';
								span.textContent = '最终加成：' + m[1].trim();
								tr.cells[2].appendChild(span);
							}
						})
						.catch(function () {})
						.finally(function () {
							idx++;
							setTimeout(checkNext, getCurrentDelay());
						});
				}
				checkNext();
			}

			armBar.addEventListener('click', function (e) {
				var btn = e.target && e.target.closest ? e.target.closest('button[data-act]') : null;
				if (!btn) return;
				var act = btn.dataset.act;
				if (act === 'sel-all') {
					armTable.querySelectorAll('.kfc-arm-chk').forEach(function (c) { c.checked = true; });
				} else if (act === 'sel-inv') {
					armTable.querySelectorAll('.kfc-arm-chk').forEach(function (c) { c.checked = !c.checked; });
				} else if (act === 'sort-group') {
					sortArmTable('group');
				} else if (act === 'sort-id') {
					sortArmTable('id');
				} else if (act === 'pull') {
					fetchNextMyBpObjects('arm', function (added) {
						showToast('已拉取装备背包（新增 ' + added.arms + ' 件）');
					});
				} else if (act === 'final') {
					runShowFinalAddition();
				} else if (act === 'stop') {
					requestStopActive();
				} else if (act === 'smelt-sel') {
					var ids = [];
					armTable.querySelectorAll('.kfc-arm-chk:checked').forEach(function (c) { ids.push(c.value); });
					if (!ids.length) { showToast('请先勾选需要熔炼的装备。'); return; }
					if (!confirm('确定要熔炼所选的 ' + ids.length + ' 件装备吗？熔炼后装备将消失并转化为装备经验。')) return;
					runSmeltArms({ idList: ids });
				} else if (act === 'smelt-batch') {
					var matHtml = '<ul class="kfc-ig-mat">';
					IG_ARM_GROUPS.forEach(function (grp) {
						matHtml += '<li><b style="min-width:44px;">' + grp + '：</b>';
						IG_ARM_PREFIXES.forEach(function (pfx) {
							var full = pfx + '的' + grp;
							var checked = prefs.smeltTypes.indexOf(full) !== -1;
							var warnCol = pfx === '传奇' ? ' style="color:#FF6600;font-weight:bold;"' : '';
							matHtml += '<label' + warnCol + '><input type="checkbox" name="kfc-sm-type" data-pfx="' + pfx + '" value="' + full + '"' + (checked ? ' checked' : '') + '> ' + pfx + '</label>';
						});
						matHtml += '</li>';
					});
					matHtml += '</ul>';
					var body =
						'<div>选择要批量熔炼的装备种类（熔完当前 10 件将自动拉取后续隐藏装备继续熔炼）：</div>' +
						matHtml +
						'<label style="display:flex;align-items:center;gap:6px;margin-top:8px;">' +
							'<input type="checkbox" id="kfc-sm-skipmemo"' + (prefs.skipMemoOnSmelt ? ' checked' : '') + '> 自动跳过已添加备注的装备（防止误熔极品）' +
						'</label>';
					var footer =
						'<button type="button" class="kfc-mini-btn" id="kfc-sm-nonleg">全选非传奇</button>' +
						'<button type="button" class="kfc-mini-btn" id="kfc-sm-all">全选</button>' +
						'<button type="button" class="kfc-mini-btn" id="kfc-sm-inv">反选</button>' +
						'<button type="button" class="kfc-mini-btn kfc-ig-danger" id="kfc-sm-go">开始批量熔炼</button>' +
						'<button type="button" class="kfc-mini-btn" data-kfc-close="1">取消</button>';
					var modal = createIgModal('按种类批量熔炼装备', body, footer);
					var chks = modal.mask.querySelectorAll('input[name="kfc-sm-type"]');
					modal.mask.querySelector('#kfc-sm-nonleg').addEventListener('click', function () {
						chks.forEach(function (c) { c.checked = c.dataset.pfx !== '传奇'; });
					});
					modal.mask.querySelector('#kfc-sm-all').addEventListener('click', function () {
						chks.forEach(function (c) { c.checked = true; });
					});
					modal.mask.querySelector('#kfc-sm-inv').addEventListener('click', function () {
						chks.forEach(function (c) { c.checked = !c.checked; });
					});
					modal.mask.querySelector('#kfc-sm-go').addEventListener('click', function () {
						var selected = [];
						var typeSet = {};
						var hasLegend = false;
						chks.forEach(function (c) {
							if (c.checked) {
								selected.push(c.value);
								typeSet[c.value] = true;
								if (c.dataset.pfx === '传奇') hasLegend = true;
							}
						});
						if (!selected.length) { showToast('请至少勾选一种装备。'); return; }
						var skipMemo = !!modal.mask.querySelector('#kfc-sm-skipmemo').checked;
						prefs.smeltTypes = selected;
						prefs.skipMemoOnSmelt = skipMemo;
						saveIgPrefs(prefs);
						var tip = '确定按所选 ' + selected.length + ' 种规则批量熔炼装备吗？' +
							(hasLegend ? '\n⚠️ 注意：你勾选了【传奇】品质装备，熔炼后无法恢复！' : '');
						if (!confirm(tip)) return;
						modal.close();
						runSmeltArms({ typeSet: typeSet, skipMemo: skipMemo });
					});
				}
			});
		}

		/* ---------- C. 道具背包增强（勾选使用/出售 + 按种类批量使用/出售并自动翻批拉取） ---------- */
		function enhanceItemRow(tr) {
			if (!tr || tr.dataset.kfcItemInit === '1') return;
			if (!tr.id || !/^wp_\d+$/.test(tr.id) || tr.cells.length < 3) return;
			var itemId = tr.id.replace('wp_', '');
			var nameTd = tr.cells[2];
			var itemName = (nameTd.textContent || '').trim();
			if (!itemName) return;

			tr.dataset.kfcItemInit = '1';
			tr.dataset.kfcItemId = itemId;
			tr.dataset.kfcItemName = itemName;

			if (!tr.cells[0].querySelector('.kfc-item-chk')) {
				var chk = document.createElement('input');
				chk.type = 'checkbox';
				chk.className = 'kfc-ig-chk kfc-item-chk';
				chk.value = itemId;
				tr.cells[0].insertBefore(chk, tr.cells[0].firstChild);
			}
			var lv = IG_ITEM_LEVELS[itemName];
			if (lv && !nameTd.querySelector('.kfc-item-lv')) {
				var badge = document.createElement('span');
				badge.className = 'kfc-item-lv';
				badge.textContent = 'Lv.' + lv;
				nameTd.insertBefore(badge, nameTd.firstChild);
			}
		}

		if (itemTable) {
			itemTable.querySelectorAll('tr').forEach(enhanceItemRow);

			var itemBar = document.createElement('div');
			itemBar.className = 'kfc-ig-bar';
			itemBar.id = 'kfc-ig-item-bar';
			itemBar.innerHTML =
				'<button type="button" class="kfc-mini-btn" data-act="sel-all">全选</button>' +
				'<button type="button" class="kfc-mini-btn" data-act="sel-inv">反选</button>' +
				'<button type="button" class="kfc-mini-btn" data-act="pull">拉取下一批</button>' +
				'<button type="button" class="kfc-mini-btn kfc-primary" data-act="use-sel">使用所选</button>' +
				'<button type="button" class="kfc-mini-btn kfc-ig-danger" data-act="sell-sel">出售所选</button>' +
				'<button type="button" class="kfc-mini-btn kfc-primary" data-act="use-batch">按种类批量使用</button>' +
				'<button type="button" class="kfc-mini-btn kfc-ig-danger" data-act="sell-batch">按种类批量出售</button>' +
				'<button type="button" class="kfc-mini-btn" data-act="stop" disabled>停止</button>' +
				'<span class="kfc-mybp-status" data-role="status">提示：批量使用/出售将自动翻批拉取超过 20 件的隐藏道具</span>';
			var itemResWrap = document.createElement('div');
			itemResWrap.className = 'kfc-ig-reswrap';
			itemTable.parentNode.insertBefore(itemBar, itemTable.nextSibling);
			itemBar.parentNode.insertBefore(itemResWrap, itemBar.nextSibling);

			var itemStatusEl = itemBar.querySelector('[data-role="status"]');
			var itemStopBtn = itemBar.querySelector('[data-act="stop"]');

			function setItemBusy(busy) {
				itemBar.querySelectorAll('button[data-act]').forEach(function (b) {
					if (b.dataset.act === 'stop') b.disabled = !busy;
					else b.disabled = busy;
				});
			}

			function getAvailableItemNames() {
				var set = {};
				var list = [];
				IG_ITEM_LIST.forEach(function (n) { set[n] = true; list.push(n); });
				itemTable.querySelectorAll('tr[data-kfc-item-name]').forEach(function (tr) {
					var nm = tr.dataset.kfcItemName;
					if (nm && !set[nm]) { set[nm] = true; list.push(nm); }
				});
				return list;
			}

			function runItemBatch(mode, opts, onComplete) {
				// mode: 'use' (do=1) | 'sell' (do=2)
				if (activeTask) {
					showToast('当前正在执行「' + activeTask.name + '」，请等待完成或先点击停止。');
					if (typeof onComplete === 'function') onComplete(true);
					return;
				}
				var safeid = extractIgSafeId();
				if (!safeid) {
					itemStatusEl.textContent = '未检测到 safeid，请刷新页面重试。';
					if (typeof onComplete === 'function') onComplete(true);
					return;
				}
				var isUse = mode === 'use';
				var label = isUse ? '批量使用道具' : '批量出售道具';
				var stopRequested = false;
				activeTask = {
					name: label,
					stopFn: function () {
						stopRequested = true;
						itemStopBtn.disabled = true;
						itemStatusEl.textContent = '正在停止，等待当前请求返回…';
					}
				};
				setItemBusy(true);
				var ui = makeLogBox(itemResWrap);
				var doneCount = 0;
				var validCount = 0;
				var invalidCount = 0;
				var totalKfb = 0;
				var skippedTypes = {};
				var triedIds = {};
				var stopReason = '';

				function updateSum(finished) {
					var detail = isUse
						? ('已使用 ' + doneCount + ' 件（有效 ' + validCount + ' / 无效 ' + invalidCount + '）')
						: ('已出售 ' + doneCount + ' 件｜累计获得 KFB +' + totalKfb);
					var txt = (finished ? label + '结束：' : '正在' + label + '：') + detail + (stopReason ? ' — ' + stopReason : '');
					ui.sumEl.textContent = txt;
					itemStatusEl.textContent = txt;
				}

				function finish() {
					activeTask = null;
					setItemBusy(false);
					updateSum(true);
					if (typeof onComplete === 'function') onComplete(stopRequested);
				}

				function collectBatch() {
					var list = [];
					itemTable.querySelectorAll('tr[data-kfc-item-id]').forEach(function (tr) {
						var id = tr.dataset.kfcItemId;
						var nm = tr.dataset.kfcItemName || '';
						if (!id || triedIds[id] || skippedTypes[nm]) return;
						if (opts.idList) {
							if (opts.idList.indexOf(id) !== -1) list.push({ tr: tr, id: id, name: nm });
						} else if (opts.typeSet && opts.typeSet[nm]) {
							list.push({ tr: tr, id: id, name: nm });
						}
					});
					return list;
				}

				function runList(batch, idx) {
					if (stopRequested) { stopReason = '已手动停止'; finish(); return; }
					if (idx >= batch.length) {
						if (opts.typeSet) {
							itemStatusEl.textContent = '当前批次已处理完，正在自动拉取下一批隐藏道具…';
							fetchNextMyBpObjects('item', function (added) {
								if (stopRequested) { stopReason = '已手动停止'; finish(); return; }
								var nextBatch = collectBatch();
								if (nextBatch.length > 0) {
									appendLogLine(ui.logEl, '--- 自动拉取新道具 ' + added.items + ' 件，继续处理匹配项 (' + nextBatch.length + ' 件) ---', false);
									setTimeout(function () { runList(nextBatch, 0); }, getCurrentDelay());
								} else {
									stopReason = '所有匹配道具已处理完毕';
									finish();
								}
							});
						} else {
							stopReason = '所选道具已全部处理完毕';
							fetchNextMyBpObjects('item');
							finish();
						}
						return;
					}

					var it = batch[idx];
					if (skippedTypes[it.name]) { runList(batch, idx + 1); return; }
					triedIds[it.id] = true;
					updateSum(false);
					postIgForm('kf_fw_ig_mybpdt.php', { do: isUse ? '1' : '2', id: it.id, safeid: safeid })
						.then(function (raw) {
							var plain = parsePlainText(raw);
							if (/错误的安全码|请先登录|安全验证/.test(plain)) {
								stopReason = plain;
								appendLogLine(ui.logEl, '[中止] ' + plain, true);
								finish();
								return;
							}
							if (/操作过快|频繁/.test(plain)) {
								delete triedIds[it.id];
								appendLogLine(ui.logEl, '[提示] 操作过快，稍候自动重试 ' + it.name, true);
								setTimeout(function () { runList(batch, idx); }, Math.max(1000, getCurrentDelay() * 2));
								return;
							}
							if (isUse) {
								if (/无法再使用|已达上限|不能再使用/.test(plain)) {
									skippedTypes[it.name] = true;
									appendLogLine(ui.logEl, '[跳过此类] 【' + it.name + '】' + plain, true);
									setTimeout(function () { runList(batch, idx + 1); }, getCurrentDelay());
									return;
								}
								doneCount++;
								if (/成功！/.test(plain)) validCount++;
								else invalidCount++;
							} else {
								doneCount++;
								var km = plain.match(/出售该物品获得了\[\s*(\d+)\s*\]KFB/i) || plain.match(/(\d+)\s*KFB/i);
								if (km) totalKfb += parseInt(km[1], 10);
							}
							appendLogLine(ui.logEl, '#' + doneCount + ' 【' + it.name + '】' + plain, false);
							if (it.tr && it.tr.parentNode) it.tr.parentNode.removeChild(it.tr);
							updateSum(false);
							setTimeout(function () { runList(batch, idx + 1); }, getCurrentDelay());
						})
						.catch(function (err) {
							appendLogLine(ui.logEl, '[错误] ' + it.name + ' ' + (err && err.message || '网络异常'), true);
							setTimeout(function () { runList(batch, idx + 1); }, getCurrentDelay());
						});
				}

				var firstBatch = collectBatch();
				if (!firstBatch.length) {
					stopReason = '当前背包没有符合条件的道具';
					finish();
					return;
				}
				runList(firstBatch, 0);
			}

			runItemBatchFn = runItemBatch;

			function openItemTypeModal(mode) {
				var isUse = mode === 'use';
				var saved = isUse ? prefs.useItemTypes : prefs.sellItemTypes;
				var allNames = getAvailableItemNames();
				var counts = {};
				itemTable.querySelectorAll('tr[data-kfc-item-name]').forEach(function (tr) {
					var nm = tr.dataset.kfcItemName;
					counts[nm] = (counts[nm] || 0) + 1;
				});
				var gridHtml = '<div class="kfc-ig-mat-grid">';
				allNames.forEach(function (nm) {
					var checked = saved.indexOf(nm) !== -1;
					var lv = IG_ITEM_LEVELS[nm] ? ('[Lv.' + IG_ITEM_LEVELS[nm] + '] ') : '';
					var cntStr = counts[nm] ? (' <b style="color:#ff8f45;">(现可见 ' + counts[nm] + ')</b>') : '';
					gridHtml +=
						'<label><input type="checkbox" name="kfc-it-type" value="' + escapeHtml(nm) + '"' + (checked ? ' checked' : '') + '> ' +
						escapeHtml(lv + nm) + cntStr + '</label>';
				});
				gridHtml += '</div>';
				var body =
					'<div>请选择要批量' + (isUse ? '使用' : '出售') + '的道具种类（将自动翻批拉取超过 20 件的隐藏道具）：</div>' +
					gridHtml;
				var footer =
					'<button type="button" class="kfc-mini-btn" id="kfc-it-all">全选</button>' +
					'<button type="button" class="kfc-mini-btn" id="kfc-it-inv">反选</button>' +
					'<button type="button" class="kfc-mini-btn ' + (isUse ? 'kfc-primary' : 'kfc-ig-danger') + '" id="kfc-it-go">开始批量' + (isUse ? '使用' : '出售') + '</button>' +
					'<button type="button" class="kfc-mini-btn" data-kfc-close="1">取消</button>';
				var modal = createIgModal(isUse ? '按种类批量使用道具' : '按种类批量出售道具', body, footer);
				var chks = modal.mask.querySelectorAll('input[name="kfc-it-type"]');
				modal.mask.querySelector('#kfc-it-all').addEventListener('click', function () { chks.forEach(function (c) { c.checked = true; }); });
				modal.mask.querySelector('#kfc-it-inv').addEventListener('click', function () { chks.forEach(function (c) { c.checked = !c.checked; }); });
				modal.mask.querySelector('#kfc-it-go').addEventListener('click', function () {
					var selected = [];
					var typeSet = {};
					chks.forEach(function (c) {
						if (c.checked) { selected.push(c.value); typeSet[c.value] = true; }
					});
					if (!selected.length) { showToast('请至少勾选一种道具。'); return; }
					if (isUse) prefs.useItemTypes = selected;
					else prefs.sellItemTypes = selected;
					saveIgPrefs(prefs);
					if (!confirm('确定批量' + (isUse ? '使用' : '出售') + '所选 ' + selected.length + ' 种道具吗？')) return;
					modal.close();
					runItemBatch(mode, { typeSet: typeSet });
				});
			}

			itemBar.addEventListener('click', function (e) {
				var btn = e.target && e.target.closest ? e.target.closest('button[data-act]') : null;
				if (!btn) return;
				var act = btn.dataset.act;
				if (act === 'sel-all') {
					itemTable.querySelectorAll('.kfc-item-chk').forEach(function (c) { c.checked = true; });
				} else if (act === 'sel-inv') {
					itemTable.querySelectorAll('.kfc-item-chk').forEach(function (c) { c.checked = !c.checked; });
				} else if (act === 'pull') {
					fetchNextMyBpObjects('item', function (added) {
						showToast('已拉取道具背包（新增 ' + added.items + ' 件）');
					});
				} else if (act === 'stop') {
					requestStopActive();
				} else if (act === 'use-sel' || act === 'sell-sel') {
					var ids = [];
					itemTable.querySelectorAll('.kfc-item-chk:checked').forEach(function (c) { ids.push(c.value); });
					if (!ids.length) { showToast('请先勾选需要操作的道具。'); return; }
					var isUse = act === 'use-sel';
					if (!confirm('确定要' + (isUse ? '使用' : '出售') + '所选的 ' + ids.length + ' 件道具吗？')) return;
					runItemBatch(isUse ? 'use' : 'sell', { idList: ids });
				} else if (act === 'use-batch') {
					openItemTypeModal('use');
				} else if (act === 'sell-batch') {
					openItemTypeModal('sell');
				}
			});
		}

		/* ---------- D. 自动拉取下一批隐藏装备/道具（突破 10 件装备 / 20 件道具显示限制） ---------- */
		function fetchNextMyBpObjects(scope, cb) {
			fetch(location.origin + '/kf_fw_ig_mybp.php?t=' + Date.now(), { credentials: 'same-origin' })
				.then(function (r) { return r.text(); })
				.then(function (html) {
					var doc = new DOMParser().parseFromString(html, 'text/html');
					var added = { arms: 0, items: 0 };

					// 同步最新盒子计数
					var newBoxLinks = doc.querySelectorAll('a[onclick*="dkhz("]');
					newBoxLinks.forEach(function (lnk) {
						var m = (lnk.getAttribute('onclick') || '').match(/dkhz\(\s*['"]?(\d+)['"]?\s*\)/);
						if (!m || !boxEntries[m[1]]) return;
						var td = lnk.closest('td');
						var prevRow = td && td.parentElement ? td.parentElement.previousElementSibling : null;
						var cell = prevRow && prevRow.cells ? prevRow.cells[td.cellIndex] : null;
						if (cell) {
							var cm = (cell.textContent || '').match(/\[\s*(\d+)\s*个\s*\]/);
							if (cm) setBoxCount(boxEntries[m[1]], parseInt(cm[1], 10));
						}
					});

					if ((scope === 'arm' || scope === 'both') && armTable) {
						var newArmTable = doc.querySelector('table.kf_fw_ig4');
						if (newArmTable) {
							var armBody = armTable.tBodies[0] || armTable;
							var armFoot = armBody.querySelector('tr:last-child');
							var hasArmFoot = armFoot && !armFoot.dataset.kfcArmId && (armFoot.textContent || '').indexOf('不显示超过') !== -1;
							newArmTable.querySelectorAll('tr').forEach(function (r) {
								var idMatch = (r.id || '').match(/^wp_(\d+)$/);
								var tdWp = r.querySelector('td[id^="wp_"]');
								var armId = idMatch ? idMatch[1] : (tdWp ? tdWp.id.replace('wp_', '') : '');
								if (!armId) return;
								if (armTable.querySelector('tr[data-kfc-arm-id="' + armId + '"]')) return;
								var imported = document.importNode(r, true);
								if (hasArmFoot) armBody.insertBefore(imported, armFoot);
								else armBody.appendChild(imported);
								enhanceArmRow(imported);
								added.arms++;
							});
						}
					}

					if ((scope === 'item' || scope === 'both') && itemTable) {
						var newItemTable = null;
						doc.querySelectorAll('table.kf_fw_ig1').forEach(function (tb) {
							if ((tb.textContent || '').indexOf('我的道具背包') !== -1) newItemTable = tb;
						});
						if (newItemTable) {
							var itemBody = itemTable.tBodies[0] || itemTable;
							var itemFoot = itemBody.querySelector('tr:last-child');
							var hasItemFoot = itemFoot && !itemFoot.dataset.kfcItemId && (itemFoot.textContent || '').indexOf('不显示超过') !== -1;
							newItemTable.querySelectorAll('tr[id^="wp_"]').forEach(function (r) {
								var itemId = r.id.replace('wp_', '');
								if (!itemId || itemTable.querySelector('tr[data-kfc-item-id="' + itemId + '"]')) return;
								var imported = document.importNode(r, true);
								if (hasItemFoot) itemBody.insertBefore(imported, itemFoot);
								else itemBody.appendChild(imported);
								enhanceItemRow(imported);
								added.items++;
							});
						}
					}

					if (typeof cb === 'function') cb(added);
				})
				.catch(function () {
					if (typeof cb === 'function') cb({ arms: 0, items: 0 });
				});
		}
	}

	/* -------------------- 2. 争夺首页（kf_fw_ig_index.php）：经验差 / 实时配点 / 方案预设 / 快捷换装 / 日志汇总 -------------------- */
	function initItemGameIndex() {
		var propTable = document.querySelector('table.kf_fw_ig3');
		var wdsx = document.getElementById('wdsx');
		if (!propTable || propTable.dataset.kfcIgIndexInit === '1') return;
		propTable.dataset.kfcIgIndexInit = '1';

		var prefs = loadIgPrefs();

		// 2.1 武器/护甲/项链下一级经验差值
		function renderExpDiffs() {
			propTable.querySelectorAll('.kfc-ig-expdiff').forEach(function (n) { n.remove(); });
			propTable.querySelectorAll('input[type="text"]').forEach(function (inp) {
				var m = (inp.value || '').match(/^(武器|护甲|项链)等级\[\s*(\d+)\s*\]\s*经验\s*:\s*(\d+)/);
				if (!m) return;
				var lvl = parseInt(m[2], 10);
				var exp = parseInt(m[3], 10);
				var need = (lvl + 1) * (lvl + 1) * 2;
				var diff = need - exp;
				var sp = document.createElement('span');
				sp.className = 'kfc-ig-expdiff';
				sp.title = '升至 ' + (lvl + 1) + ' 级需 ' + need + ' 经验';
				sp.textContent = diff > 0 ? ('(差' + diff + ')') : '(可升)';
				inp.parentNode.appendChild(sp);
			});
		}
		renderExpDiffs();

		// 2.2 属性配点区增强（默认展开 + 剩余点数实时计算 + 方案预设 + AJAX无刷新保存 + 快捷换装）
		if (wdsx) {
			if (KFOL_CFG.igAlwaysOpenPoint) wdsx.style.display = '';
			var form = wdsx.querySelector('form[name="rvrc1"]');
			var ptTable = form ? form.querySelector('table.kf_fw_ig1') : null;
			if (form && ptTable) {
				var fieldDefs = [
					{ name: 's1', label: '力量', calc: function (v) { return '攻击 +' + (v * 5); } },
					{ name: 's2', label: '体质', calc: function (v) { return '生命 +' + (v * 20); } },
					{ name: 'd1', label: '敏捷', calc: function (v) { return '攻速 +' + (v * 2); } },
					{ name: 'd2', label: '灵活', calc: function (v) { return '暴击 ' + (v > 0 ? ((v / (v + 100)) * 100).toFixed(2) : '0.00') + '%'; } },
					{ name: 'i1', label: '智力', calc: function (v) { return '技能 ' + (v > 0 ? ((v / (v + 90)) * 100).toFixed(2) : '0.00') + '%'; } },
					{ name: 'i2', label: '意志', calc: function (v) { return '减伤 ' + (v > 0 ? ((v / (v + 150)) * 100).toFixed(2) : '0.00') + '%'; } }
				];

				function getTotalDistributable() {
					var inp = propTable.querySelector('input[value*="可分配属性"]');
					var m = inp ? (inp.value || '').match(/(\d+)\s*可分配属性/) : null;
					return m ? parseInt(m[1], 10) : 0;
				}

				var fields = [];
				var origValues = {};
				fieldDefs.forEach(function (fd) {
					var inp = form.querySelector('input[name="' + fd.name + '"]');
					if (!inp) return;
					var bonus = 0;
					var sp = inp.parentNode ? inp.parentNode.querySelector('span') : null;
					var bm = sp ? (sp.textContent || '').match(/\+\s*(\d+)/) : null;
					if (bm) bonus = parseInt(bm[1], 10);
					origValues[fd.name] = parseInt(inp.value, 10) || 0;
					var prev = document.createElement('span');
					prev.className = 'kfc-ig-ptprev';
					inp.parentNode.appendChild(prev);
					fields.push({ def: fd, inp: inp, bonus: bonus, prev: prev });
				});

				// 顶部配点工具行
				var ptRow = document.createElement('tr');
				var ptTd = document.createElement('td');
				ptTd.colSpan = 2;
				ptTd.style.padding = '0';
				ptTd.innerHTML =
					'<div class="kfc-ig-ptbar">' +
						'<span class="kfc-ig-ptsum" id="kfc-ig-ptsum"></span>' +
						'<button type="button" class="kfc-mini-btn" id="kfc-pt-avg">平均分配</button>' +
						'<button type="button" class="kfc-mini-btn" id="kfc-pt-fill">补满剩余</button>' +
						'<button type="button" class="kfc-mini-btn" id="kfc-pt-reset">恢复原值</button>' +
						'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-pt-ajax">无刷新保存配点</button>' +
						'<select id="kfc-pt-preset" style="height:22px;"><option value="">-- 配点方案预设 --</option></select>' +
						'<button type="button" class="kfc-mini-btn" id="kfc-pt-save">存为方案</button>' +
						'<button type="button" class="kfc-mini-btn kfc-ig-danger" id="kfc-pt-del">删方案</button>' +
						'<label><input type="checkbox" id="kfc-pt-autoopen"' + (KFOL_CFG.igAlwaysOpenPoint ? ' checked' : '') + '> 默认展开</label>' +
						'<button type="button" class="kfc-mini-btn" id="kfc-pt-qswap">快捷换装（背包）</button>' +
					'</div>' +
					'<div id="kfc-ig-qswap-box" class="kfc-ig-qswap" style="display:none;"></div>';
				ptRow.appendChild(ptTd);
				var ptBody = ptTable.tBodies[0] || ptTable;
				var firstFieldRow = fields.length ? fields[0].inp.closest('tr') : null;
				if (firstFieldRow && firstFieldRow.parentNode === ptBody) ptBody.insertBefore(ptRow, firstFieldRow);
				else ptBody.appendChild(ptRow);

				var ptSumEl = ptTd.querySelector('#kfc-ig-ptsum');
				var presetSel = ptTd.querySelector('#kfc-pt-preset');
				var qswapBox = ptTd.querySelector('#kfc-ig-qswap-box');

				function refreshPresetSelect() {
					presetSel.innerHTML = '<option value="">-- 配点方案预设 (' + prefs.pointPresets.length + ') --</option>';
					prefs.pointPresets.forEach(function (p, i) {
						var opt = document.createElement('option');
						opt.value = String(i);
						opt.textContent = p.name + ' (' + p.s1 + '/' + p.s2 + '/' + p.d1 + '/' + p.d2 + '/' + p.i1 + '/' + p.i2 + ')';
						presetSel.appendChild(opt);
					});
				}
				refreshPresetSelect();

				function updatePointSummary() {
					var total = getTotalDistributable();
					var used = 0;
					fields.forEach(function (f) {
						var val = Math.max(0, parseInt(f.inp.value, 10) || 0);
						used += val;
						f.prev.textContent = '→ ' + f.def.calc(val + f.bonus);
					});
					var left = total - used;
					ptSumEl.textContent = '已分配 ' + used + ' / ' + total + '｜剩余 ' + left + ' 点';
					ptSumEl.classList.toggle('is-over', left < 0);
				}

				fields.forEach(function (f) {
					f.inp.addEventListener('input', updatePointSummary);
					f.inp.addEventListener('change', updatePointSummary);
				});
				updatePointSummary();

				ptTd.querySelector('#kfc-pt-avg').addEventListener('click', function () {
					var total = getTotalDistributable();
					if (!fields.length || total <= 0) return;
					var base = Math.floor(total / fields.length);
					var rem = total - base * fields.length;
					fields.forEach(function (f, i) {
						f.inp.value = String(base + (i < rem ? 1 : 0));
					});
					updatePointSummary();
				});

				ptTd.querySelector('#kfc-pt-fill').addEventListener('click', function () {
					var total = getTotalDistributable();
					var used = 0;
					fields.forEach(function (f) { used += Math.max(0, parseInt(f.inp.value, 10) || 0); });
					var left = total - used;
					if (left <= 0) { showToast('当前没有多余可分配点数。'); return; }
					if (used === 0) {
						ptTd.querySelector('#kfc-pt-avg').click();
						return;
					}
					var added = 0;
					fields.forEach(function (f, i) {
						var cur = Math.max(0, parseInt(f.inp.value, 10) || 0);
						var add = i === fields.length - 1 ? (left - added) : Math.floor((cur / used) * left);
						added += add;
						f.inp.value = String(cur + add);
					});
					updatePointSummary();
				});

				ptTd.querySelector('#kfc-pt-reset').addEventListener('click', function () {
					fields.forEach(function (f) { f.inp.value = String(origValues[f.def.name] || 0); });
					updatePointSummary();
				});

				presetSel.addEventListener('change', function () {
					var idx = parseInt(presetSel.value, 10);
					if (isNaN(idx) || !prefs.pointPresets[idx]) return;
					var p = prefs.pointPresets[idx];
					fields.forEach(function (f) {
						if (p[f.def.name] != null) f.inp.value = String(p[f.def.name]);
					});
					updatePointSummary();
				});

				ptTd.querySelector('#kfc-pt-save').addEventListener('click', function () {
					var name = prompt('请输入配点方案名称（如：低层速刷 / 高层堆防）：', '方案 ' + (prefs.pointPresets.length + 1));
					if (!name || !name.trim()) return;
					var obj = { name: name.trim() };
					fields.forEach(function (f) { obj[f.def.name] = Math.max(0, parseInt(f.inp.value, 10) || 0); });
					prefs.pointPresets.push(obj);
					saveIgPrefs(prefs);
					refreshPresetSelect();
					showToast('已保存配点方案：' + obj.name);
				});

				ptTd.querySelector('#kfc-pt-del').addEventListener('click', function () {
					var idx = parseInt(presetSel.value, 10);
					if (isNaN(idx) || !prefs.pointPresets[idx]) { showToast('请先在下拉框选择要删除的方案。'); return; }
					var nm = prefs.pointPresets[idx].name;
					if (!confirm('确定删除配点方案「' + nm + '」吗？')) return;
					prefs.pointPresets.splice(idx, 1);
					saveIgPrefs(prefs);
					refreshPresetSelect();
					showToast('已删除方案：' + nm);
				});

				ptTd.querySelector('#kfc-pt-autoopen').addEventListener('change', function (e) {
					KFOL_CFG.igAlwaysOpenPoint = !!e.target.checked;
					saveKfolCfg(KFOL_CFG);
					showToast(KFOL_CFG.igAlwaysOpenPoint ? '已开启进入争夺页自动展开属性区' : '已关闭自动展开属性区');
				});

				function refreshIndexStatsFromServer() {
					return fetch(location.origin + '/kf_fw_ig_index.php?t=' + Date.now(), { credentials: 'same-origin' })
						.then(function (r) { return r.text(); })
						.then(function (html) {
							var doc = new DOMParser().parseFromString(html, 'text/html');
							var newProps = doc.querySelectorAll('table.kf_fw_ig3 input[type="text"]');
							var curProps = propTable.querySelectorAll('input[type="text"]');
							for (var i = 0; i < Math.min(newProps.length, curProps.length); i++) {
								curProps[i].value = newProps[i].value;
							}
							renderExpDiffs();
							// 更新装备描述单元格与剩余修改次数
							var newDesc = doc.querySelector('#wdsx table.kf_fw_ig1 tr:first-child td');
							var curDesc = ptTable.querySelector('tr:first-child td');
							if (newDesc && curDesc) curDesc.innerHTML = newDesc.innerHTML;
							var newSubmitRow = doc.querySelector('#wdsx input[name="prosubmit"]');
							var curSubmitRow = form.querySelector('input[name="prosubmit"]');
							if (newSubmitRow && curSubmitRow && newSubmitRow.closest('tr') && curSubmitRow.closest('tr')) {
								var nTds = newSubmitRow.closest('tr').cells;
								var cTds = curSubmitRow.closest('tr').cells;
								if (nTds[1] && cTds[1]) cTds[1].innerHTML = nTds[1].innerHTML;
							}
							fields.forEach(function (f) {
								var nInp = doc.querySelector('#wdsx input[name="' + f.def.name + '"]');
								if (nInp) {
									f.inp.value = nInp.value;
									origValues[f.def.name] = parseInt(nInp.value, 10) || 0;
									var nSp = nInp.parentNode ? nInp.parentNode.querySelector('span') : null;
									var cSp = f.inp.parentNode ? f.inp.parentNode.querySelector('span') : null;
									if (nSp && cSp) {
										cSp.textContent = nSp.textContent;
										var bm = (nSp.textContent || '').match(/\+\s*(\d+)/);
										f.bonus = bm ? parseInt(bm[1], 10) : 0;
									}
								}
							});
							updatePointSummary();
						});
				}

				var ajaxBtn = ptTd.querySelector('#kfc-pt-ajax');
				ajaxBtn.addEventListener('click', function () {
					var total = getTotalDistributable();
					var used = 0;
					var params = { lx: '1', prosubmit: '修改点数分配' };
					fields.forEach(function (f) {
						var v = Math.max(0, parseInt(f.inp.value, 10) || 0);
						used += v;
						params[f.def.name] = String(v);
					});
					if (used > total) {
						showToast('已分配点数 (' + used + ') 超过上限 (' + total + ')，请先调整！');
						return;
					}
					ajaxBtn.disabled = true;
					ajaxBtn.textContent = '保存中…';
					postIgForm('kf_fw_ig_enter.php', params)
						.then(function (raw) {
							var plain = parsePlainText(raw);
							return refreshIndexStatsFromServer().then(function () {
								var msgMatch = plain.match(/(修改成功|点数分配[^，。！\s]*|剩余修改次数[^，。！\s]*|配点[^，。！\s]*|次数不足|不足)/);
								showToast(msgMatch ? ('配点结果：' + msgMatch[0]) : '配点已无刷新提交并更新属性面板！');
							});
						})
						.catch(function (err) {
							showToast('无刷新提交失败：' + (err && err.message || '网络异常'));
						})
						.finally(function () {
							ajaxBtn.disabled = false;
							ajaxBtn.textContent = '无刷新保存配点';
						});
				});

				// 首页快捷换装（拉取背包未装备武器/护甲一键穿戴）
				var qswapBtn = ptTd.querySelector('#kfc-pt-qswap');
				qswapBtn.addEventListener('click', function () {
					if (qswapBox.style.display !== 'none') {
						qswapBox.style.display = 'none';
						return;
					}
					qswapBox.style.display = 'block';
					qswapBox.textContent = '正在读取背包装备列表…';
					fetch(location.origin + '/kf_fw_ig_mybp.php?t=' + Date.now(), { credentials: 'same-origin' })
						.then(function (r) { return r.text(); })
						.then(function (html) {
							var doc = new DOMParser().parseFromString(html, 'text/html');
							var bpSafeM = html.match(/safeid=([a-zA-Z0-9]+)/);
							var bpSafe = bpSafeM ? bpSafeM[1] : extractIgSafeId();
							var armTb = doc.querySelector('table.kf_fw_ig4');
							if (!armTb) { qswapBox.textContent = '未读取到背包装备数据。'; return; }
							var rows = [];
							armTb.querySelectorAll('tr').forEach(function (tr) {
								var wpTd = tr.querySelector('td[id^="wp_"]');
								if (!wpTd || tr.cells.length < 3) return;
								var armId = wpTd.id.replace('wp_', '');
								var meta = parseArmMetaFromHtml(tr.cells[2].innerHTML);
								rows.push({ id: armId, meta: meta });
							});
							if (!rows.length) { qswapBox.textContent = '背包中暂无可切换的未穿戴装备。'; return; }
							qswapBox.innerHTML = '<div style="margin-bottom:4px;font-weight:bold;">背包可穿戴装备（点击「穿戴」免刷新替换并同步上方属性）：</div>';
							rows.forEach(function (item) {
								var rowDiv = document.createElement('div');
								rowDiv.className = 'kfc-ig-qswap-row';
								var eqBtn = document.createElement('button');
								eqBtn.type = 'button';
								eqBtn.className = 'kfc-mini-btn kfc-primary';
								eqBtn.textContent = '穿戴';
								eqBtn.addEventListener('click', function () {
									eqBtn.disabled = true;
									eqBtn.textContent = '穿戴中…';
									postIgForm('kf_fw_ig_mybpdt.php', { do: '4', id: item.id, safeid: bpSafe })
										.then(function (res) {
											showToast('[' + (item.meta.fullName || item.id) + '] ' + parsePlainText(res));
											return refreshIndexStatsFromServer();
										})
										.then(function () { qswapBox.style.display = 'none'; })
										.catch(function () { eqBtn.disabled = false; eqBtn.textContent = '穿戴'; });
								});
								var infoDiv = document.createElement('div');
								infoDiv.style.flex = '1';
								var memo = prefs.armMemos[item.id] ? (' <span class="kfc-arm-memo">备注: ' + escapeHtml(prefs.armMemos[item.id]) + '</span>') : '';
								var sc = item.meta.totalSub ? (' <span class="kfc-arm-score' + (item.meta.validSub >= 6 ? ' is-good' : '') + '">有效 ' + item.meta.validSub + '/' + item.meta.totalSub + '</span>') : '';
								infoDiv.innerHTML = '<i class="kfc-arm-id">[ID:' + item.id + ']</i>' + item.meta.highlightedHtml + sc + memo;
								rowDiv.appendChild(eqBtn);
								rowDiv.appendChild(infoDiv);
								qswapBox.appendChild(rowDiv);
							});
						})
						.catch(function () { qswapBox.textContent = '读取背包失败，请稍后重试。'; });
				});
			}
		}

		// 2.3 战斗日志实时统计条
		var pkDiv = document.getElementById('pk_text_div');
		var pkUl = document.getElementById('pk_text');
		if (pkDiv && pkUl && !document.getElementById('kfc-ig-logbar')) {
			var logBar = document.createElement('div');
			logBar.id = 'kfc-ig-logbar';
			logBar.className = 'kfc-ig-logbar';
			logBar.innerHTML = '<span id="kfc-ig-logsum">本页战斗统计：尚无战斗记录</span>';
			pkDiv.parentNode.insertBefore(logBar, pkDiv);
			var logSumEl = logBar.querySelector('#kfc-ig-logsum');

			function calcBattleStats() {
				var wins = 0, losses = 0, boxes = 0, maxFloor = 0;
				pkUl.querySelectorAll('li').forEach(function (li) {
					var txt = li.textContent || '';
					if (li.classList.contains('pk_log_v') && txt.indexOf('点击这里开始') === -1) wins++;
					if (li.classList.contains('pk_log_f') && txt.indexOf('每天自动重置') === -1) losses++;
					var fm = txt.match(/第\s*(\d+)\s*层/);
					if (fm) {
						var fl = parseInt(fm[1], 10);
						if (fl > maxFloor) maxFloor = fl;
					}
					if (/获得.*盒子/.test(txt)) boxes++;
				});
				if (!wins && !losses && !maxFloor) {
					logSumEl.textContent = '本页战斗统计：尚无战斗记录';
				} else {
					logSumEl.textContent = '本页战斗统计：胜 ' + wins + ' 场 / 负 ' + losses + ' 场' +
						(maxFloor ? ('｜已推进至第 ' + maxFloor + ' 层') : '') +
						(boxes ? ('｜掉落盒子 ' + boxes + ' 次') : '');
				}
			}
			var logObs = new MutationObserver(calcBattleStats);
			logObs.observe(pkUl, { childList: true });
		}
	}

	/* -------------------- 3. 战力光环（kf_fw_ig_halo.php）：批量连续随机 + 排行用户链接 -------------------- */
	function initItemGameHalo(user) {
		var tables = document.querySelectorAll('table.kf_fw_ig1');
		if (!tables.length || tables[0].dataset.kfcIgHaloInit === '1') return;
		tables[0].dataset.kfcIgHaloInit = '1';

		var haloTable = tables[0];
		var rankTable = tables.length > 1 ? tables[1] : null;
		if (rankTable) linkifyIgRankTable(rankTable, user && user.name);

		var safeid = extractIgSafeId();
		var availMatch = (haloTable.textContent || '').match(/当前光环随机可用\[\s*(\d+)\s*\]次/);
		var availCount = availMatch ? parseInt(availMatch[1], 10) : 0;
		var bigValEl = null;
		haloTable.querySelectorAll('div').forEach(function (d) {
			if (/全属性\s*\+\s*[\d.]+%/.test(d.textContent || '')) bigValEl = d;
		});

		var bar = document.createElement('div');
		bar.className = 'kfc-ig-bar';
		bar.id = 'kfc-ig-halo-bar';
		bar.innerHTML =
			'<label>随机档位 <select id="kfc-halo-tier">' +
				'<option value="1">100 KFB/次 (1%-30%)</option>' +
				'<option value="2">1000 KFB/次 (1%-60%)</option>' +
				'<option value="11">0.2 贡献/次 (1%-100%)</option>' +
				'<option value="12">2 贡献/次 (1%-200%)</option>' +
			'</select></label>' +
			'<label>次数 <input type="number" id="kfc-halo-cnt" min="1" max="50" value="' + Math.max(1, availCount) + '"></label>' +
			'<label>间隔 <select id="kfc-halo-delay">' +
				'<option value="1000">1秒</option>' +
				'<option value="1500" selected>1.5秒（推荐）</option>' +
				'<option value="2000">2秒</option>' +
			'</select></label>' +
			'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-halo-go">批量连续随机</button>' +
			'<button type="button" class="kfc-mini-btn" id="kfc-halo-stop" disabled>停止</button>' +
			'<span class="kfc-mybp-status" id="kfc-halo-status">当前可用随机次数：' + availCount + ' 次</span>';
		var resWrap = document.createElement('div');
		resWrap.className = 'kfc-ig-reswrap';
		haloTable.parentNode.insertBefore(bar, haloTable.nextSibling);
		bar.parentNode.insertBefore(resWrap, bar.nextSibling);

		var tierSel = bar.querySelector('#kfc-halo-tier');
		var cntInp = bar.querySelector('#kfc-halo-cnt');
		var delaySel = bar.querySelector('#kfc-halo-delay');
		var goBtn = bar.querySelector('#kfc-halo-go');
		var stopBtn = bar.querySelector('#kfc-halo-stop');
		var statusEl = bar.querySelector('#kfc-halo-status');
		var running = false;
		var stopReq = false;

		var costLabels = { '1': '100 KFB', '2': '1000 KFB', '11': '0.2 贡献', '12': '2 贡献' };

		stopBtn.addEventListener('click', function () {
			if (!running) return;
			stopReq = true;
			stopBtn.disabled = true;
			statusEl.textContent = '正在停止，等待当前请求返回…';
		});

		goBtn.addEventListener('click', function () {
			if (running) return;
			if (!safeid) { showToast('未检测到 safeid，请刷新页面重试。'); return; }
			var tier = tierSel.value;
			var cnt = parseInt(cntInp.value, 10);
			if (isNaN(cnt) || cnt <= 0) { showToast('请输入有效随机次数（≥1）。'); return; }
			var isGx = tier === '11' || tier === '12';
			if (!confirm('确定以【' + costLabels[tier] + '/次】连续随机战力光环 ' + cnt + ' 次吗？' +
				(isGx ? '\n⚠️ 注意：当前选择消耗【贡献】！' : ''))) return;

			running = true;
			stopReq = false;
			goBtn.disabled = true;
			tierSel.disabled = true;
			cntInp.disabled = true;
			stopBtn.disabled = false;

			resWrap.innerHTML = '';
			var sumEl = document.createElement('div'); sumEl.className = 'kfc-mybp-sum';
			var logEl = document.createElement('div'); logEl.className = 'kfc-mybp-log';
			resWrap.appendChild(sumEl); resWrap.appendChild(logEl);

			var done = 0, improved = 0, bestVal = 0;
			var delayMs = Math.max(800, parseInt(delaySel.value, 10) || 1500);
			var stopReason = '';

			function upd(fin) {
				var txt = (fin ? '光环批量随机结束：' : '正在批量随机光环：') +
					'已完成 ' + done + ' / ' + cnt + ' 次，提升 ' + improved + ' 次' +
					(bestVal ? ('（本次最高 ' + bestVal + '%）') : '') +
					(stopReason ? ' — ' + stopReason : '');
				sumEl.textContent = txt;
				statusEl.textContent = txt;
			}
			function addLog(msg, err) {
				var d = document.createElement('div');
				d.className = 'kfc-mybp-log-line' + (err ? ' kfc-err' : '');
				d.textContent = msg;
				logEl.appendChild(d);
				logEl.scrollTop = logEl.scrollHeight;
			}
			function finish() {
				running = false;
				goBtn.disabled = false;
				tierSel.disabled = false;
				cntInp.disabled = false;
				stopBtn.disabled = true;
				upd(true);
			}

			function step(retry) {
				if (stopReq) { stopReason = '已手动停止'; finish(); return; }
				if (done >= cnt) { stopReason = '全部完成'; finish(); return; }
				upd(false);
				fetch(location.origin + '/kf_fw_ig_halo.php?do=buy&id=' + encodeURIComponent(tier) + '&safeid=' + encodeURIComponent(safeid) + '&t=' + Date.now(), { credentials: 'same-origin' })
					.then(function (r) { return r.text(); })
					.then(function (html) {
						var plain = parsePlainText(html);
						var vm = plain.match(/(新数值为|随机值为)\[\s*([\d.]+)%\s*\]/);
						if (vm) {
							done++;
							var val = parseFloat(vm[2]);
							if (val > bestVal) bestVal = val;
							var isNew = vm[1] === '新数值为';
							if (isNew) {
								improved++;
								if (bigValEl) bigValEl.textContent = '全属性 + ' + val + '%';
							}
							addLog('#' + done + ' ' + (isNew ? '【提升成功】新数值 ' : '未超过现有值，本次 ') + val + '%', false);
							upd(false);
							setTimeout(function () { step(false); }, delayMs);
							return;
						}
						if (/两次操作间隔过短/.test(plain) && !retry) {
							addLog('[提示] 间隔过短，等待 2.5 秒自动重试…', true);
							setTimeout(function () { step(true); }, 2500);
							return;
						}
						var errM = plain.match(/(你的(?:贡献点数|KFB)不足|你还需要等待\d+分钟|错误的安全码|次数已用完|可用次数不足|请先登录)/);
						stopReason = errM ? errM[1] : plain.slice(0, 60);
						addLog('[中止] ' + stopReason, true);
						finish();
					})
					.catch(function (err) {
						stopReason = '请求异常：' + (err && err.message || '网络错误');
						addLog('[错误] ' + stopReason, true);
						finish();
					});
			}
			step(false);
		});
	}

	/* -------------------- 4. 物品商店（kf_fw_ig_shop.php）：余额显示 + 批量购买 -------------------- */
	function initItemGameShop(user) {
		var shopTable = document.querySelector('table.kf_fw_ig1');
		if (!shopTable || shopTable.dataset.kfcIgShopInit === '1') return;
		shopTable.dataset.kfcIgShopInit = '1';

		var safeid = extractIgSafeId();
		// 异步展示当前 KFB / 贡献 / 普通盒子数量
		var titles = document.querySelectorAll('.kf_fw_ig_title1');
		var shopTitle = titles.length > 1 ? titles[1] : titles[0];
		if (shopTitle) {
			var infoSpan = document.createElement('span');
			infoSpan.className = 'kfc-ig-shop-info';
			infoSpan.textContent = '（正在读取余额…）';
			shopTitle.appendChild(infoSpan);

			var p1 = (user && user.uid)
				? fetch(location.origin + '/profile.php?action=show&uid=' + encodeURIComponent(user.uid) + '&t=' + Date.now(), { credentials: 'same-origin' }).then(function (r) { return r.text(); }).catch(function () { return ''; })
				: Promise.resolve('');
			var p2 = fetch(location.origin + '/kf_fw_ig_mybp.php?t=' + Date.now(), { credentials: 'same-origin' }).then(function (r) { return r.text(); }).catch(function () { return ''; });
			Promise.all([p1, p2]).then(function (res) {
				var parts = [];
				var km = res[0].match(/论坛货币[：:]\s*(-?\d+)\s*KFB/i);
				var gm = res[0].match(/贡献数值[：:]\s*([\d.]+)/);
				var bm = res[1].match(/普通<\/span>\s*盒子\s*\[\s*<span[^>]*>(\d+)<\/span>/);
				if (km) parts.push(parseInt(km[1], 10).toLocaleString() + ' KFB');
				if (gm) parts.push(gm[1] + ' 贡献');
				if (bm) parts.push(bm[1] + ' 个普通盒子');
				infoSpan.textContent = parts.length ? ('（当前持有：' + parts.join(' ｜ ') + '）') : '';
			});
		}

		// 控制栏与每行批量购买按钮
		var bar = document.createElement('div');
		bar.className = 'kfc-ig-bar';
		bar.id = 'kfc-ig-shop-bar';
		bar.innerHTML =
			'<label>批量购买数量 <input type="number" id="kfc-shop-qty" min="1" max="200" value="5"></label>' +
			'<label>间隔 <select id="kfc-shop-delay">' +
				'<option value="500" selected>0.5秒（推荐）</option>' +
				'<option value="300">0.3秒</option>' +
				'<option value="1000">1秒</option>' +
			'</select></label>' +
			'<button type="button" class="kfc-mini-btn" id="kfc-shop-stop" disabled>停止</button>' +
			'<span class="kfc-mybp-status" id="kfc-shop-status">就绪：点击上方商品旁「批量」可按设定数量连续购买</span>';
		var resWrap = document.createElement('div');
		resWrap.className = 'kfc-ig-reswrap';
		shopTable.parentNode.insertBefore(bar, shopTable.nextSibling);
		bar.parentNode.insertBefore(resWrap, bar.nextSibling);

		var qtyInp = bar.querySelector('#kfc-shop-qty');
		var delaySel = bar.querySelector('#kfc-shop-delay');
		var stopBtn = bar.querySelector('#kfc-shop-stop');
		var statusEl = bar.querySelector('#kfc-shop-status');
		var running = false;
		var stopReq = false;

		stopBtn.addEventListener('click', function () {
			if (!running) return;
			stopReq = true;
			stopBtn.disabled = true;
			statusEl.textContent = '正在停止购买…';
		});

		function runBuyBatch(wpid, itemName, priceTxt) {
			if (running) { showToast('正在批量购买中，请先等待或停止。'); return; }
			if (!safeid) { showToast('未检测到 safeid，请刷新页面重试。'); return; }
			var qty = parseInt(qtyInp.value, 10);
			if (isNaN(qty) || qty <= 0) { showToast('请输入有效购买数量（≥1）。'); return; }
			if (!confirm('确定连续购买【' + itemName + '】 × ' + qty + '（单价：' + priceTxt + '）吗？')) return;

			running = true;
			stopReq = false;
			stopBtn.disabled = false;
			qtyInp.disabled = true;
			resWrap.innerHTML = '';
			var sumEl = document.createElement('div'); sumEl.className = 'kfc-mybp-sum';
			var logEl = document.createElement('div'); logEl.className = 'kfc-mybp-log';
			resWrap.appendChild(sumEl); resWrap.appendChild(logEl);

			var done = 0;
			var delayMs = Math.max(200, parseInt(delaySel.value, 10) || 500);
			var stopReason = '';

			function upd(fin) {
				var txt = (fin ? '批量购买结束：' : '正在批量购买：') +
					'【' + itemName + '】成功 ' + done + ' / ' + qty + ' 次' + (stopReason ? ' — ' + stopReason : '');
				sumEl.textContent = txt;
				statusEl.textContent = txt;
			}
			function addLog(msg, err) {
				var d = document.createElement('div');
				d.className = 'kfc-mybp-log-line' + (err ? ' kfc-err' : '');
				d.textContent = msg;
				logEl.appendChild(d);
				logEl.scrollTop = logEl.scrollHeight;
			}
			function finish() {
				running = false;
				stopBtn.disabled = true;
				qtyInp.disabled = false;
				upd(true);
			}

			function step() {
				if (stopReq) { stopReason = '已手动停止'; finish(); return; }
				if (done >= qty) { stopReason = '全部完成'; finish(); return; }
				upd(false);
				postIgForm('kf_fw_ig_shop.php', { buy: wpid, safeid: safeid })
					.then(function (raw) {
						var plain = parsePlainText(raw);
						if (!plain || /不足|已用完|错误的安全码|请先登录|失败|错误/.test(plain)) {
							stopReason = plain || '返回为空';
							addLog('[中止] ' + stopReason, true);
							finish();
							return;
						}
						if (/操作过快/.test(plain)) {
							addLog('[提示] 操作过快，稍候重试…', true);
							setTimeout(step, Math.max(1000, delayMs * 2));
							return;
						}
						done++;
						addLog('#' + done + ' ' + plain, false);
						upd(false);
						setTimeout(step, delayMs);
					})
					.catch(function (err) {
						stopReason = '请求异常：' + (err && err.message || '网络错误');
						addLog('[错误] ' + stopReason, true);
						finish();
					});
			}
			step();
		}

		shopTable.querySelectorAll('a[onclick*="gmwp("]').forEach(function (lnk) {
			var m = (lnk.getAttribute('onclick') || '').match(/gmwp\(\s*['"]?(\d+)['"]?\s*\)/);
			if (!m) return;
			var tr = lnk.closest('tr');
			var itemName = tr && tr.cells[0] ? tr.cells[0].textContent.trim() : ('商品#' + m[1]);
			var priceTxt = tr && tr.cells[1] ? tr.cells[1].textContent.trim() : '';
			var sep = document.createElement('span'); sep.className = 'kfc-box-sep'; sep.textContent = '|';
			var bBtn = document.createElement('a');
			bBtn.href = 'javascript:;';
			bBtn.className = 'kfc-box-act';
			bBtn.textContent = '批量';
			bBtn.title = '按下方数量连续购买' + itemName;
			bBtn.addEventListener('click', function (e) {
				e.preventDefault();
				runBuyBatch(m[1], itemName, priceTxt);
			});
			lnk.parentNode.appendChild(sep);
			lnk.parentNode.appendChild(bBtn);
		});
	}

	/* -------------------- 5. 争夺排行（kf_fw_ig_pklist.php）：用户名链接 + 本人定位高亮 -------------------- */
	function initItemGamePkList(user) {
		var pkTable = document.querySelector('table.kf_fw_ig1');
		if (!pkTable) return;
		var myInfo = linkifyIgRankTable(pkTable, user && user.name);
		var titleCell = pkTable.querySelector('.kf_fw_ig_title1');
		if (titleCell && myInfo) {
			var jump = document.createElement('a');
			jump.href = 'javascript:;';
			jump.style.cssText = 'margin-left:10px;color:#FFE58F !important;font-weight:bold;text-decoration:underline;';
			jump.textContent = '我的排名：第 ' + myInfo.rank + ' 名（点击定位）';
			jump.addEventListener('click', function (e) {
				e.preventDefault();
				myInfo.row.scrollIntoView({ behavior: 'smooth', block: 'center' });
			});
			titleCell.appendChild(jump);
		}
	}

	/* =========================================================================
	 * 四点六、KFOnline 进阶实用功能（自助评分 / 发帖防丢 / 帖子统计与购买记录 / 银行批量转账等）
	 * ========================================================================= */
	var BUY_LOG_STORAGE_KEY = 'kf_classic_buy_log_v1';
	var SM_TRACK_STORAGE_KEY = 'kf_classic_sm_track_v1';
	var POST_BACKUP_STORAGE_KEY = 'kf_classic_post_backup_v1';

	function formatTimeShort(ts) {
		var d = new Date(ts || Date.now());
		function pad(n) { return n < 10 ? '0' + n : String(n); }
		return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
	}

	function loadBuyThreadLog() {
		try {
			var raw = hasGM ? GM_getValue(BUY_LOG_STORAGE_KEY, '') : '';
			if (!raw && typeof localStorage !== 'undefined') raw = localStorage.getItem(BUY_LOG_STORAGE_KEY) || '';
			var parsed = raw ? JSON.parse(raw) : [];
			return Array.isArray(parsed) ? parsed : [];
		} catch (e) {
			return [];
		}
	}

	function saveBuyThreadLog(list) {
		try {
			var trimmed = (list || []).slice(0, 2000);
			var s = JSON.stringify(trimmed);
			if (hasGM) GM_setValue(BUY_LOG_STORAGE_KEY, s);
			if (typeof localStorage !== 'undefined') localStorage.setItem(BUY_LOG_STORAGE_KEY, s);
		} catch (e) {}
	}

	function recordBuyThreadLog(buyUrl, infoText) {
		if (!KFOL_CFG.saveBuyThreadLog) return;
		var urlStr = String(buyUrl || '');
		var tidM = urlStr.match(/[?&]tid=(\d+)/i) || (location.search || '').match(/[?&]tid=(\d+)/i);
		var pidM = urlStr.match(/[?&]pid=(\w+)/i);
		var tid = tidM ? tidM[1] : '';
		var pid = pidM ? pidM[1] : 'tpc';
		var priceM = String(infoText || '').match(/(\d+)\s*KFB/i);
		var price = priceM ? (priceM[1] + ' KFB') : '已支付';
		var titleEl = document.querySelector('.k_rdhead_tit, .k_read_title, h1');
		var title = titleEl ? titleEl.textContent.replace(/\s+/g, ' ').trim() : document.title.replace(/\s*[-|].*$/, '').trim();
		if (!title) title = tid ? ('帖子 #' + tid) : '未知帖子';
		var sfM = (location.search || '').match(/[?&]sf=([a-z0-9]+)/i);
		var link = tid ? ('read.php?tid=' + tid + (pid && pid !== 'tpc' && /^\d+$/.test(pid) ? '&spid=' + pid : '') + (sfM ? '&sf=' + sfM[1] : '')) : location.pathname + location.search;

		var list = loadBuyThreadLog();
		var now = Date.now();
		if (list.length && list[0].tid === tid && list[0].pid === pid && (now - (list[0].ts || 0)) < 10000) return;
		list.unshift({
			tid: tid,
			pid: pid,
			title: title.slice(0, 120),
			price: price,
			link: link,
			ts: now
		});
		saveBuyThreadLog(list);
	}

	/* 1. 首页神秘等级升级与神秘系数排名变动提醒 */
	function initHomeSmAlert() {
		if (!document.body || document.body.dataset.kfcSmAlertInit === '1') return;
		var lvEl = document.querySelector('.ind_sm_badge, .k_m_sm_lv, .k_sm_lv');
		var rankEl = document.querySelector('.ind_sm_rank, .k_m_sm_rank, .k_sm_rank');
		if (!lvEl && !rankEl) return;
		document.body.dataset.kfcSmAlertInit = '1';

		var lvM = lvEl ? lvEl.textContent.replace(/,/g, '').match(/(\d+)/) : null;
		var curLv = lvM ? parseInt(lvM[1], 10) : 0;
		var rankTxt = rankEl ? rankEl.textContent.replace(/\s+/g, ' ').trim() : '';
		var curRank = null;
		if (rankTxt && !/10000\+|万名之外|不在10000/.test(rankTxt)) {
			var rkM = rankTxt.replace(/,/g, '').match(/(\d+)/);
			if (rkM) curRank = parseInt(rkM[1], 10);
		}
		if (!curLv && curRank === null) return;

		var prev = null;
		try {
			var raw = hasGM ? GM_getValue(SM_TRACK_STORAGE_KEY, '') : '';
			if (!raw && typeof localStorage !== 'undefined') raw = localStorage.getItem(SM_TRACK_STORAGE_KEY) || '';
			if (raw) prev = JSON.parse(raw);
		} catch (e) {}

		var notices = [];
		if (prev) {
			if (prev.lv && curLv && curLv > prev.lv) {
				notices.push('神秘等级提升：' + prev.lv + ' → ' + curLv + '（+' + (curLv - prev.lv) + '）');
			}
			if (curRank !== null) {
				if (prev.rank === null || typeof prev.rank !== 'number') {
					notices.push('神秘系数进入前 10000 名：当前第 ' + curRank + ' 名');
				} else if (curRank !== prev.rank) {
					var diff = prev.rank - curRank;
					notices.push('神秘系数排名：第 ' + prev.rank + ' → 第 ' + curRank + ' 名（' + (diff > 0 ? '上升 ' + diff : '下降 ' + Math.abs(diff)) + ' 名）');
				}
			}
		}

		var curData = JSON.stringify({ lv: curLv, rank: curRank, rankTxt: rankTxt, ts: Date.now() });
		try {
			if (hasGM) GM_setValue(SM_TRACK_STORAGE_KEY, curData);
			if (typeof localStorage !== 'undefined') localStorage.setItem(SM_TRACK_STORAGE_KEY, curData);
		} catch (e) {}

		if (notices.length) {
			showToast('【神秘状态变动】' + notices.join(' ｜ '), 6500);
		}
	}

	/* 2. 自助评分增强（错标体积高亮 / 提交警告 / 负倒计时自动刷新 / 用户名链接） */
	function checkRateSize(title, ratingSize) {
		var titleSize = 0;
		var rx = /(?:^|[^\dA-Za-z.])(\d+(?:\.\d+)?)\s?(M|G)B?(?=$|[^A-Za-z])/gi;
		var m;
		while ((m = rx.exec(String(title || ''))) !== null) {
			var val = parseFloat(m[1]);
			if (isNaN(val) || val <= 0) continue;
			if (m[2].toUpperCase() === 'G') val *= 1024;
			titleSize += val;
		}
		if (!titleSize || !ratingSize) return { type: -1, titleSize: titleSize, ratingSize: ratingSize };
		if (titleSize > ratingSize * 1.05 + 1 || titleSize < ratingSize * 0.95 - 1) {
			return { type: 1, titleSize: Math.round(titleSize * 10) / 10, ratingSize: ratingSize };
		}
		return { type: 0, titleSize: Math.round(titleSize * 10) / 10, ratingSize: ratingSize };
	}

	function initSelfRateEnhance() {
		if (!document.body || document.body.dataset.kfcRateInit === '1') return;
		document.body.dataset.kfcRateInit = '1';
		var search = location.search || '';

		// 2.1 待检查记录页（ping=2）或含“认定[N]MB”的评分表格：错标体积高亮 + 负倒计时自动刷新
		var tables = document.querySelectorAll('table.k_pf_tbl, table.adp1');
		var hasNegCountdown = false;
		var waitTable = null;
		tables.forEach(function (tbl) {
			tbl.querySelectorAll('tr').forEach(function (tr) {
				var firstTd = tr.cells && tr.cells[0];
				if (firstTd && /剩余-\d+分钟/.test(firstTd.textContent || '')) {
					hasNegCountdown = true;
					waitTable = tbl;
				}
				var tidLink = tr.querySelector('a[href^="read.php?tid="]');
				if (!tidLink) return;
				var ratingCell = null;
				var ratingSize = 0;
				for (var ci = 0; ci < tr.cells.length; ci++) {
					var rm = (tr.cells[ci].textContent || '').match(/认定\[(\d+)\]/i);
					if (rm) {
						ratingCell = tr.cells[ci];
						ratingSize = parseInt(rm[1], 10);
						break;
					}
				}
				if (!ratingCell || ratingCell.querySelector('.kfc-rate-badge')) return;
				var titleTxt = tidLink.textContent || '';
				var res = checkRateSize(titleTxt, ratingSize);
				if (res.type === -1) {
					ratingCell.classList.add('kfc-rate-warn');
					ratingCell.title = '标题文件大小无法解析';
					var bWarn = document.createElement('span');
					bWarn.className = 'kfc-rate-badge is-warn';
					bWarn.textContent = '无法解析';
					bWarn.title = '标题中未识别出明确的 MB/GB 大小';
					ratingCell.appendChild(bWarn);
				} else if (res.type === 1) {
					ratingCell.classList.add('kfc-rate-err');
					ratingCell.title = '标题文件大小（约 ' + res.titleSize.toLocaleString() + 'M）与认定大小（' + ratingSize.toLocaleString() + 'M）不一致（偏差超 5%）';
					var bErr = document.createElement('span');
					bErr.className = 'kfc-rate-badge';
					bErr.textContent = '错标(约' + Math.round(res.titleSize) + 'M)';
					bErr.title = ratingCell.title;
					ratingCell.appendChild(bErr);
				}
			});
		});

		// 负倒计时自动后台刷新（可手动停止）
		if (hasNegCountdown && waitTable && /[?&]ping=2\b/.test(search)) {
			var stopAuto = false;
			var timerId = null;
			var autoBar = document.createElement('div');
			autoBar.className = 'kfc-ig-bar';
			autoBar.innerHTML =
				'<span id="kfc-rate-autostatus">检测到负倒计时待检查记录，正在每 5 秒检测刷新…</span>' +
				'<button type="button" class="kfc-mini-btn" id="kfc-rate-autostop">停止自动刷新</button>';
			waitTable.parentNode.insertBefore(autoBar, waitTable);
			var stEl = autoBar.querySelector('#kfc-rate-autostatus');
			var stopEl = autoBar.querySelector('#kfc-rate-autostop');
			stopEl.addEventListener('click', function () {
				stopAuto = true;
				if (timerId) clearTimeout(timerId);
				stopEl.disabled = true;
				stEl.textContent = '已手动停止负倒计时自动刷新。';
			});
			var pollCount = 0;
			function pollRate() {
				if (stopAuto) return;
				pollCount++;
				fetch(location.origin + '/kf_fw_1wkfb.php?ping=2&t=' + Date.now(), { credentials: 'same-origin' })
					.then(function (r) { return r.text(); })
					.then(function (html) {
						if (stopAuto) return;
						if (/剩余-\d+分钟/.test(html)) {
							stEl.textContent = '检测到负倒计时待检查记录，已轮询 ' + pollCount + ' 次，5 秒后继续…';
							timerId = setTimeout(pollRate, 5000);
						} else {
							stEl.textContent = '负倒计时已结算，正在刷新页面…';
							location.reload();
						}
					})
					.catch(function () {
						if (!stopAuto) timerId = setTimeout(pollRate, 5000);
					});
			}
			timerId = setTimeout(pollRate, 5000);
		}

		// 2.2 评分提交表单页（do=1 / do=2）：仅在包含 psize 输入项的评分表单中生效
		var rateForm = document.querySelector('form[name="mail1"]');
		if (rateForm && rateForm.querySelector('[name="psize"]')) {
			var targetLink = rateForm.querySelector('a[href^="read.php?tid="]') ||
				document.querySelector('.k_pf_tbl a[href^="read.php?tid="], .adp1 a[href^="read.php?tid="]');
			if (targetLink) {
				var targetTitle = targetLink.textContent || '';
				if (checkRateSize(targetTitle, 1).type === -1 && !targetLink.parentNode.querySelector('.kfc-rate-badge')) {
					var hint = document.createElement('span');
					hint.className = 'kfc-rate-badge is-warn';
					hint.textContent = '标题文件大小无法解析';
					targetLink.parentNode.appendChild(hint);
				}
				rateForm.addEventListener('submit', function (e) {
					var sizeInp = rateForm.querySelector('[name="psize"]');
					var unitInp = rateForm.querySelector('[name="psizegb"]');
					if (!sizeInp) return;
					var ratingSize = parseFloat(sizeInp.value);
					if (isNaN(ratingSize) || ratingSize <= 0) return;
					if (unitInp && parseInt(unitInp.value, 10) === 2) ratingSize *= 1024;
					var res = checkRateSize(targetTitle, ratingSize);
					if (res.type === 1) {
						if (!confirm('标题文件大小（约 ' + res.titleSize.toLocaleString() + 'M）与当前填写的认定大小（' + ratingSize.toLocaleString() + 'M）偏差超过 5%，确定继续提交吗？')) {
							e.preventDefault();
						}
					}
				});
			}
		}

		// 2.3 评分排行 / 统计 / 纠错详情页补充用户名与帖子直达链接
		var lastTbl = tables.length ? tables[tables.length - 1] : null;
		if (lastTbl) {
			if (/[?&]ping=5\b/.test(search)) {
				lastTbl.querySelectorAll('tr').forEach(function (tr, idx) {
					if (idx === 0 || !tr.cells || !tr.cells.length) return;
					var td = tr.cells[tr.cells.length - 1];
					if (td.querySelector('a')) return;
					var uid = parseInt((td.textContent || '').trim(), 10);
					if (uid > 0) {
						td.innerHTML = '<a href="profile.php?action=show&uid=' + uid + '" target="_blank">' + uid + '</a>';
					}
				});
			} else if (/[?&]ping=6\b/.test(search)) {
				lastTbl.querySelectorAll('tr').forEach(function (tr, idx) {
					if (idx === 0 || !tr.cells || tr.cells.length < 3) return;
					var nameTd = tr.cells[2];
					if (nameTd && !nameTd.querySelector('a')) {
						var uname = (nameTd.textContent || '').trim();
						if (uname && uname !== '0') {
							nameTd.innerHTML = '<a href="profile.php?action=show&username=' + encodeURIComponent(uname) + '" target="_blank">' + escapeHtml(uname) + '</a>';
						}
					}
					var fidTd = tr.cells[tr.cells.length - 1];
					if (fidTd && !fidTd.querySelector('a')) {
						var fm = (fidTd.textContent || '').match(/\[(\d+)\]板块/);
						if (fm) {
							fidTd.innerHTML = '<a href="thread.php?fid=' + fm[1] + '" target="_blank">' + escapeHtml(fidTd.textContent.trim()) + '</a>';
						}
					}
				});
			}
		}
	}

	/* 3. 发帖防丢备份 + 引用异常 BBCode 清理 + 关键词实时校验 */
	function removeUnpairedBBCodeInText(str) {
		var tagSet = {
			b: 1, i: 1, u: 1, s: 1, strike: 1, color: 1, size: 1, font: 1,
			backcolor: 1, align: 1, url: 1, img: 1, hide: 1, sell: 1,
			code: 1, list: 1, fly: 1, sub: 1, sup: 1
		};
		var tokenRe = /\[(\/?)([a-zA-Z]+)(?:=[^\]]*)?\]/g;
		var tokens = [];
		var m;
		while ((m = tokenRe.exec(str)) !== null) {
			var name = m[2].toLowerCase();
			if (!tagSet[name]) continue;
			tokens.push({
				start: m.index,
				end: m.index + m[0].length,
				isClose: m[1] === '/',
				name: name,
				paired: false
			});
		}
		var stack = [];
		for (var i = 0; i < tokens.length; i++) {
			var tk = tokens[i];
			if (!tk.isClose) {
				stack.push(tk);
			} else {
				for (var j = stack.length - 1; j >= 0; j--) {
					if (stack[j].name === tk.name) {
						stack[j].paired = true;
						tk.paired = true;
						stack.splice(j, 1);
						break;
					}
				}
			}
		}
		var out = '';
		var lastIdx = 0;
		for (var k = 0; k < tokens.length; k++) {
			if (!tokens[k].paired) {
				out += str.slice(lastIdx, tokens[k].start);
				lastIdx = tokens[k].end;
			}
		}
		out += str.slice(lastIdx);
		return out;
	}

	function cleanQuoteUnpairedBBCode(text) {
		return String(text || '').replace(/\[quote\]([\s\S]*?)\[\/quote\]/gi, function (full, inner) {
			return '[quote]' + removeUnpairedBBCodeInText(inner) + '[/quote]';
		});
	}

	function utf8ByteLength(str) {
		try {
			if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str).length;
		} catch (e) {}
		return unescape(encodeURIComponent(str)).length;
	}

	function initPostGuardAndTools(path) {
		var ta = document.querySelector('#textarea[name="atc_content"], textarea[name="atc_content"]');
		if (!ta) return;
		var form = ta.closest('form');
		if (!form || form.dataset.kfcPostGuard === '1') return;
		form.dataset.kfcPostGuard = '1';

		var titleInp = form.querySelector('input[name="atc_title"]');
		var kwInp = form.querySelector('input[name="diy_guanjianci"]');

		// 3.1 引用进入发帖页时自动清理 [quote] 内不配对的 BBCode
		if (path === '/post.php' && /\[quote\]/i.test(ta.value || '')) {
			var cleanedInit = cleanQuoteUnpairedBBCode(ta.value);
			if (cleanedInit !== ta.value) {
				ta.value = cleanedInit;
				showToast('已自动清理引用内容中不配对的异常 BBCode 标签');
			}
		}

		// 3.2 提交时自动备份发帖/回帖内容
		form.addEventListener('submit', function () {
			var content = ta.value || '';
			if (!content.trim()) return;
			try {
				var payload = JSON.stringify({
					title: titleInp ? titleInp.value : '',
					content: content,
					kw: kwInp ? kwInp.value : '',
					path: path,
					ts: Date.now()
				});
				if (typeof localStorage !== 'undefined') localStorage.setItem(POST_BACKUP_STORAGE_KEY, payload);
			} catch (e) {}
		});

		// 3.3 发帖框上方快捷工具条（恢复备份 / 清理引用 BBCode / 统一站内域名）
		var savedBackup = null;
		try {
			var rawBk = typeof localStorage !== 'undefined' ? localStorage.getItem(POST_BACKUP_STORAGE_KEY) : '';
			if (rawBk) savedBackup = JSON.parse(rawBk);
		} catch (e) {}

		var helperBar = document.createElement('div');
		helperBar.className = 'kfc-post-helper';
		helperBar.id = 'kfc-post-helper';
		var bkHtml = '';
		if (savedBackup && savedBackup.content) {
			bkHtml =
				'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-bk-restore" title="上次提交时间：' + escapeHtml(formatTimeShort(savedBackup.ts)) + '">恢复上次提交内容</button>' +
				'<button type="button" class="kfc-mini-btn" id="kfc-bk-clear">清除备份</button>';
		}
		helperBar.innerHTML =
			bkHtml +
			'<button type="button" class="kfc-mini-btn" id="kfc-post-clean-bb" title="移除 [quote] 块内不配对的 BBCode，防止排版错乱">清理引用异常BBCode</button>' +
			'<button type="button" class="kfc-mini-btn" id="kfc-post-fix-domain" title="将正文中的历史绯月镜像域名统一为当前站点域名">统一站内域名</button>';

		var mountAnchor = ta.parentNode;
		if (mountAnchor) mountAnchor.insertBefore(helperBar, ta);

		function applyTaValueWithSync(nextVal) {
			var sppChk = document.querySelector('.realeditclick');
			var sppEd = document.querySelector('.StickerPPHtmlEditer');
			var sppPanel = sppEd ? (sppEd.closest('.StickerPPHtmlEditerP') || sppEd) : null;
			var wasVisual = !!(sppChk && sppChk.checked && sppPanel && getComputedStyle(sppPanel).display !== 'none');
			if (wasVisual) sppChk.click();
			ta.value = nextVal;
			ta.dispatchEvent(new Event('input', { bubbles: true }));
			ta.dispatchEvent(new Event('change', { bubbles: true }));
			if (wasVisual && !/\[(?:attachment|upload)=\d+\]/i.test(nextVal)) {
				sppChk.click();
			}
		}

		var restoreBtn = helperBar.querySelector('#kfc-bk-restore');
		var clearBkBtn = helperBar.querySelector('#kfc-bk-clear');
		if (restoreBtn && savedBackup) {
			restoreBtn.addEventListener('click', function () {
				if (ta.value.trim() && !confirm('当前输入框已有内容，确定用上次提交的备份覆盖吗？')) return;
				applyTaValueWithSync(savedBackup.content || '');
				if (titleInp && savedBackup.title && !titleInp.value.trim()) titleInp.value = savedBackup.title;
				if (kwInp && savedBackup.kw && !kwInp.value.trim()) {
					kwInp.value = savedBackup.kw;
					kwInp.dispatchEvent(new Event('input', { bubbles: true }));
				}
				ta.focus();
				showToast('已恢复上次提交的内容（' + formatTimeShort(savedBackup.ts) + '）');
			});
		}
		if (clearBkBtn) {
			clearBkBtn.addEventListener('click', function () {
				try { if (typeof localStorage !== 'undefined') localStorage.removeItem(POST_BACKUP_STORAGE_KEY); } catch (e) {}
				if (restoreBtn) restoreBtn.remove();
				clearBkBtn.remove();
				showToast('已清除本地发帖备份');
			});
		}
		helperBar.querySelector('#kfc-post-clean-bb').addEventListener('click', function () {
			var sppEd = document.querySelector('.StickerPPHtmlEditer');
			var sppChk = document.querySelector('.realeditclick');
			var sppPanel = sppEd ? (sppEd.closest('.StickerPPHtmlEditerP') || sppEd) : null;
			if (sppChk && sppChk.checked && sppPanel && getComputedStyle(sppPanel).display !== 'none') {
				sppEd.dispatchEvent(new Event('blur', { bubbles: true }));
			}
			var before = ta.value || '';
			var after = cleanQuoteUnpairedBBCode(before);
			if (after === before) {
				showToast('未检测到引用块内的不配对 BBCode。');
			} else {
				applyTaValueWithSync(after);
				showToast('已清理引用块内的异常 BBCode！');
			}
		});
		helperBar.querySelector('#kfc-post-fix-domain').addEventListener('click', function () {
			var sppEd = document.querySelector('.StickerPPHtmlEditer');
			var sppChk = document.querySelector('.realeditclick');
			var sppPanel = sppEd ? (sppEd.closest('.StickerPPHtmlEditerP') || sppEd) : null;
			if (sppChk && sppChk.checked && sppPanel && getComputedStyle(sppPanel).display !== 'none') {
				sppEd.dispatchEvent(new Event('blur', { bubbles: true }));
			}
			var domainRe = /https?:\/\/(?:bbs\.|www\.)?(?:2dkf|9moe|kfgal|ddgal|9gal|99gal|2dgal|kfacg|ikfol|fygal|bakabbs|365gal|365galgame|kforz|kfmax|9shenmi|kfpromax|9dkf)\.com/gi;
			var before = ta.value || '';
			var after = before.replace(domainRe, location.origin);
			if (after === before) {
				showToast('正文中未发现需要替换的旧绯月站内域名。');
			} else {
				applyTaValueWithSync(after);
				showToast('已将正文中的站内链接统一为 ' + location.origin);
			}
		});

		// 3.4 关键词输入框实时校验（中文逗号 / 超 5 个 / 单项超 16 字节）
		if (kwInp) {
			var warnBox = document.createElement('div');
			warnBox.className = 'kfc-kw-warn';
			warnBox.id = 'kfc-kw-warn';
			warnBox.style.display = 'none';
			if (kwInp.parentNode) kwInp.parentNode.appendChild(warnBox);

			function validateKeywords() {
				var raw = (kwInp.value || '').trim();
				if (!raw) {
					warnBox.style.display = 'none';
					warnBox.innerHTML = '';
					return;
				}
				var errs = [];
				var hasCnComma = /[，、]/.test(raw);
				if (hasCnComma) {
					errs.push('检测到中文逗号「，」，站内关键词须用英文逗号「,」分隔');
				}
				var partsAll = raw.split(/[,，、]/).map(function (s) { return s.trim(); }).filter(Boolean);
				if (partsAll.length > 5) {
					errs.push('关键词已超过 5 个（当前 ' + partsAll.length + ' 个），多余部分将被忽略');
				}
				var tooLong = [];
				partsAll.forEach(function (p) {
					var blen = utf8ByteLength(p);
					if (blen > 16) tooLong.push('「' + p + '」(' + blen + '字节)');
				});
				if (tooLong.length) {
					errs.push('单个关键词超过 16 字节上限：' + tooLong.join('、'));
				}
				if (!errs.length) {
					warnBox.style.display = 'none';
					warnBox.innerHTML = '';
					return;
				}
				warnBox.style.display = 'block';
				warnBox.innerHTML = '⚠ ' + escapeHtml(errs.join('；')) +
					(hasCnComma ? ' <button type="button" class="kfc-mini-btn" id="kfc-kw-fix-comma" style="margin-left:6px;">一键转为英文逗号</button>' : '');
				var fixBtn = warnBox.querySelector('#kfc-kw-fix-comma');
				if (fixBtn) {
					fixBtn.addEventListener('click', function () {
						kwInp.value = kwInp.value.replace(/[，、]+/g, ',');
						validateKeywords();
						kwInp.focus();
					});
				}
			}
			kwInp.addEventListener('input', validateKeywords);
			kwInp.addEventListener('change', validateKeywords);
			validateKeywords();
		}
	}

	/* 4. 帖子页进阶工具（楼层发帖统计 / 批量买帖 / 购买帖子历史记录） */
	function parseFloorsFromDoc(doc) {
		var list = [];
		var desktopFloors = doc.querySelectorAll('.k_rdfloor, .k_flr');
		if (desktopFloors.length) {
			desktopFloors.forEach(function (fl) {
				var uEl = fl.querySelector('.k_uidlink, .k_flr_name, .readidmsbottom a[href*="profile.php"]');
				var flNoEl = fl.querySelector('.k_flr_no');
				var fEl = fl.querySelector('.k_floorhead > span:first-child, .readlou');
				var uname = uEl ? uEl.textContent.trim() : '';
				var flTxt = flNoEl
					? ((flNoEl.getAttribute('data-no') === '0') ? '楼主' : (flNoEl.getAttribute('data-no') ? flNoEl.getAttribute('data-no') + '楼' : flNoEl.textContent.trim()))
					: (fEl ? fEl.textContent.trim().split(/\s+/)[0] : '');
				if (uname) list.push({ user: uname, floor: flTxt || '?' });
			});
			return list;
		}
		var mobileFloors = doc.querySelectorAll('.k_read_floor');
		mobileFloors.forEach(function (fl) {
			var uEl = fl.querySelector('.k_read_user a, .k_uidlink, a[href*="profile.php"]');
			var fEl = fl.querySelector('.k_read_floorno, .k_floorhead > span:first-child');
			var uname = uEl ? uEl.textContent.trim() : '';
			var flTxt = fEl ? fEl.textContent.trim().split(/\s+/)[0] : '';
			if (uname) list.push({ user: uname, floor: flTxt || '?' });
		});
		return list;
	}

	function detectReadMaxPage() {
		var maxP = 1;
		var curM = (location.search || '').match(/[?&]page=(\d+)/i);
		if (curM) maxP = Math.max(maxP, parseInt(curM[1], 10) || 1);
		document.querySelectorAll('.pages a[href*="page="], .k_pages a[href*="page="], .k_m_pages a[href*="page="]').forEach(function (a) {
			var m = (a.getAttribute('href') || '').match(/[?&]page=(\d+)/i);
			if (m) maxP = Math.max(maxP, parseInt(m[1], 10) || 1);
		});
		return maxP;
	}

	function openFloorStatModal() {
		var urlParams = new URLSearchParams(location.search || '');
		var tid = urlParams.get('tid') || '';
		var sf = urlParams.get('sf') || '';
		if (!tid) { showToast('未识别到当前帖子 TID'); return; }
		var maxPage = detectReadMaxPage();
		var body =
			'<div class="kfc-ig-bar" style="margin-top:0;">' +
				'<label>起始页 <input type="number" id="kfc-st-start" min="1" max="' + maxPage + '" value="1"></label>' +
				'<label>结束页 <input type="number" id="kfc-st-end" min="1" max="' + maxPage + '" value="' + Math.min(maxPage, 30) + '"></label>' +
				'<label>间隔 <select id="kfc-st-delay"><option value="300" selected>0.3秒</option><option value="600">0.6秒</option><option value="1000">1秒</option></select></label>' +
				'<span style="font-size:12px;opacity:.8;">（本帖共检测 ' + maxPage + ' 页）</span>' +
			'</div>' +
			'<div id="kfc-st-status" style="margin:6px 0;font-size:12px;">就绪：点击「开始统计」拉取所选页码范围并统计各用户发帖数与楼层。</div>' +
			'<div id="kfc-st-res" style="max-height:46vh;overflow:auto;"></div>';
		var footer =
			'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-st-go">开始统计</button>' +
			'<button type="button" class="kfc-mini-btn" id="kfc-st-stop" disabled>停止</button>' +
			'<button type="button" class="kfc-mini-btn" id="kfc-st-copy" disabled>复制榜单</button>' +
			'<button type="button" class="kfc-mini-btn" id="kfc-st-close">关闭</button>';
		var modal = createIgModal('楼层发帖统计', body, footer);
		var startInp = modal.mask.querySelector('#kfc-st-start');
		var endInp = modal.mask.querySelector('#kfc-st-end');
		var delaySel = modal.mask.querySelector('#kfc-st-delay');
		var statusEl = modal.mask.querySelector('#kfc-st-status');
		var resEl = modal.mask.querySelector('#kfc-st-res');
		var goBtn = modal.mask.querySelector('#kfc-st-go');
		var stopBtn = modal.mask.querySelector('#kfc-st-stop');
		var copyBtn = modal.mask.querySelector('#kfc-st-copy');
		modal.mask.querySelector('#kfc-st-close').addEventListener('click', function () { stopReq = true; modal.close(); });

		var running = false;
		var stopReq = false;
		var lastCopyText = '';

		stopBtn.addEventListener('click', function () { stopReq = true; stopBtn.disabled = true; });
		copyBtn.addEventListener('click', function () {
			if (lastCopyText) copyTextSafe(lastCopyText, '已复制楼层统计榜单到剪贴板');
		});

		goBtn.addEventListener('click', function () {
			if (running) return;
			var pStart = Math.max(1, parseInt(startInp.value, 10) || 1);
			var pEnd = Math.max(pStart, parseInt(endInp.value, 10) || pStart);
			var delayMs = Math.max(150, parseInt(delaySel.value, 10) || 300);
			var curPage = parseInt(urlParams.get('page') || '1', 10) || 1;
			running = true;
			stopReq = false;
			goBtn.disabled = true;
			stopBtn.disabled = false;
			copyBtn.disabled = true;
			resEl.innerHTML = '';

			var counts = {};
			var totalFloors = 0;
			var cur = pStart;

			function addFloors(arr) {
				arr.forEach(function (it) {
					totalFloors++;
					if (!counts[it.user]) counts[it.user] = { user: it.user, count: 0, floors: [] };
					counts[it.user].count++;
					counts[it.user].floors.push(it.floor);
				});
			}

			function renderTable(done) {
				var rows = Object.keys(counts).map(function (k) { return counts[k]; });
				rows.sort(function (a, b) { return b.count - a.count || a.user.localeCompare(b.user); });
				var html = '<table class="kfc-stat-tbl"><thead><tr><th width="46">名次</th><th width="140">用户名</th><th width="64">楼层数</th><th>所在楼层</th></tr></thead><tbody>';
				var copyLines = [];
				rows.forEach(function (r, idx) {
					var flList = r.floors.slice(0, 25).join('、') + (r.floors.length > 25 ? ' 等' + r.floors.length + '楼' : '');
					html += '<tr><td>' + (idx + 1) + '</td><td><a href="profile.php?action=show&username=' + encodeURIComponent(r.user) + '" target="_blank">' + escapeHtml(r.user) + '</a></td><td><b>' + r.count + '</b></td><td>' + escapeHtml(flList) + '</td></tr>';
					copyLines.push((idx + 1) + '. ' + r.user + '：' + r.count + '楼（' + r.floors.slice(0, 15).join('、') + (r.floors.length > 15 ? '…' : '') + '）');
				});
				html += '</tbody></table>';
				resEl.innerHTML = rows.length ? html : '<div style="padding:10px;opacity:.75;">未统计到有效楼层数据。</div>';
				lastCopyText = copyLines.join('\n');
				if (done) {
					running = false;
					goBtn.disabled = false;
					stopBtn.disabled = true;
					copyBtn.disabled = !rows.length;
					statusEl.textContent = (stopReq ? '已手动停止：' : '统计完成：') + '共扫描 ' + (cur - pStart) + ' 页，累计 ' + totalFloors + ' 楼、' + rows.length + ' 位参与用户。';
				}
			}

			function step() {
				if (stopReq || cur > pEnd) { renderTable(true); return; }
				statusEl.textContent = '正在扫描第 ' + cur + ' / ' + pEnd + ' 页（已统计 ' + totalFloors + ' 楼）…';
				if (cur === curPage) {
					addFloors(parseFloorsFromDoc(document));
					cur++;
					renderTable(false);
					setTimeout(step, 50);
					return;
				}
				var pageUrl = location.origin + '/read.php?tid=' + encodeURIComponent(tid) + (sf ? '&sf=' + encodeURIComponent(sf) : '') + '&page=' + cur;
				fetch(pageUrl, { credentials: 'same-origin' })
					.then(function (r) { return r.text(); })
					.then(function (html) {
						var doc = new DOMParser().parseFromString(html, 'text/html');
						addFloors(parseFloorsFromDoc(doc));
						cur++;
						renderTable(false);
						setTimeout(step, delayMs);
					})
					.catch(function () {
						cur++;
						setTimeout(step, delayMs);
					});
			}
			step();
		});
	}

	function openBuyLogModal() {
		var allLogs = loadBuyThreadLog();
		var body =
			'<div class="kfc-ig-bar" style="margin-top:0;">' +
				'<input type="text" id="kfc-bl-filter" placeholder="按标题 / TID 搜索…" style="flex:1;min-width:160px;">' +
				'<span id="kfc-bl-cnt" style="font-size:12px;">共 ' + allLogs.length + ' 条记录</span>' +
			'</div>' +
			'<div id="kfc-bl-list" style="max-height:50vh;overflow:auto;"></div>';
		var footer =
			'<button type="button" class="kfc-mini-btn kfc-ig-danger" id="kfc-bl-clear">清空记录</button>' +
			'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-bl-close">关闭</button>';
		var modal = createIgModal('购买帖子历史记录', body, footer);
		var filterInp = modal.mask.querySelector('#kfc-bl-filter');
		var cntEl = modal.mask.querySelector('#kfc-bl-cnt');
		var listEl = modal.mask.querySelector('#kfc-bl-list');
		modal.mask.querySelector('#kfc-bl-close').addEventListener('click', modal.close);
		modal.mask.querySelector('#kfc-bl-clear').addEventListener('click', function () {
			if (!allLogs.length) return;
			if (!confirm('确定清空全部 ' + allLogs.length + ' 条购买帖子记录吗？')) return;
			allLogs = [];
			saveBuyThreadLog([]);
			render();
			showToast('已清空购买帖子记录');
		});

		function render() {
			var q = (filterInp.value || '').trim().toLowerCase();
			var rows = q ? allLogs.filter(function (x) {
				return (x.title || '').toLowerCase().indexOf(q) !== -1 || String(x.tid || '').indexOf(q) !== -1;
			}) : allLogs;
			cntEl.textContent = '显示 ' + rows.length + ' / ' + allLogs.length + ' 条';
			if (!rows.length) {
				listEl.innerHTML = '<div style="padding:14px;text-align:center;opacity:.75;">暂无匹配的购买帖子记录（使用助手“购买帖子不跳转”或“批量买帖”后将自动记录）</div>';
				return;
			}
			var html = '<table class="kfc-stat-tbl"><thead><tr><th width="128">购买时间</th><th>帖子标题</th><th width="76">费用</th></tr></thead><tbody>';
			rows.slice(0, 300).forEach(function (it) {
				html += '<tr><td>' + escapeHtml(formatTimeShort(it.ts)) + '</td><td><a href="' + escapeHtml(it.link || ('read.php?tid=' + it.tid)) + '" target="_blank">' + escapeHtml(it.title || ('帖子 #' + it.tid)) + '</a></td><td>' + escapeHtml(it.price || '已支付') + '</td></tr>';
			});
			html += '</tbody></table>';
			listEl.innerHTML = html;
		}
		filterInp.addEventListener('input', render);
		render();
	}

	function runBatchBuyCurrentPage() {
		var btns = [];
		document.querySelectorAll('input[type="button"][value*="愿意购买"]').forEach(function (btn) {
			if (btn.disabled) return;
			var url = btn.dataset.kfcBuyUrl || '';
			if (!url) {
				var oc = btn.getAttribute('onclick') || '';
				var m = oc.match(/location(?:\.href)?\s*=\s*['"]([^'"]+)['"]/i);
				if (m) url = m[1];
			}
			if (!url) return;
			var info = btn.dataset.kfcBuyInfo || (btn.closest('fieldset') ? btn.closest('fieldset').textContent : btn.value || '').trim();
			btns.push({ btn: btn, url: url, info: info });
		});
		if (!btns.length) {
			showToast('当前页未检测到待购买的隐藏楼层。');
			return;
		}
		if (!confirm('当前页检测到 ' + btns.length + ' 处未购买隐藏内容，确定依次批量购买吗？')) return;
		var i = 0;
		var ok = 0;
		function step() {
			if (i >= btns.length) {
				showToast('批量买帖完成（成功发起 ' + ok + ' / ' + btns.length + ' 处），正在刷新页面内容…', 3500);
				setTimeout(function () { location.reload(); }, 900);
				return;
			}
			var item = btns[i++];
			item.btn.disabled = true;
			item.btn.value = '批量购买中(' + i + '/' + btns.length + ')…';
			fetch(item.url, { credentials: 'include' })
				.then(function () {
					ok++;
					recordBuyThreadLog(item.url, item.info);
					setTimeout(step, 350);
				})
				.catch(function () {
					item.btn.disabled = false;
					setTimeout(step, 350);
				});
		}
		step();
	}

	function initReadAdvancedTools() {
		if (document.getElementById('kfc-read-tools')) return;
		var host = isMobilePage
			? (document.getElementById('kfc-m-goto') || document.querySelector('.k_read_head, .k_read_title'))
			: (document.getElementById('kfc-kfol-goto') || document.querySelector('.k_rdhead_btns, .k_head_acts'));
		if (!host || !host.parentNode) return;

		var wrap = document.createElement('div');
		wrap.className = 'kfc-read-tools';
		wrap.id = 'kfc-read-tools';
		wrap.innerHTML =
			'<button type="button" class="kfc-mini-btn" id="kfc-rt-stat" title="跨页统计本帖各用户的回复数与所在楼层">楼层统计</button>' +
			'<button type="button" class="kfc-mini-btn" id="kfc-rt-buyall" title="依次购买当前页所有未购买的隐藏楼层">批量买帖</button>' +
			'<button type="button" class="kfc-mini-btn" id="kfc-rt-buylog" title="查看本地保存的购买帖子历史记录">购买记录</button>';

		if (host.id === 'kfc-kfol-goto' || host.id === 'kfc-m-goto') {
			host.parentNode.insertBefore(wrap, host.nextSibling);
		} else {
			host.appendChild(wrap);
		}

		wrap.querySelector('#kfc-rt-stat').addEventListener('click', openFloorStatModal);
		wrap.querySelector('#kfc-rt-buyall').addEventListener('click', runBatchBuyCurrentPage);
		wrap.querySelector('#kfc-rt-buylog').addEventListener('click', openBuyLogModal);
	}

	/* 5. 短消息批量筛选（全选未读 / 全选系统 / 反选）与银行直达 */
	function initMessageEnhance() {
		if (!document.body || document.body.dataset.kfcMsgInit === '1') return;
		document.body.dataset.kfcMsgInit = '1';

		// 5.1 列表页快捷勾选按钮
		var chkAllBtn = document.querySelector('input[name="chkall"]');
		if (chkAllBtn && chkAllBtn.parentNode && !document.getElementById('kfc-msg-unread')) {
			var form = chkAllBtn.closest('form') || document;
			function getMsgCheckboxes() {
				return Array.prototype.slice.call(form.querySelectorAll('input[type="checkbox"]')).filter(function (c) {
					return c.name !== 'ifsave';
				});
			}
			function makeBtn(id, text, handler) {
				var b = document.createElement('input');
				b.type = 'button';
				b.id = id;
				b.value = text;
				b.className = chkAllBtn.className || 'kfc-mini-btn';
				b.style.marginLeft = '4px';
				b.addEventListener('click', handler);
				return b;
			}
			var btnUnread = makeBtn('kfc-msg-unread', '选未读', function () {
				var cnt = 0;
				getMsgCheckboxes().forEach(function (chk) {
					var row = chk.closest('tr, .k_m_msg_item, .k_msg_item');
					if (!row) return;
					var cells = row.querySelectorAll('td');
					var readTxt = cells.length >= 6 ? (cells[5].textContent || '').trim() : (row.textContent || '');
					var isUnread = readTxt === '否' || /未读/.test(readTxt) || row.classList.contains('unread') || !!row.querySelector('.k_msg_unread');
					chk.checked = isUnread;
					if (isUnread) cnt++;
				});
				showToast('已选中 ' + cnt + ' 条未读短消息');
			});
			var btnSys = makeBtn('kfc-msg-sys', '选系统', function () {
				var cnt = 0;
				getMsgCheckboxes().forEach(function (chk) {
					var row = chk.closest('tr, .k_m_msg_item, .k_msg_item');
					if (!row) return;
					var cells = row.querySelectorAll('td');
					var senderTxt = cells.length >= 3 ? (cells[2].textContent || '').trim() : (row.textContent || '');
					var isSys = /^(SYSTEM|系统|系统消息)$/i.test(senderTxt) || /\bSYSTEM\b/.test(senderTxt);
					chk.checked = isSys;
					if (isSys) cnt++;
				});
				showToast('已选中 ' + cnt + ' 条系统短消息');
			});
			var btnInv = makeBtn('kfc-msg-inv', '反选', function () {
				var cnt = 0;
				getMsgCheckboxes().forEach(function (chk) {
					chk.checked = !chk.checked;
					if (chk.checked) cnt++;
				});
				showToast('已反选，当前选中 ' + cnt + ' 条');
			});
			var ref = chkAllBtn.nextSibling;
			chkAllBtn.parentNode.insertBefore(btnUnread, ref);
			chkAllBtn.parentNode.insertBefore(btnSys, ref);
			chkAllBtn.parentNode.insertBefore(btnInv, ref);
		}

		// 5.2 阅读短消息页：转账/银行通知补充个人资料链接与银行直达按钮
		var msgReadBox = document.querySelector('.k_msg_read_body, .k_msg_content, .k_msg_body, .thread2');
		if (msgReadBox && /论坛银行|转帐|转账|KFB|贡献/.test(msgReadBox.textContent || '')) {
			var html = msgReadBox.innerHTML;
			if (/会员\[([^\[\]<>]+)\]通过论坛银行/.test(html) && !msgReadBox.querySelector('a[href*="profile.php?action=show&username="]')) {
				msgReadBox.innerHTML = html.replace(/会员\[([^\[\]<>]+)\]通过论坛银行/g, function (all, uname) {
					return '会员[<a href="profile.php?action=show&username=' + encodeURIComponent(uname) + '" target="_blank">' + escapeHtml(uname) + '</a>]通过论坛银行';
				});
			}
			if (!document.getElementById('kfc-msg-bank-lnk')) {
				var bankLink = document.createElement('a');
				bankLink.id = 'kfc-msg-bank-lnk';
				bankLink.href = 'hack.php?H_name=bank';
				bankLink.className = 'kfc-mini-btn';
				bankLink.style.cssText = 'display:inline-block;margin-top:8px;text-decoration:none;';
				bankLink.textContent = '前往 KFB 银行 →';
				msgReadBox.appendChild(document.createElement('br'));
				msgReadBox.appendChild(bankLink);
			}
		}
	}

	/* 6. 关键词 / 被 @ 记录页（guanjianci.php）：屏蔽黑名单用户提醒 + 用户名资料链接 */
	function initGuanJianCiEnhance() {
		if (!document.body || document.body.dataset.kfcGjcInit === '1') return;
		document.body.dataset.kfcGjcInit = '1';

		var rows = document.querySelectorAll('.k_gjc_tbl tbody tr, table.k_gjc_tbl tr, .kf_share1 tr');
		var hiddenCnt = 0;
		rows.forEach(function (tr) {
			if (!tr.cells || tr.cells.length < 2 || tr.querySelector('th')) return;
			// 识别用户名（链接或末列纯文本作者）
			var uname = '';
			var profLink = tr.querySelector('a[href*="profile.php?action=show"]');
			if (profLink) {
				uname = profLink.textContent.trim();
			} else if (tr.cells.length >= 3) {
				var candCell = tr.cells[tr.cells.length - 1];
				var candTxt = (candCell.textContent || '').trim();
				if (candTxt && !/^\d+$/.test(candTxt) && !/\d+日|\d+前|\d{4}-\d{2}/.test(candTxt) && !candCell.querySelector('a')) {
					uname = candTxt;
					candCell.innerHTML = '<a href="profile.php?action=show&username=' + encodeURIComponent(uname) + '" target="_blank">' + escapeHtml(uname) + '</a>';
				}
			}
			if (KFOL_CFG.blockUserAtTips && uname && isBlockedUserInFid(uname, '')) {
				tr.style.display = 'none';
				tr.dataset.kfcBlockedAt = '1';
				hiddenCnt++;
			}
		});

		if (hiddenCnt > 0) {
			var sub = document.querySelector('.k_gjc_sub') || document.querySelector('.k_gjc_head');
			if (sub) {
				var badge = document.createElement('span');
				badge.className = 'kfc-rate-badge is-warn';
				badge.textContent = '已屏蔽 ' + hiddenCnt + ' 条黑名单记录';
				sub.appendChild(badge);
			}
		}
	}

	/* 7. 会员排行页（kf_no1.php）：去内联亮色 hover + 用户名直达个人资料 + 本人高亮 */
	function initForumRankEnhance(user) {
		if (!document.body || document.body.dataset.kfcNo1Init === '1') return;
		document.body.dataset.kfcNo1Init = '1';
		var myLower = (user && user.name) ? user.name.toLowerCase() : '';
		var myRow = null;
		var myRank = '';

		document.querySelectorAll('table.kf_no11 tr').forEach(function (tr) {
			if (tr.hasAttribute('onmouseover')) tr.removeAttribute('onmouseover');
			if (tr.hasAttribute('onmouseout')) tr.removeAttribute('onmouseout');
			if (tr.style && tr.style.backgroundColor) tr.style.backgroundColor = '';
			if (!tr.cells || tr.cells.length < 3) return;
			var rkTxt = (tr.cells[0].textContent || '').trim();
			if (!/^\d+$/.test(rkTxt)) return;
			var nameTd = tr.cells[1];
			var uname = (nameTd.textContent || '').trim();
			if (!uname) return;
			if (!nameTd.querySelector('a')) {
				nameTd.innerHTML = '<a href="profile.php?action=show&username=' + encodeURIComponent(uname) + '" target="_blank">' + escapeHtml(uname) + '</a>';
			}
			if (myLower && uname.toLowerCase() === myLower) {
				tr.classList.add('kfc-ig-me');
				myRow = tr;
				myRank = rkTxt;
			}
		});

		if (myRow && myRank) {
			var firstTd = document.querySelector('table.kf_no11 td');
			if (firstTd) {
				var jmp = document.createElement('a');
				jmp.href = 'javascript:;';
				jmp.style.cssText = 'margin-left:10px;font-weight:bold;text-decoration:underline;';
				jmp.textContent = '[定位到我的第 ' + myRank + ' 名]';
				jmp.addEventListener('click', function (e) {
					e.preventDefault();
					myRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
				});
				firstTd.appendChild(jmp);
			}
		}
	}

	/* 8. 个人资料修改页（profile.php?action=modify）：每页回复数自动同步到助手配置 */
	function initModifyPerPageSync() {
		var pNumSel = document.querySelector('select[name="p_num"]');
		if (!pNumSel || pNumSel.dataset.kfcSyncInit === '1') return;
		pNumSel.dataset.kfcSyncInit = '1';

		var hint = document.createElement('span');
		hint.className = 'k_pm_hint';
		hint.style.marginLeft = '6px';
		hint.textContent = '（助手当前电梯/页码同步值：' + (KFOL_CFG.perPageFloorNum || 20) + ' 楼/页）';
		if (pNumSel.parentNode) pNumSel.parentNode.appendChild(hint);

		var form = pNumSel.closest('form');
		if (form) {
			form.addEventListener('submit', function () {
				var v = parseInt(pNumSel.value, 10);
				if (isNaN(v)) return;
				var nextVal = v > 0 ? v : 20;
				if (KFOL_CFG.perPageFloorNum !== nextVal) {
					KFOL_CFG.perPageFloorNum = nextVal;
					saveKfolCfg(KFOL_CFG);
				}
			});
		}
	}

	/* 9. 贡献银行页（hack.php?H_name=bank）：批量转账给多人 */
	function parseBankBatchLines(raw, defAmt, defMemo) {
		var lines = String(raw || '').split(/\r?\n/);
		var entries = [];
		var errors = [];
		for (var i = 0; i < lines.length; i++) {
			var line = lines[i].trim();
			if (!line) continue;
			var uname = '';
			var amtStr = '';
			var memo = '';
			if (line.indexOf(':') !== -1 || line.indexOf('：') !== -1) {
				var sp = line.split(/[:：]/);
				uname = (sp[0] || '').trim();
				amtStr = (sp[1] || '').trim();
				memo = sp.slice(2).join(':').trim();
			} else {
				var parts = line.split(/\s+/);
				uname = (parts[0] || '').trim();
				amtStr = (parts[1] || '').trim();
				memo = parts.slice(2).join(' ').trim();
			}
			if (!uname) {
				errors.push('第 ' + (i + 1) + ' 行缺少用户名');
				continue;
			}
			var amt = amtStr ? parseFloat(amtStr) : defAmt;
			if (isNaN(amt) || amt < 0.1 || amt > 10) {
				errors.push('第 ' + (i + 1) + ' 行「' + uname + '」数额无效（须在 0.1 ~ 10 贡献之间）');
				continue;
			}
			amt = Math.round(amt * 100) / 100;
			entries.push({ user: uname, amount: amt, memo: memo || defMemo || '' });
		}
		return { entries: entries, errors: errors };
	}

	function initBankBatchTransfer() {
		if (document.getElementById('kfc-bank-batch')) return;
		var form3 = document.querySelector('form[name="form3"]');
		var anchor = form3 || document.querySelector('.k_bank_card, .bank1');
		if (!anchor || !anchor.parentNode) return;

		var box = document.createElement('div');
		box.className = 'kfc-bank-batch';
		box.id = 'kfc-bank-batch';
		box.innerHTML =
			'<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
				'<b>批量转账给多人（贡献）</b>' +
				'<button type="button" class="kfc-mini-btn" id="kfc-bb-toggle">展开批量转账 ▾</button>' +
			'</div>' +
			'<div id="kfc-bb-body" style="display:none;margin-top:8px;">' +
				'<div style="font-size:12px;opacity:.85;margin-bottom:6px;">每行一位收款人，支持 <code>用户名 金额 附言</code> 或 <code>用户名:金额</code>（金额留空则使用下方默认金额，单笔限 0.1 ~ 10 贡献）。</div>' +
				'<textarea id="kfc-bb-list" rows="5" placeholder="示例：\n用户名A 1 感谢分享\n用户名B 2.5\n用户名C"></textarea>' +
				'<div class="kfc-ig-bar" style="margin:6px 0;">' +
					'<label>默认金额(贡献) <input type="number" id="kfc-bb-def-amt" step="0.1" min="0.1" max="10" value="1" style="width:66px;"></label>' +
					'<label>默认附言 <input type="text" id="kfc-bb-def-memo" placeholder="选填，可留空" style="width:160px;"></label>' +
					'<label>间隔 <select id="kfc-bb-delay"><option value="1200" selected>1.2秒</option><option value="2000">2秒</option><option value="3000">3秒</option></select></label>' +
				'</div>' +
				'<div class="kfc-ig-bar" style="margin:6px 0;">' +
					'<button type="button" class="kfc-mini-btn" id="kfc-bb-check">校验清单</button>' +
					'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-bb-start">开始批量转账</button>' +
					'<button type="button" class="kfc-mini-btn" id="kfc-bb-stop" disabled>停止</button>' +
					'<span class="kfc-mybp-status" id="kfc-bb-status">就绪</span>' +
				'</div>' +
				'<div id="kfc-bb-res" class="kfc-ig-reswrap"></div>' +
			'</div>';

		anchor.parentNode.insertBefore(box, anchor.nextSibling);

		var bodyEl = box.querySelector('#kfc-bb-body');
		var toggleBtn = box.querySelector('#kfc-bb-toggle');
		var listTa = box.querySelector('#kfc-bb-list');
		var defAmtInp = box.querySelector('#kfc-bb-def-amt');
		var defMemoInp = box.querySelector('#kfc-bb-def-memo');
		var delaySel = box.querySelector('#kfc-bb-delay');
		var checkBtn = box.querySelector('#kfc-bb-check');
		var startBtn = box.querySelector('#kfc-bb-start');
		var stopBtn = box.querySelector('#kfc-bb-stop');
		var statusEl = box.querySelector('#kfc-bb-status');
		var resEl = box.querySelector('#kfc-bb-res');

		var running = false;
		var stopReq = false;

		toggleBtn.addEventListener('click', function () {
			var open = bodyEl.style.display !== 'none';
			bodyEl.style.display = open ? 'none' : 'block';
			toggleBtn.textContent = open ? '展开批量转账 ▾' : '收起批量转账 ▴';
		});

		function getParsed() {
			var defAmt = parseFloat(defAmtInp.value);
			var defMemo = (defMemoInp.value || '').trim();
			return parseBankBatchLines(listTa.value, defAmt, defMemo);
		}

		checkBtn.addEventListener('click', function () {
			var p = getParsed();
			if (p.errors.length) {
				statusEl.textContent = '校验失败：' + p.errors[0];
				showToast(p.errors.slice(0, 3).join('；'), 5000);
				return;
			}
			if (!p.entries.length) {
				statusEl.textContent = '请输入至少一行收款人。';
				return;
			}
			var sum = p.entries.reduce(function (acc, x) { return acc + x.amount; }, 0);
			sum = Math.round(sum * 100) / 100;
			statusEl.textContent = '校验通过：共 ' + p.entries.length + ' 笔，合计 ' + sum + ' 贡献。';
		});

		stopBtn.addEventListener('click', function () {
			if (!running) return;
			stopReq = true;
			stopBtn.disabled = true;
			statusEl.textContent = '正在停止批量转账…';
		});

		startBtn.addEventListener('click', function () {
			if (running) return;
			var p = getParsed();
			if (p.errors.length) {
				showToast('格式有误：' + p.errors[0], 4500);
				return;
			}
			if (!p.entries.length) {
				showToast('请先填写收款人列表。');
				return;
			}
			var totalAmt = Math.round(p.entries.reduce(function (acc, x) { return acc + x.amount; }, 0) * 100) / 100;
			var preview = p.entries.slice(0, 8).map(function (x) {
				return '· ' + x.user + '：' + x.amount + ' 贡献' + (x.memo ? '（' + x.memo + '）' : '');
			}).join('\n') + (p.entries.length > 8 ? '\n…等共 ' + p.entries.length + ' 人' : '');
			if (!confirm('确认向以下 ' + p.entries.length + ' 位用户共转账 ' + totalAmt + ' 贡献吗？\n\n' + preview)) return;

			running = true;
			stopReq = false;
			startBtn.disabled = true;
			checkBtn.disabled = true;
			stopBtn.disabled = false;
			listTa.disabled = true;
			resEl.innerHTML = '';
			var sumEl = document.createElement('div'); sumEl.className = 'kfc-mybp-sum';
			var logEl = document.createElement('div'); logEl.className = 'kfc-mybp-log';
			resEl.appendChild(sumEl); resEl.appendChild(logEl);

			var idx = 0, okCnt = 0, failCnt = 0, spent = 0;
			var delayMs = Math.max(800, parseInt(delaySel.value, 10) || 1200);
			var actionUrl = (form3 && form3.getAttribute('action')) ? form3.getAttribute('action') : 'hack.php?H_name=bank&';

			function addLog(msg, isErr) {
				var d = document.createElement('div');
				d.className = 'kfc-mybp-log-line' + (isErr ? ' kfc-err' : '');
				d.textContent = msg;
				logEl.appendChild(d);
				logEl.scrollTop = logEl.scrollHeight;
			}

			function upd(fin) {
				var txt = (fin ? '批量转账结束：' : '正在批量转账：') +
					'已处理 ' + idx + '/' + p.entries.length + ' ｜ 成功 ' + okCnt + ' ｜ 失败 ' + failCnt + ' ｜ 已转出 ' + (Math.round(spent * 100) / 100) + ' 贡献';
				sumEl.textContent = txt;
				statusEl.textContent = txt;
			}

			function finish() {
				running = false;
				startBtn.disabled = false;
				checkBtn.disabled = false;
				stopBtn.disabled = true;
				listTa.disabled = false;
				upd(true);
			}

			function step() {
				if (stopReq || idx >= p.entries.length) {
					if (stopReq) addLog('[中止] 已手动停止批量转账', true);
					finish();
					return;
				}
				var item = p.entries[idx];
				upd(false);
				var params = new URLSearchParams();
				params.set('action', 'virement');
				params.set('pwuser', item.user);
				params.set('to_money', String(item.amount));
				params.set('memo', item.memo);
				fetch(actionUrl, {
					method: 'POST',
					credentials: 'same-origin',
					headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
					body: params.toString()
				})
					.then(function (r) { return r.text(); })
					.then(function (html) {
						idx++;
						var plain = parsePlainText(html);
						if (/完成转[帐账]|转[帐账]成功/.test(plain)) {
							okCnt++;
							spent += item.amount;
							addLog('#' + idx + ' ' + item.user + ' +' + item.amount + ' 贡献 — 成功', false);
						} else {
							failCnt++;
							var errM = plain.match(/(?:提示信息|错误|不存在|不足)[^。！!\n]{0,40}/);
							addLog('#' + idx + ' ' + item.user + ' +' + item.amount + ' 贡献 — 失败：' + (errM ? errM[0] : plain.slice(0, 60) || '未知返回'), true);
						}
						upd(false);
						setTimeout(step, delayMs);
					})
					.catch(function (err) {
						idx++;
						failCnt++;
						addLog('#' + idx + ' ' + item.user + ' — 网络异常（请核对银行操作记录）：' + (err && err.message || '超时'), true);
						upd(false);
						setTimeout(step, delayMs);
					});
			}
			step();
		});
	}

	/* -------------------- 6. 版本更新右上角日志提示卡片 -------------------- */
	function getLastSeenVersion() {
		try {
			var v = hasGM ? GM_getValue(LAST_VER_STORAGE_KEY, '') : '';
			if (!v && typeof localStorage !== 'undefined') v = localStorage.getItem(LAST_VER_STORAGE_KEY) || '';
			return String(v || '');
		} catch (e) {
			return '';
		}
	}

	function setLastSeenVersion(ver) {
		try {
			if (hasGM) GM_setValue(LAST_VER_STORAGE_KEY, ver);
			if (typeof localStorage !== 'undefined') localStorage.setItem(LAST_VER_STORAGE_KEY, ver);
		} catch (e) {}
	}

	function showUpdateNoticePopup(force) {
		if (!document.body) return;
		if (!force) {
			if (!KFOL_CFG.showUpdateNotice) return;
			if (document.querySelector('meta[http-equiv="refresh" i]')) return;
			if (!document.querySelector('.topmenuo, #topmenu')) return;
			var lastVer = getLastSeenVersion();
			if (lastVer === SCRIPT_VERSION) return;
		}
		var existing = document.getElementById('kfc-upd-card');
		if (existing) existing.remove();

		var card = document.createElement('div');
		card.id = 'kfc-upd-card';
		card.className = 'kfc-upd-card';
		var itemsHtml = CURRENT_CHANGELOG.map(function (line) {
			return '<li>' + escapeHtml(line) + '</li>';
		}).join('');
		card.innerHTML =
			'<div class="kfc-upd-h">' +
				'<span>KF 经典旧版界面已更新至 v' + escapeHtml(SCRIPT_VERSION) + '</span>' +
				'<button type="button" class="kfc-upd-x" id="kfc-upd-x" title="关闭">×</button>' +
			'</div>' +
			'<div class="kfc-upd-b">' +
				'<ul class="kfc-upd-list">' + itemsHtml + '</ul>' +
			'</div>' +
			'<div class="kfc-upd-f">' +
				'<label><input type="checkbox" id="kfc-upd-mute"' + (!KFOL_CFG.showUpdateNotice ? ' checked' : '') + '> 不再提示更新日志</label>' +
				'<button type="button" class="kfc-mini-btn kfc-primary" id="kfc-upd-ok">我知道了</button>' +
			'</div>';
		document.body.appendChild(card);

		var muteChk = card.querySelector('#kfc-upd-mute');
		muteChk.addEventListener('change', function () {
			KFOL_CFG.showUpdateNotice = !muteChk.checked;
			saveKfolCfg(KFOL_CFG);
			showToast(muteChk.checked ? '已关闭版本更新日志弹窗（可在助手设置中重新开启）' : '已重新开启版本更新日志弹窗');
		});

		function dismiss() {
			setLastSeenVersion(SCRIPT_VERSION);
			if (card.parentNode) card.parentNode.removeChild(card);
		}
		card.querySelector('#kfc-upd-x').addEventListener('click', dismiss);
		card.querySelector('#kfc-upd-ok').addEventListener('click', dismiss);
	}
	openUpdateNoticeRef = showUpdateNoticePopup;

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
					node.id === 'kfc-ig-modal-mask' ||
					node.id === 'kfc-upd-card' ||
					node.id === 'kfc-read-tools' ||
					node.id === 'kfc-post-helper' ||
					node.id === 'kfc-kw-warn' ||
					node.id === 'kfc-bank-batch' ||
					(node.id && node.id.indexOf('kfc-ig-') === 0) ||
					(node.classList && (node.classList.contains('kfc-kfol-end') || node.classList.contains('kfc-kfol-tpages') || node.classList.contains('kfc-kfol-follow-tag') || node.classList.contains('kfc-m-emoji-box') || node.classList.contains('kfc-zd-op') || node.classList.contains('kfc-prf-act') || node.classList.contains('kfc-box-act') || node.classList.contains('kfc-box-sep') || node.classList.contains('kfc-mybp-sum') || node.classList.contains('kfc-mybp-log') || node.classList.contains('kfc-ig-bar') || node.classList.contains('kfc-ig-reswrap') || node.classList.contains('kfc-ig-ptbar') || node.classList.contains('kfc-ig-logbar') || node.classList.contains('kfc-rate-badge') || node.classList.contains('kfc-post-helper') || node.classList.contains('kfc-bank-batch') || node.classList.contains('kfc-read-tools')))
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
				document.querySelectorAll('.thread1 tr, .k_thlist tr').forEach(restoreClassicThreadRow);
			}
			if (location.pathname === '/read.php') {
				var rdHead = document.querySelector('.k_head:not(.k_head--foot)');
				if (rdHead && rdHead.dataset.kfcHeadFixed !== '1') {
					rdHead.dataset.kfcHeadFixed = '1';
					var hCrumb = rdHead.querySelector('.k_head_crumb');
					var hActs = rdHead.querySelector('.k_head_acts');
					var hMeta = rdHead.querySelector('.k_head_meta');
					var hFoot = rdHead.querySelector('.k_head_foot');
					if (hCrumb && hMeta) {
						hMeta.insertBefore(hCrumb, hMeta.firstChild);
					}
					if (hActs) {
						var favA = hActs.querySelector('a[href*="favor"]');
						if (favA && hMeta) hMeta.appendChild(favA);
						var tuiA = hActs.querySelector('#read_tui');
						var repA = hActs.querySelector('a[href*="post.php"]');
						if (tuiA && repA && tuiA.compareDocumentPosition(repA) & Node.DOCUMENT_POSITION_PRECEDING) {
							hActs.insertBefore(tuiA, repA);
						}
						if (hFoot) hFoot.appendChild(hActs);
					}
				}
				document.querySelectorAll('.k_flr').forEach(function (flEl) {
					var flHead = flEl.querySelector('.k_flr_head');
					var flNoEl = flEl.querySelector('.k_flr_no');
					if (flHead && flNoEl && !flHead.querySelector('.kfc-kfol-floorno')) {
						var v = (flNoEl.getAttribute('data-no') || '').trim();
						var sp = document.createElement('span');
						sp.className = 'kfc-kfol-floorno';
						sp.textContent = v === '0' ? '楼主' : (v ? v + '楼' : flNoEl.textContent.trim());
						flHead.insertBefore(sp, flHead.firstChild);
					}
					var kwBox = flEl.querySelector('.k_flr_kw');
					if (kwBox && kwBox.parentNode) {
						var fs = document.createElement('fieldset');
						fs.className = 'read_fds k_gjcfs';
						var lg = document.createElement('legend');
						lg.textContent = '关键词';
						fs.appendChild(lg);
						var links = kwBox.querySelectorAll('a');
						links.forEach(function (aEl) {
							fs.appendChild(aEl);
							fs.appendChild(document.createTextNode(' . '));
						});
						kwBox.parentNode.replaceChild(fs, kwBox);
					}
				});
			}
		}
		if (KFOL_ENABLED) initKFOnline();
		showUpdateNoticePopup(false);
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
