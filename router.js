import { renderNotesPage } from "./pages/list.js";
import { renderStatsPage } from "./pages/stats.js";
import { renderNotFoundPage } from "./pages/not-found.js";
import { renderFormPage } from "./pages/form.js";
import { renderDetailPage } from "./pages/detail.js";

const routes = [
    {pattern: /^\/$/, page: renderNotesPage},
    {pattern: /^\/stats$/, page: renderStatsPage},
    {pattern: /^\/new$/, page: renderFormPage},
    {pattern: /^\/notes\/(?<id>\d+)$/, page: renderDetailPage},
    {pattern: /^\/notes\/(?<id>\d+)\/edit$/, page: renderFormPage}
];

function matchRoute(path) {
    for (const route of routes) {
        const match = path.match(route.pattern);
        if (match) {
            return {page: route.page, params: match.groups ?? {}}
        }
    }
    return {page: renderNotFoundPage, params: {}}
}

export function startRouter(root) {
    function showCurrentPage() {
        const path = location.hash.slice(1) || "/";
        const { page, params } = matchRoute(path);
        page(root, params)
    }

    window.addEventListener("hashchange", showCurrentPage);
    showCurrentPage()
}