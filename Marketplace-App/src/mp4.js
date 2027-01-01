// The recorded video as a file that every network takes: one plain MP4 with its index at the front. Browsers record in pieces, which
// Instagram refuses. Nothing is drawn again, so it takes a moment and loses nothing. Loaded only when a video is made.
import { BlobSource, BufferTarget, Conversion, Input, MP4, Mp4OutputFormat, Output, WEBM } from 'mediabunny'

export async function plainMp4(blob) {
	const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() })
	const work = await Conversion.init({ input: new Input({ source: new BlobSource(blob), formats: [MP4, WEBM] }), output, video: { codec: 'avc' }, audio: { codec: 'aac' } })
	// Firefox records WebM and some browsers have no AAC: those can only be turned into MP4 where the browser can do it.
	if (!work.isValid || work.discardedTracks.length) throw new Error('This browser cannot make a video for the networks. Please use Chrome, Edge or Safari.')
	await work.execute()
	return new Blob([output.target.buffer], { type: 'video/mp4' })
}
