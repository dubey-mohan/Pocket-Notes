import {api} from '../api.js'
import {utils} from '../utils.js'
import {showToast} from '../toast.js'

export function renderFormPage(root) {

    root.innerHTML = `
    <section class = "form">
    <h1>New Note</h1>

        <form class = "note-form" novalidate>
            <div class = "field">
                <label for = "title">Title</label>
                <input id = "title" name = "title">
                <p class = "field-error" hidden></p>
            </div>

            <div class = "field">
                <label for = "body">Body</label>
                <textarea id = "body" name = "body"></textarea>
            </div>

            <div class = "field">
                <label for = "tags">Tags</label>
                <input id = "tags" name = "tags">
                <p class = "hint">Separate tags with commas.</p>
            </div>

            <div class = "field">
                <label for = "due">Due</label>
                <input id = "due" name = "due" type = "date">
                <p class = "hint">Optional</p>
            </div>

            <div class = "save-field">
                <button type = "submit" class = "save">Save Note</button>
                <a href = "#/">Cancel</a>
            </div>
        </form>
    </section>
    `
    const form = root.querySelector(".note-form")

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        saveNote(form)
    })

    function readForm(form) {
        const data = new FormData(form)

        return {
            title: data.get('title').trim(),
            body: data.get('body').trim(),
            tags: utils.parseTags(data.get('tags')),
            due: data.get('due') || null
        };
    }

    async function saveNote(form) {
        const note = readForm(form);
        const errors = validate(note)
        showErrors(form, errors)

        if (Object.keys(errors).length > 0) return

        const button = form.querySelector()
        button.disabled = True
        button.textContent = "Saving..."

        try {
            await api.create(note)
            showToast("Note Saved")
            location.hash = '#/'
        } catch (err) {
            console.error(err)
            showToast(`Couldn't save the note: ${err.message}`)
        } finally {
            button.disabled = False
            button.textContent = 'Save Note'
        }
    }
}