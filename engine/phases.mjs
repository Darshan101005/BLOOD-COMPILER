import {readFileSync} from 'node:fs'
const p=JSON.parse(readFileSync('../profile.json'))
const phases={}
function visit(id,phase){
 const node=p.nodes[id-1]
 const name=node.callFrame.functionName
 if(name.includes('browser_check'))phase='driver'
 if(name.includes('browser_disk'))phase='disk'
 if(name.includes('qv2_b2b_prepare_with_program'))phase='check'
 if(name.includes('browser_evaluate'))phase='link'
 if(name.includes('browser_program')||name.includes('eval_test_case_in'))phase='VM'
 if(name.includes('browser.compile'))phase='mount'
 phases[id]=phase
 for(const child of node.children||[])visit(child,phase)
}
visit(1,'other')
const times={}
for(const [i,id] of p.samples.entries()){
 const phase=phases[id]
 times[phase]=(times[phase]||0)+p.timeDeltas[i]/1000
}
console.log(times)
