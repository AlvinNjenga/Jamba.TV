const {getCliClient}=require('sanity/cli')
const client=getCliClient({apiVersion:'2025-02-19'}).withConfig({perspective:'raw',useCdn:false})
const _id='drafts.jamba-test-'+crypto.randomUUID()
const source={_type:'youtubeSource',url:'https://youtu.be/A7ZgEjhIb6s',id:'A7ZgEjhIb6s'}
async function wait(previous){
 for(let i=0;i<24;i++){
  await new Promise(r=>setTimeout(r,2500))
  const d=await client.getDocument(_id)
  if(d.lookupError)throw Error(d.lookupError)
  if(d.youtube?.fetchedAt && d.youtube.fetchedAt!==previous && d.youtube.id===source.id && d.youtube.title && d.youtube.thumbnail && d.youtube.publishedAt && d.title==='Jamba test')return d.youtube.fetchedAt
 }
 throw Error('No response from function')
}
async function main(){
 if(client.config().projectId!=='53h034h5'||client.config().dataset!=='production')throw Error('Unexpected Sanity target')
 await client.create({_id,_type:'video',title:'Jamba test',source})
 try{
 const first=await wait()
 console.log('Imported',first)
 await client.patch(_id).set({'source.request':crypto.randomUUID()}).commit()
 console.log('Refreshed',await wait(first))
 }finally{await client.delete(_id);console.log('Removed temporary draft')}
}
main().catch(e=>{console.error(e.message.slice(0,240));process.exitCode=1})
