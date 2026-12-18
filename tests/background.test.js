import { beforeEach,afterEach,describe,it,expect,vi } from 'vitest';

let api,store,listener,event,detach,updated,alarm;
const tab={tabId:42};
const origin='https://qa.example.test';
const send=(action,extra={})=>new Promise(resolve=>{expect(listener({action,...extra},{id:'test-extension'},resolve)).toBe(true);});
const start=(extra={})=>send('start',{consent:true,origins:origin,retention:15,...extra});
const request=(extra={})=>event(tab,'Network.requestWillBeSent',{requestId:'r1',type:'Fetch',timestamp:10,request:{method:'POST',url:origin+'/api?q=1',headers:{Authorization:'Bearer synthetic'},hasPostData:true,postData:'{"name":"demo"}'},...extra});
const response=(extra={})=>event(tab,'Network.responseReceived',{requestId:'r1',type:'Fetch',response:{url:origin+'/api?q=1',status:201,headers:{'Content-Type':'application/json'},mimeType:'application/json'},...extra});
const finish=()=>event(tab,'Network.loadingFinished',{requestId:'r1',timestamp:10.125});
const captured=async()=> (await send('status')).session.events;
beforeEach(async()=>{
 vi.resetModules();vi.useFakeTimers();vi.setSystemTime(new Date('2026-12-18T12:00:00Z'));store={};
 api={storage:{session:{get:vi.fn(async k=>({[k]:structuredClone(store[k])})),set:vi.fn(async v=>Object.assign(store,structuredClone(v))),remove:vi.fn(async k=>{delete store[k];})}},
 tabs:{query:vi.fn().mockResolvedValue([{id:42,url:origin+'/page'}]),onUpdated:{addListener:fn=>updated=fn}},
 debugger:{attach:vi.fn().mockResolvedValue(undefined),detach:vi.fn().mockResolvedValue(undefined),sendCommand:vi.fn(async(_target,cmd)=>cmd==='Network.getResponseBody'?{body:'{"ok":true}',base64Encoded:false}:{}),onEvent:{addListener:fn=>event=fn},onDetach:{addListener:fn=>detach=fn}},
 action:{setBadgeText:vi.fn().mockResolvedValue(undefined),setBadgeBackgroundColor:vi.fn().mockResolvedValue(undefined)},runtime:{onMessage:{addListener:fn=>listener=fn}},alarms:{create:vi.fn(),onAlarm:{addListener:fn=>alarm=fn}}};
 vi.stubGlobal('chrome',api);await import('../background.js');
});
afterEach(()=>{vi.useRealTimers();vi.unstubAllGlobals();});
describe('Authorization and lifecycle',()=>{
 it('starts idle and registers periodic cleanup',async()=>{expect((await send('status')).session).toBeUndefined();expect(api.alarms.create).toHaveBeenCalledWith('privacy-retention',{periodInMinutes:1});});
 it('requires explicit consent before attaching',async()=>{expect((await start({consent:false})).error).toContain('consent');expect(api.debugger.attach).not.toHaveBeenCalled();});
 it('requires a web tab',async()=>{api.tabs.query.mockResolvedValue([{id:42,url:'chrome://extensions/'}]);expect((await start()).error).toContain('web page');expect(api.debugger.attach).not.toHaveBeenCalled();});
 it.each(['https://qa.example.test/path','https://qa.example.test/?token=x','https://qa.example.test/#a','https://user:pass@qa.example.test','file:///','not-a-url'])('rejects invalid origin %s',async origins=>{expect((await start({origins})).error).toBeTruthy();expect(api.debugger.attach).not.toHaveBeenCalled();});
 it('requires the current origin in the allowlist',async()=>{expect((await start({origins:'https://other.example.test'})).error).toContain('authorized');});
 it('limits authorized origins',async()=>{expect((await start({origins:[origin,...Array.from({length:10},(_,i)=>'https://host'+i+'.example.test')].join(',')})).error).toContain('Maximum 10');});
 it('rejects invalid retention',async()=>{expect((await start({retention:1})).error).toContain('Invalid retention');});
 it('attaches and enables network and runtime',async()=>{expect((await start()).session).toMatchObject({active:true,tabId:42,origins:[origin],retention:15,events:[]});expect(api.debugger.attach).toHaveBeenCalledWith(tab,'1.3');expect(api.debugger.sendCommand).toHaveBeenCalledWith(tab,'Network.enable',{maxPostDataSize:262144});expect(api.debugger.sendCommand).toHaveBeenCalledWith(tab,'Runtime.enable');});
 it('rejects a duplicate start and clearing while active',async()=>{await start();expect((await start()).error).toContain('Stop the current');expect((await send('clear')).error).toContain('Stop recording');});
 it('stops, detaches and clears the session',async()=>{await start();expect((await send('stop')).session.active).toBe(false);expect(api.debugger.detach).toHaveBeenCalledWith(tab);expect((await send('clear')).session).toBeNull();expect(store.session).toBeUndefined();});
 it('detaches if CDP initialization fails',async()=>{api.debugger.sendCommand.mockRejectedValueOnce(new Error('CDP denied'));expect((await start()).error).toBe('CDP denied');expect(api.debugger.detach).toHaveBeenCalledWith(tab);expect(store.session).toBeUndefined();});
 it('handles debugger disconnection',async()=>{await start();detach(tab);expect((await send('status')).session).toMatchObject({active:false,detachReason:'Debugger disconnected'});});
 it('stops after navigating outside authorized origins',async()=>{await start();updated(42,{url:'https://other.example.test/'});expect((await send('status')).session).toMatchObject({active:false,detachReason:'Navigation outside authorized origins'});expect(api.debugger.detach).toHaveBeenCalledWith(tab);});
 it('keeps capture on authorized navigation',async()=>{await start();updated(42,{url:origin+'/next'});expect((await send('status')).session.active).toBe(true);});
});
describe('Capture and retention',()=>{
 it('captures original headers, payload, response and timing',async()=>{await start();request();response();finish();expect(await captured()).toEqual([expect.objectContaining({type:'network',httpMethod:'POST',status:201,durationMs:125,requestHeaders:{Authorization:'Bearer synthetic'},payload:{state:'captured',raw:'{"name":"demo"}',base64Encoded:false},response:{state:'captured',raw:'{"ok":true}',base64Encoded:false}})]);});
 it('ignores requests from other tabs, origins and resource types',async()=>{await start();event({tabId:99},'Network.requestWillBeSent',{requestId:'r1',type:'Fetch',request:{url:origin}});request({type:'Document'});response();finish();request({request:{url:'https://other.example.test/a'}});response();finish();expect(await captured()).toEqual([]);});
 it('drops responses redirected outside the allowlist',async()=>{await start();request();response({response:{url:'https://other.example.test/',status:200}});finish();expect(await captured()).toEqual([]);});
 it('records a failed network request',async()=>{await start();request();event(tab,'Network.loadingFailed',{requestId:'r1',type:'Fetch',timestamp:10.5});expect(await captured()).toEqual([expect.objectContaining({type:'network-error',durationMs:500,response:{state:'unavailable: failed request'}})]);});
 it('omits oversized bodies instead of masking them',async()=>{await start();request({request:{method:'POST',url:origin+'/api',hasPostData:true,postData:'x'.repeat(262145)}});response();api.debugger.sendCommand.mockResolvedValueOnce({body:'y'.repeat(262145)});finish();expect((await captured())[0]).toMatchObject({payload:{state:'omitted: size limit'},response:{state:'omitted: size limit'}});});
 it('handles an unavailable response body',async()=>{await start();request();response();api.debugger.sendCommand.mockRejectedValueOnce(new Error('No body'));finish();expect((await captured())[0].response).toEqual({state:'unavailable'});});
 it('records console and exceptions only for allowed origins',async()=>{await start();event(tab,'Runtime.consoleAPICalled',{type:'error',stackTrace:{callFrames:[{url:origin+'/app.js'}]},args:[{value:'synthetic failure'}]});event(tab,'Runtime.exceptionThrown',{exceptionDetails:{url:origin+'/app.js',text:'error'}});event(tab,'Runtime.exceptionThrown',{exceptionDetails:{url:'https://other.example.test/app.js'}});expect((await captured()).map(e=>e.type)).toEqual(['console','exception']);});
 it('prunes expired events on status',async()=>{await start({retention:5});request();response();finish();expect(await captured()).toHaveLength(1);vi.advanceTimersByTime(300001);expect(await captured()).toEqual([]);});
 it('prunes expired events from the alarm',async()=>{await start({retention:5});request();response();finish();await captured();vi.advanceTimersByTime(300001);alarm({name:'privacy-retention'});await send('status');expect(store.session.events).toEqual([]);});
 it('keeps at most 1,000 events',async()=>{await start();store.session.events=Array.from({length:1000},(_,i)=>({time:Date.now(),type:'console',i}));request();response();finish();const events=await captured();expect(events).toHaveLength(1000);expect(events[0].i).toBe(1);});
 it('enforces the serialized session size limit',async()=>{await start();store.session.events=Array.from({length:10},()=>({time:Date.now(),type:'console',data:'x'.repeat(150000)}));request();response();finish();expect(JSON.stringify(await captured()).length).toBeLessThanOrEqual(1500000);});
});

describe('Recording indicator and recovery',()=>{
 it('sets REC when starting and clears it when stopping',async()=>{await start();expect(api.action.setBadgeText).toHaveBeenLastCalledWith({text:'REC'});await send('stop');expect(api.action.setBadgeText).toHaveBeenLastCalledWith({text:''});});
 it('does not leave an interrupted session marked active after worker restart',async()=>{store.session={tabId:42,active:true,events:[],origins:[origin],retention:15};const r=await send('status');expect(r.session.active).toBe(false);expect(r.session.detachReason).toContain('interrupted');expect(api.debugger.detach).toHaveBeenCalledWith(tab);});
 it('rejects unknown commands',async()=>{expect((await send('unexpected')).error).toContain('Unknown action');});
});
