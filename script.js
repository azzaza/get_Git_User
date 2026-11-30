const list = document.querySelector('.d')
const input = document.querySelector('.i')
const searchButton = document.querySelector('.b')
const errorDialog = document.querySelector('.eror:not(.allready):not(.enter)')
const errorMessage = errorDialog.querySelector('.error-message')
const duplicateDialog = document.querySelector('.allready')
const emptyDialog = document.querySelector('.enter')

const readUsers = () => {
    try {
        const saved = JSON.parse(localStorage.getItem('users') || '[]')
        return Array.isArray(saved) ? saved : []
    } catch {
        return []
    }
}

let users = readUsers()

const addUser = user => ({
    img: user.avatar_url,
    name: user.name,
    link: user.html_url,
    login: user.login,
    _id: user.id,
    location: user.location,
    admin: user.site_admin
})

const safeUrl = (value, allowedHosts) => {
    try {
        const url = new URL(value)
        return url.protocol === 'https:' && allowedHosts.includes(url.hostname.toLowerCase())
            ? url.href
            : ''
    } catch {
        return ''
    }
}

const makeText = (tag, value) => {
    const element = document.createElement(tag)
    element.textContent = value == null || value === '' ? 'Not provided' : String(value)
    return element
}

const renderUsers = () => {
    list.replaceChildren()

    for (const user of users) {
        const card = document.createElement('div')
        card.className = 'user'

        const avatarUrl = safeUrl(user.img, ['avatars.githubusercontent.com'])
        if (avatarUrl) {
            const avatar = document.createElement('img')
            avatar.src = avatarUrl
            avatar.alt = `${user.login || 'GitHub user'} avatar`
            card.append(avatar)
        }

        const removeButton = document.createElement('button')
        removeButton.className = 'remove_3'
        removeButton.type = 'button'
        removeButton.textContent = 'X'
        removeButton.setAttribute('aria-label', `Remove ${user.login || 'user'}`)
        removeButton.addEventListener('click', () => {
            users = users.filter(savedUser => savedUser._id !== user._id)
            saveUsers()
            renderUsers()
        })

        const profileUrl = safeUrl(user.link, ['github.com'])
        const profile = document.createElement(profileUrl ? 'a' : 'span')
        profile.textContent = user.name || 'Name not provided'
        if (profileUrl) {
            profile.href = profileUrl
            profile.target = '_blank'
            profile.rel = 'noopener noreferrer'
        }

        card.append(
            removeButton,
            document.createElement('br'),
            profile,
            makeText('p', user.login),
            makeText('p', user._id),
            makeText('p', user.location),
            makeText('p', user.admin)
        )
        list.append(card)
    }
}

const saveUsers = () => {
    try {
        localStorage.setItem('users', JSON.stringify(users))
    } catch {
        showError('Could not save this list in browser storage.')
    }
}

const hideDialogs = () => {
    errorDialog.classList.remove('active')
    duplicateDialog.classList.remove('active')
    emptyDialog.classList.remove('active')
}

const showError = message => {
    hideDialogs()
    errorMessage.textContent = message
    errorDialog.classList.add('active')
}

const requestError = response => {
    if (response.status === 404) return 'No GitHub user was found with that username.'
    if (response.status === 403 || response.status === 429) {
        return 'GitHub denied the request or the API rate limit was reached. Try again later.'
    }
    if (response.status >= 500) return 'GitHub is temporarily unavailable. Try again later.'
    return `GitHub returned an error (${response.status}).`
}

const search = async () => {
    if (searchButton.disabled) return

    const login = input.value.trim()
    if (!login) {
        hideDialogs()
        emptyDialog.classList.add('active')
        input.focus()
        return
    }

    hideDialogs()
    searchButton.disabled = true
    const loader = document.createElement('img')
    loader.className = 'load'
    loader.src = 'loading-icon-transparent-background-12.gif'
    loader.alt = 'Loading'
    list.append(loader)

    try {
        const response = await fetch(`https://api.github.com/users/${encodeURIComponent(login)}`)
        if (!response.ok) {
            showError(requestError(response))
            return
        }

        const result = await response.json()
        if (!result || !Number.isInteger(result.id) || typeof result.login !== 'string') {
            showError('GitHub returned an invalid user profile.')
            return
        }

        if (users.some(user => user._id === result.id)) {
            duplicateDialog.classList.add('active')
            return
        }

        users.push(addUser(result))
        saveUsers()
        renderUsers()
        if (input.value.trim() === login) input.value = ''
        window.scroll(0, list.scrollHeight)
    } catch (error) {
        showError(error instanceof TypeError
            ? 'Could not reach GitHub. Check your internet connection and try again.'
            : 'Could not read the response from GitHub. Try again later.')
    } finally {
        loader.remove()
        searchButton.disabled = false
    }
}

document.querySelector('.remove').addEventListener('click', () => errorDialog.classList.remove('active'))
document.querySelector('.remove_2').addEventListener('click', () => duplicateDialog.classList.remove('active'))
document.querySelector('.remove_4').addEventListener('click', () => emptyDialog.classList.remove('active'))
searchButton.addEventListener('click', search)
input.addEventListener('keydown', event => {
    if (event.key === 'Enter') search()
})
document.querySelector('.up').addEventListener('click', () => window.scroll(0, 0))

renderUsers()
