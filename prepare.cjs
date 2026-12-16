// Run from the project directory with Node, ffprobe and ffmpeg on PATH.
// Source audio stays one level above the web project. Only dist/ is served.
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const dir=path.join(__dirname,'dist');
const inputs=[
 ['สร้างโลก',120,'สร้างโลก'],
 ['ซาตานล่อลวง',90,'ซาตานล่อลวง'],
 ['มนุษย์ตกในความบาป',60,'Anakin’s Betrayal'],
 ['ความทุกข์เข้าสู่โลก',60,'Dream Is Collapsing'],
 ['ปัญหานักเรียน',60,'Fly'],
 ['ปัญหาคนทำงาน',60,'Experience'],
 ['ปัญหาเที่ยวเตร่ เสพติด',60,'ปัญหาเที่ยวเตร่ เสพติด'],
 ['ปัญหาฉ้อโกง',60,'The Imitation Game'],
 ['ปัญหาครอบครัว',60,'On the Nature of Daylight'],
 ['ป่วย ตาย',60,'All Gone (No Escape)'],
 ['พระเยซูมาเกิด',120,'พระเยซูมาเกิด','พระเยซูมาเกิด-new'],
 ['ช่วงเต้น',277,'Above All','เพลงเต้น Above all']
];
const probe=file=>JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','a:0','-show_entries','stream=codec_name:format=duration','-of','json',file],{encoding:'utf8'}));
fs.mkdirSync(path.join(dir,'audio'),{recursive:true});
const tracks=inputs.map(([scene,seconds,title,base=scene],i)=>{
 const id=i+1;
 const file=path.join(__dirname,'..',base+'.mp3');
 const src='audio/'+String(id).padStart(2,'0')+'.mp3';
 const out=path.join(dir,src);
 if(!fs.existsSync(file)){
  if(title||fs.existsSync(out))throw Error('Missing audio: '+base);
  return {id,scene,seconds};
 }
 const input=probe(file);
 const codec=input.streams[0].codec_name==='mp3'?['-c:a','copy']:['-c:a','libmp3lame','-q:a','2'];
 execFileSync('ffmpeg',['-v','error','-y','-i',file,'-map','0:a:0','-map_metadata','-1','-vn',...codec,out]);
 const result=probe(out),duration=Number(result.format.duration);
 if(result.streams[0].codec_name!=='mp3'||!duration||Math.abs(duration-Number(input.format.duration))>0.25)throw Error('Audio validation failed for '+base);
 console.log(id,scene,Math.round(duration));
 return {id,scene,seconds,title:title||scene,src,duration:Math.round(duration)};
});
fs.writeFileSync(path.join(dir,'tracks.js'),'window.TRACKS = '+JSON.stringify(tracks,null,2)+';\n');
