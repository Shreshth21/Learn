/** The learning path: src/data/path.json joined with the lessons themselves. Every field in the file except the ids may be missing. */
import { getCollection } from 'astro:content'
import { COURSE_IDS, COURSES, type CourseId } from './courses'
import raw from './data/path.json'

interface RawLesson { id: string; status?: string; core?: boolean; title?: string; why?: string }
interface RawStage { id?: string; title?: string; why?: string; after?: string; lessons?: RawLesson[] }
export interface PathLesson { /** course/lesson */ id: string; course: CourseId | null; slug: string; courseName: string; live: boolean; core: boolean; title: string; note: string; minutes: number; /** Its number, the same on every page: 1 for the first lesson on the path. */ step: number }
export interface Stage { n: number; title: string; why: string; after: string; lessons: PathLesson[] }

export async function getPath(): Promise<Stage[]> {
  const all = new Map<string, Awaited<ReturnType<typeof getCollection<CourseId>>>[number]>((await Promise.all(COURSE_IDS.map(async (c) => (await getCollection(c)).sort((a, b) => a.data.n - b.data.n).map((l) => [`${c}/${l.id}`, l] as [string, typeof l])))).flat())
  const seen = new Set<string>()
  const join = (l: RawLesson): PathLesson | null => {
    const hit = all.get(l.id), [c = '', slug = ''] = l.id.split('/'), course = (COURSE_IDS as readonly string[]).includes(c) ? (c as CourseId) : null
    if (!hit && !l.title) return null
    seen.add(l.id)
    return { id: l.id, course, slug, courseName: course ? COURSES[course].name : '', live: !!hit, core: !!l.core, title: hit?.data.title ?? l.title!, note: hit?.data.short ?? l.why ?? '', minutes: hit?.data.minutes ?? 0, step: 0 }
  }
  const stages = ((raw as { stages?: RawStage[] }).stages ?? []).map((s, i) => ({
    n: i + 1, title: s.title || `Stage ${i + 1}`, why: s.why ?? '', after: s.after ?? '',
    lessons: (s.lessons ?? []).map(join).filter((l): l is PathLesson => !!l),
  })).filter((s) => s.lessons.length)
  // A lesson nobody put on the path yet still has to be findable.
  const rest = [...all.keys()].filter((id) => !seen.has(id)).map((id) => join({ id })!)
  if (rest.length) stages.push({ n: stages.length + 1, title: 'Also here', why: '', after: '', lessons: rest })
  stages.flatMap((s) => s.lessons).forEach((l, i) => { l.step = i + 1 })
  return stages
}
/** The lessons of one course that exist, in the order the path gets to them. */
export const lessonsOf = async (course: CourseId) => (await getPath()).flatMap((s) => s.lessons).filter((l) => l.live && l.course === course)
