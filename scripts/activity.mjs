import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'

// Only aggregate day counts are published. No token or private repository metadata.
const query='query { user(login:"hammadAsher100") { contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }'
const result=JSON.parse(execFileSync('gh',['api','graphql','-f','query='+query],{encoding:'utf8'}))
const days=result.data.user.contributionsCollection.contributionCalendar.weeks.flatMap(w=>w.contributionDays).slice(-365)
if(days.length!==365||days.some((d,i)=>!Number.isSafeInteger(d.contributionCount)||Date.parse(d.date)!==Date.parse(days[0].date)+i*86400000))throw Error('Incomplete GitHub calendar')
writeFileSync(process.argv[2]??'src/data/activity.json',JSON.stringify({start:days[0].date,counts:days.map(d=>d.contributionCount)})+'\n')
