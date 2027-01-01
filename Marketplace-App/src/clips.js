// The finished videos of posts. The file stays on this device until it is sent; afterwards it can also be played from the server.
// A post's `video`: { id: the file here, film: the video it was made from, long, ra, at: the moment of its cover, media: its id on the server }.
import { reactive } from 'vue'
import { db, readFile } from './store'

/** Links to play them, by their id on the server. They last some hours and come new with every look at the posts. */
export const links = reactive({})
const open = new Map() // file id → its address in this page
/** The address to play it from, or nothing if it is neither here nor there. */
export async function playable(video) {
	if (open.has(video.id)) return open.get(video.id)
	const file = video.id && await readFile(video.id).catch(() => null)
	if (!file) return links[video.media] ?? ''
	const url = URL.createObjectURL(file)
	open.set(video.id, url)
	return url
}
/** Files that a post still needs: those of the video that is being edited, and those that were not sent yet. */
export const inUse = (films) => new Set([db.draft?.video?.id, ...films.map((f) => f?.made?.id), ...db.posts.filter((p) => p.video && !p.video.media).map((p) => p.video.id)])
