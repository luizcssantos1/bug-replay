// @vitest-environment jsdom
import {readFileSync} from 'node:fs';
import {beforeEach,afterEach,describe,it,expect,vi} from 'vitest';
let api,session,clipboard;
const el=id=>document.getElementById(id);
const row={time:1,type:'network',requestId:'1',httpMethod:'POST',url:'https://qa.example.test/api',status:400,requestHeaders:{Authorization:"Bearer synthetic"},payload:{raw:"{\"name\":\"O'Reilly\"}"},response:{raw:'{"error":"test"}'},durationMs:125};
const mount=async()=>{document.open();document.write(readFileSync('popup.html','utf8'));document.close();await import('../popup.js');await vi.waitFor(()=>expect(el('status').textContent).not.toBe(''));};
beforeEach(()=>{
 vi.resetModules();vi.spyOn(globalThis,'setInterval').mockImplementation(()=>0);
 session={active:false,events:[row,{type:'console',level:'error',time:2}]};
 clipboard=vi.fn().mockResolvedValue(undefined);Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:clipboard}});
 api={runtime:{sendMessage:vi.fn(async m=>{if(m.action==='start')session.active=true;if(m.action==='stop')session.active=false;if(m.action==='clear')session=null;return {session};})},tabs:{query:vi.fn().mockResolvedValue([{url:'https://qa.example.test/page'}])}};
 vi.stubGlobal('chrome',api);
});
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();document.body.innerHTML='';});
describe('Evidence UI',()=>{
 it('prepopulates the current origin and displays requests',async()=>{await mount();expect(el('origins').value).toBe('https://qa.example.test');expect(el('requests').textContent).toContain('POST https://qa.example.test/api 400');});
 it('passes consent, origins and retention to start',async()=>{await mount();el('consent').checked=true;el('retention').value='30';el('start').click();await vi.waitFor(()=>expect(el('status').textContent).toBe('Recording'));expect(api.runtime.sendMessage).toHaveBeenCalledWith({action:'start',consent:true,origins:'https://qa.example.test',retention:'30'});expect(el('clear').disabled).toBe(true);el('stop').click();await vi.waitFor(()=>expect(el('status').textContent).toBe('Not recording'));});
 it('opens details, previews JSON and shows timing',async()=>{await mount();[...el('requests').querySelectorAll('button')].find(b=>b.textContent==='Details').click();expect(el('detail').hidden).toBe(false);expect(el('detail-content').textContent).toContain('Authorization');[...el('detail-tabs').children].find(b=>b.textContent==='Preview').click();expect(el('detail-content').textContent).toContain('"error": "test"');[...el('detail-tabs').children].find(b=>b.textContent==='Timing').click();expect(el('detail-content').textContent).toContain('125');el('close-detail').click();expect(el('detail').hidden).toBe(true);});
 it('copies cURL with original synthetic values and shell escaping',async()=>{await mount();[...el('requests').querySelectorAll('button')].find(b=>b.textContent==='Copy cURL').click();await vi.waitFor(()=>expect(clipboard).toHaveBeenCalled());const cmd=clipboard.mock.calls[0][0];expect(cmd).toContain("curl --globoff --request 'POST'");expect(cmd).toContain('Authorization: Bearer synthetic');expect(cmd).toContain("O'\\''Reilly");});
 it('copies a report with fresh events and failure counts',async()=>{await mount();el('copy').click();await vi.waitFor(()=>expect(el('copy-status').textContent).toBe('Report copied!'));expect(clipboard.mock.calls[0][0]).toContain('Network failures: 1');expect(clipboard.mock.calls[0][0]).toContain('JavaScript / console errors: 1');expect(api.runtime.sendMessage).toHaveBeenLastCalledWith({action:'status'});});
 it('reports clipboard errors',async()=>{await mount();clipboard.mockRejectedValueOnce(new Error('denied'));el('copy').click();await vi.waitFor(()=>expect(el('copy-status').textContent).toContain('denied'));});
 it('disables copying when no events exist',async()=>{session={active:false,events:[]};await mount();expect(el('copy').disabled).toBe(true);});
 it('shows background errors',async()=>{api.runtime.sendMessage.mockResolvedValueOnce({error:'Explicit consent required'});await mount();expect(el('status').textContent).toContain('Explicit consent required');});
 it('exports fresh JSON using a local download',async()=>{await mount();const create=vi.fn(()=> 'blob:synthetic');const revoke=vi.fn();vi.stubGlobal('URL',Object.assign(class extends URL {},{createObjectURL:create,revokeObjectURL:revoke}));const click=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});el('export').click();await vi.waitFor(()=>expect(click).toHaveBeenCalled());expect(create).toHaveBeenCalledWith(expect.any(Blob));expect(click.mock.instances[0].download).toBe('bug-replay.json');});
});

describe('Request filters and counters',()=>{
 it('shows event, request and error totals',async()=>{await mount();expect(el('total-count').textContent).toBe('2');expect(el('network-count').textContent).toBe('1');expect(el('error-count').textContent).toBe('2');});
 it('filters by URL or method without discarding captured evidence',async()=>{await mount();el('search').value='absent';el('search').dispatchEvent(new Event('input'));expect(el('requests').children.length).toBe(0);el('search').value='post';el('search').dispatchEvent(new Event('input'));expect(el('requests').children.length).toBe(1);expect(session.events.length).toBe(2);});
 it('filters successful and failed requests',async()=>{session.events.push({...row,requestId:'2',url:'https://qa.example.test/ok',status:200});await mount();el('filter').value='failed';el('filter').dispatchEvent(new Event('change'));expect(el('requests').textContent).toContain('/api 400');expect(el('requests').textContent).not.toContain('/ok 200');el('filter').value='success';el('filter').dispatchEvent(new Event('change'));expect(el('requests').textContent).toContain('/ok 200');expect(el('requests').textContent).not.toContain('/api 400');});
 it('reports export errors',async()=>{await mount();api.runtime.sendMessage.mockRejectedValueOnce(new Error('unavailable'));el('export').click();await vi.waitFor(()=>expect(el('copy-status').textContent).toContain('Export failed: unavailable'));});
});
