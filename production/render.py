from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import json, subprocess as sp, tempfile, wave, os
root=Path(__file__).resolve().parents[1]
def stamp(seconds):
 n=round(seconds*1000)
 return f'00:{n//60000:02}:{n//1000%60:02}.{n%1000:03}'
def ff(*args):
 sp.run(['ffmpeg','-loglevel','error','-threads','1','-y',*args],check=True)
def font(size):
 return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',size)
with tempfile.TemporaryDirectory() as tmp:
 os.chdir(tmp)
 for i,(title,scenes) in enumerate(json.loads((root/'backend/study/films.json').read_text(encoding='utf-8'))['cloud']):
  out=str(root/'public/media/cloud')+str(i)
  subs='WEBVTT\n\n'
  clock=0
  clips=[]
  for j,(*nodes,voice) in enumerate(scenes):
   im=Image.new('RGB',(960,540),'#0c1834')
   d=ImageDraw.Draw(im)
   d.text((56,44),f'TECHCURIOUSMINDS    /    CLOUD     0{i+1}     •     0{j+1} OF 06',font=font(20),fill='#61e5d3')
   d.text((54,102),title,font=font(43),fill='white')
   d.line((160,275,800,275),fill='#85baff',width=4)
   for k,label in enumerate(nodes):
    x=180+300*k
    d.rounded_rectangle((x-125,215,x+125,335),20,fill=['#21499c','#483895','#116563'][k])
    d.text((x,275),label,font=font(26),anchor='mm',fill='white')
    if k:d.polygon([(x-130,275),(x-144,264),(x-144,286)],fill='#85baff')
   d.line((55,380,55+140*(j+1),380),fill='#61e5d3',width=6)
   im.save('scene.png')
   if not j: im.save(out+'.png')
   audio=b''
   import re
   for line in re.split(r'(?<=[.?]) ',voice):
    Path('voice.txt').write_text(line)
    ff('-f','lavfi','-i','flite=textfile=voice.txt:voice=slt','-ar','16000','s.wav')
    with wave.open('s.wav') as w: chunk=w.readframes(w.getnframes())
    start=clock+len(audio)/32000
    audio+=chunk
    subs+=f'{stamp(start)} --> {stamp(clock+len(audio)/32000)}\n{line}\n\n'
   frames=(len(audio)+15999)//16000+1
   with wave.open('a.wav','wb') as w:
    w.setparams((1,2,16000,0,'NONE',''))
    w.writeframes(audio.ljust(frames*16000,b'\0'))
   clock+=frames/2
   ff('-loop','1','-framerate','2','-i','scene.png','-i','a.wav','-t',str(frames/2),'-pix_fmt','yuv420p','-c:v','libvpx-vp9','-threads','2','-speed','5','-crf','30','-b:v','0','-c:a','libopus','-b:a','18k',f'{j}.webm')
   clips.append(f"file '{j}.webm'")
  Path('clips').write_text('\n'.join(clips))
  ff('-f','concat','-i','clips','-c','copy',out+'.webm')
  Path(out+'.vtt').write_text(subs)
  print(out,clock,flush=True)
