import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
export const read=f=>readFileSync(f,'utf8')
export function put(path,data){
 if(process.argv.includes('--check')){
  if(!existsSync(path)||read(path)!==data)throw Error('Stale output: '+path)
 }else{
  mkdirSync(dirname(path),{recursive:true})
  writeFileSync(path,data)
 }
}
