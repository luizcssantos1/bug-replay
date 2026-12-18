import {beforeAll,afterAll,it,expect} from 'vitest';
import {createLab} from '../lab/server.mjs';
let server,base;
beforeAll(async()=>{server=createLab();await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;});
afterAll(async()=>{await new Promise(r=>server.close(r));});
it.each([['/api/ok',200],['/api/bad',400],['/api/error',500]])('returns expected status for %s',async(path,status)=>{expect((await fetch(base+path)).status).toBe(status);});
it('returns synthetic POST payload',async()=>{const r=await fetch(base+'/api/items',{method:'POST',body:'{"name":"demo"}'});expect(r.status).toBe(201);expect(await r.json()).toEqual({created:{name:'demo'}});});
it('serves manual QA controls',async()=>{expect(await (await fetch(base)).text()).toContain('JavaScript exception');});
