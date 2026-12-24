export const SIDEBAR_COOKIE_NAME = "sidebar_state"

/**
 * Runs right after the sidebar markup, before the first paint, and applies the
 * saved state to it. The layout is static, so the server can't read the cookie;
 * without this the sidebar would paint open and then collapse.
 */
export const SIDEBAR_STATE_SCRIPT = `(function(){try{var m=document.cookie.match(/(?:^|; )${SIDEBAR_COOKIE_NAME}=(true|false)/);if(!m||m[1]!=="false")return;var e=document.querySelector("[data-sidebar-root]");if(!e)return;e.setAttribute("data-state","collapsed");e.setAttribute("data-collapsible",e.getAttribute("data-collapsible-mode")||"icon")}catch(_){}})()`
