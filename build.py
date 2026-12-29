"""Turns the readable source into the small copy that players download: python3 build.py SRC OUT TAG"""
import sys,re,os,shutil,subprocess,gzip
src,out,tag=sys.argv[1:4];E=os.environ.get('MD_TOOLS','/tmp/esb')# a folder where `npm i three@0.160.0 esbuild terser` was run
if os.path.isdir(out):shutil.rmtree(out)
shutil.copytree(src,out,ignore=shutil.ignore_patterns('*prompt.md','*.py','__pycache__','README.md'))
h=open(src+'/index.html').read();files=re.findall(r'<script src="(js/[^"?]+)[^"]*"></script>\n?',h)
code={f:open(f'{src}/{f}').read() for f in files}
# only the parts of three.js that the game names
names=sorted({n for f in files+['js/starters/'+x for x in os.listdir(src+'/js/starters')] if 'three.min' not in f for n in re.findall(r'\bTHREE\.([A-Za-z_]\w*)',open(f'{src}/{f}').read())})
ent=E+'/entry.js';open(ent,'w').write('import{'+','.join(names)+"}from'three';window.THREE={"+','.join(names)+'};')
r=subprocess.run([E+'/node_modules/.bin/esbuild',ent,'--bundle','--minify','--format=iife','--target=es2020','--legal-comments=none','--outfile='+E+'/three.js'],cwd=E,capture_output=True,text=True);print(r.stderr[-600:])
three='/* three.js r160, (c) 2010-2023 three.js authors, MIT License */\n'+open(E+'/three.js').read()
lic=re.search(r'/\* Car body data.*?\*/',code['js/carmodel.js'],re.S).group(0)
game="'use strict';\n"+'\n'.join(c for f,c in code.items() if 'three.min' not in f)
open(E+'/g.js','w').write(game)
subprocess.run([E+'/node_modules/.bin/terser',E+'/g.js','-c','passes=2,toplevel=false','-m','--ecma','2020','-o',E+'/g.min.js'],check=True)
os.makedirs(out+'/js',exist_ok=True)
for f in files:os.remove(f'{out}/{f}')
g=open(E+'/g.min.js').read()
open(out+'/js/three.js','w').write(three);open(out+'/js/game.js','w').write(lic+'\n'+g)
for x in os.listdir(out+'/js/starters'):
    p=f'{out}/js/starters/{x}'
i=h.index('<script src="js/three.min.js');j=h.index('</script>',h.index('src="js/game.js'))+9
h=h[:i]+f'<script src="js/three.js?v={tag}" defer></script>\n<script src="js/game.js?v={tag}" defer></script>'+h[j:]
h=h.replace('<link rel="preconnect"',f'<link rel="preload" as="script" href="js/game.js?v={tag}">\n<link rel="preconnect"',1)
open(out+'/index.html','w').write(h)
gz=lambda p:len(gzip.compress(open(p,'rb').read(),6))
print('three',len(three),gz(out+'/js/three.js'),'game',len(g),gz(out+'/js/game.js'),'before',sum(map(len,code.values())),gz(src+'/js/three.min.js')+sum(len(gzip.compress(c.encode(),6)) for f,c in code.items() if 'three.min' not in f),'names',len(names))
