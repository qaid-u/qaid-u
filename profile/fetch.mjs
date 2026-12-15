import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const {username}=JSON.parse(fs.readFileSync('profile/config.json'))
const cli=process.argv.includes('--gh')
if(!cli && !process.env.GITHUB_TOKEN){
 console.log('No GITHUB_TOKEN. Keeping cached data or using labelled samples.')
 process.exit(0)
}
const query='query($login:String!,$after:String){user(login:$login){followers{totalCount} contributionsCollection{ totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel weekday}}}} repositories(first:100,after:$after,ownerAffiliations:[OWNER],privacy:PUBLIC){pageInfo{hasNextPage endCursor} nodes{stargazerCount languages(first:100,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}}}'
let after=null, result
do {
 const body=JSON.stringify({query,variables:{login:username,after}})
 const response=cli ? JSON.parse(execFileSync('gh',['api','graphql','--input','-'],{input:body})) :
 await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+process.env.GITHUB_TOKEN,'Content-Type':'application/json'},body}).then(r=>r.json())
 if(!response.data?.user || response.errors) throw Error(JSON.stringify(response.errors||response.message))
 const {followers,contributionsCollection:c,repositories:r}=response.data.user
 result??={username,followers:followers.totalCount,commits:c.totalCommitContributions,prs:c.totalPullRequestContributions,issues:c.totalIssueContributions,stars:0,repos:0,languages:{},total:c.contributionCalendar.totalContributions,days:c.contributionCalendar.weeks.flatMap(w=>w.contributionDays)}
 for(const repo of r.nodes){
  result.repos++
  result.stars+=repo.stargazerCount
  for(const {node,size} of repo.languages.edges) result.languages[node.name]=(result.languages[node.name]||0)+size
 }
 after=r.pageInfo.hasNextPage?r.pageInfo.endCursor:null
}while(after)
fs.mkdirSync('profile/data',{recursive:true})
fs.writeFileSync('profile/data/github.json',JSON.stringify(result,null,2)+'\n')
console.log('Retrieved',result.repos,'public repositories and',result.days.length,'calendar days through',result.days.at(-1).date)
