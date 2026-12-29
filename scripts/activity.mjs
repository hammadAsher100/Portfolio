import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

// Keep rolling activity separate from calendar-year totals. Publish aggregates only.
const now = new Date()
const year = now.getUTCFullYear()
const query = `query {
 user(login:"hammadAsher100") {
   rolling: contributionsCollection(to:"${now.toISOString()}") {
     contributionCalendar { weeks { contributionDays { date contributionCount } } }
   }
   annual: contributionsCollection(from:"${year}-01-01T00:00:00Z",to:"${now.toISOString()}") {
     totalCommitContributions
     contributionCalendar { totalContributions }
   }
 }
}`
const result = JSON.parse(
  execFileSync('gh', ['api', 'graphql', '-f', 'query=' + query], { encoding: 'utf8' }),
)
const { rolling, annual } = result.data.user
const days = rolling.contributionCalendar.weeks
  .flatMap((w) => w.contributionDays)
  .filter((d) => d.date <= now.toISOString().slice(0, 10))
  .slice(-365)
const valid = (n) => Number.isSafeInteger(n) && n >= 0
const commits = annual.totalCommitContributions
const contributions = annual.contributionCalendar.totalContributions
if (
  !valid(commits) ||
  !valid(contributions) ||
  days.length !== 365 ||
  days.some(
    (d, i) =>
      !valid(d.contributionCount) || Date.parse(d.date) !== Date.parse(days[0].date) + i * 86400000,
  )
)
  throw Error('Incomplete GitHub calendar')
const data = {
  start: days[0].date,
  counts: days.map((d) => d.contributionCount),
  updated: now.toISOString(),
  year,
  commits,
  contributions,
}
writeFileSync(process.argv[2] ?? 'src/data/activity.json', JSON.stringify(data) + '\n')
