import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const projectsPath = path.join(app, 'src/data/projects.json')
const recipes = [
    {
        id: 1, slug: 'cudarl', source: 'cudarl-arena.png',
        frame: 'natural',
        alt: 'CudaRL-Arena tadpole pond and live GPU training statistics',
        wide: [0, 0, 1280, 720], compact: [0, 0, 1280, 720],
    },
    {
        id: 2, slug: 'ciphercraft', source: 'ciphercraft-app.png',
        frame: 'natural',
        alt: 'CipherCraft interface with Caesar cipher and Encrypt and Decrypt controls',
        wide: [615, 10, 818, 460], compact: [615, 10, 818, 460],
    },
    {
        id: 3, slug: 'ascend-avoid', source: 'ascend-avoid-landscape-master.webp',
        quality: 84,
        alt: 'Two emerald and teal Ascend-Avoid creatures colliding among green gems',
        wide: [0, 0, 2172, 724], compact: [270, 0, 1629, 724], panoramic: [0, 85, 2172, 553],
    },
    {
        id: 4, slug: 'my-private-teacher', source: 'my-private-teacher-letter-tiles.jpg',
        alt: 'My Private Teacher letter tiles spelling cat with an amber vowel',
        wide: [330, 214, 600, 204], compact: [330, 222, 603, 268], panoramic: [456, 240, 352, 90],
    },
]
const formats = {
    wide: { width: 1320, height: 448 },
    compact: { width: 1080, height: 480, media: '(max-width: 479px), (min-width: 720px) and (max-width: 1099px)' },
    panoramic: { width: 1320, height: 336, media: '(min-width: 600px) and (max-width: 719px)' },
}
const projects = JSON.parse(await readFile(projectsPath, 'utf8'))
for (const recipe of recipes) {
    const variants = {}
    const recipeFormats = recipe.frame === 'natural' ? {
        wide: { width: 1280, height: 720 },
        compact: { width: 1024, height: 576, media: '(max-width: 1099px)' },
    } : formats
    for (const [variant, format] of Object.entries(recipeFormats)) {
        const [left, top, width, height] = recipe[variant]
        const bytes = await sharp(path.join(app, 'public/projects', recipe.source))
            .extract({ left, top, width, height })
            .resize(format.width, format.height, { fit: 'cover' })
            .webp({ quality: recipe.quality || 90, effort: 6 })
            .toBuffer()
        const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 8)
        const filename = `${recipe.slug}-card-${variant}-${hash}.webp`
        await writeFile(path.join(app, 'public/projects', filename), bytes)
        variants[variant] = { src: `/projects/${filename}`, ...format }
        console.log(`${filename}: ${format.width}x${format.height}, ${bytes.length} bytes`)
    }
    const project = projects.find(project => project.id === recipe.id)
    if (!project) throw new Error(`Missing project ${recipe.id}`)
    project.cardImage = {
        ...variants.wide, alt: recipe.alt, frame: recipe.frame,
        sources: [variants.panoramic, variants.compact].filter(Boolean),
    }
}
await writeFile(projectsPath, `${JSON.stringify(projects, null, 4)}\n`)
