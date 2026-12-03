export const utils = {
    
    escapeHTML: (str) => {
        return String(str)
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
        .replace("'", "&#39;")
    },

    debounce: (fn, delay = 300) => {
        let timer;
        return (...args) => {
            clearTimeout(timer);
            timer = setTimeout(() => {fn(...args)}, delay);
        };
    },

    parseTags: (tags) => {
        return String(tags).split(",").map((tag) => tag.trim().toLowerCase()).filter((tag) => tag !== "")
    }, 

    dayKey: (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`
    }
}