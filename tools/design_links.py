"""Reapply site links after regenerating a snapshot from the benchmark repository."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
LINK = '<a href="design.html">任务设计</a>'
ASSET = '<script src="task-design.js"></script>'

def update(name, s):
    if 'class="site-nav"' in s:
        if name == 'evaluation' and LINK not in s:
            s=s.replace('<h1>任务与判分</h1>', '<h1>任务与判分</h1>'+LINK)
        elif name=='monitor' and LINK not in s:
            s=s.replace('<div class="views">','<div class="views">'+LINK)
    elif LINK not in s:
        marker='<b>判分与难度</b>' if name=='evaluation' else '<a href="evaluation.html">'
        assert marker in s, name
        s=s.replace(marker,LINK+marker,1)
    if name=='evaluation' and ASSET not in s:
        s=s.replace('<script type="application/json" id="guide">',ASSET+'\n<script type="application/json" id="guide">')
        s=s.replace('1.5fr 1.2fr 1fr 1fr auto','1.5fr 1fr 1.2fr 1fr 1fr auto')
        s=s.replace('<select id="family"', '<select id="kind" aria-label="任务结构"><option value="">全部任务结构</option></select>\n<select id="family"')
        s=s.replace("let mode='全部';","""let mode='全部';
const taxonomy=window.taskDesign;
if(taxonomy){
 for(const [k,label] of Object.entries(taxonomy.types))$('kind').add(new Option(k+' · '+label,k));
 if(Object.hasOwn(taxonomy.types,params.get('kind')))$('kind').value=params.get('kind');
}else $('kind').disabled=true;""")
        s=s.replace('&&modes[mode](r)',"&&modes[mode](r)&&(!$('kind').value||taxonomy.tasks[r.id]?.kind===$('kind').value)")
        s=s.replace("add(title,'small',r.id);","""add(title,'small',r.id);
  const kind=taxonomy?.tasks[r.id]?.kind;
  if(kind)link(title,kind+' · '+taxonomy.types[kind]+' ↗','design.html?example='+kind+'&query='+encodeURIComponent(r.id)+'#directory');""")
        s=s.replace("['family','track','design']", "['kind','family','track','design']").replace("['q','family','track','design']", "['q','kind','family','track','design']")
        assert 'taxonomy.tasks[r.id]' in s and 'id="kind"' in s
    if name in ('index','games') and ASSET not in s:
        s=s.replace('<script type="application/json" id="snapshot">',ASSET+'\n<script type="application/json" id="snapshot">')
        s=s.replace('const byRecord=new Map',"""const designs=new Map(Object.entries(window.taskDesign?.games||{}).filter(([,d])=>d.gid).map(([name,d])=>[d.gid,{name,...d}]));
const structures=new Map(Object.entries(window.taskDesign?.tasks||{}).map(([id,t])=>[t.legacy||id,t.kind]));
const byRecord=new Map""")
        s=s.replace(' for(const level of g.levels){',""" const spec=designs.get(g.gid);
 if(spec){
  const route=el("a",spec.primary+" · "+window.taskDesign.types[spec.primary]+"　查看任务设计 ↗");
  route.href="design.html?example="+spec.primary+"&source="+encodeURIComponent("游戏")+"&query="+encodeURIComponent(spec.name)+"#directory";
  block.append(route,el("p","开发方向 · "+spec.plan));
 }
 for(const level of g.levels){""")
        s=s.replace('row.append(el("b",level.title)', 'row.append(el("b",(structures.get(level.source||level.id)?structures.get(level.source||level.id)+" · ":"")+level.title)')
        s=s.replace('const heading=el("small",g.category+', 'const heading=el("small",(designs.has(g.gid)?designs.get(g.gid).primary+" · ":"")+g.category+')
        s=s.replace('<p id="galleryStatus"', '<p><a href="design.html#directory">按 Level、Match、Mission、Skill 查任务 ↗</a>　卡片标注游戏主类型，点开可看每题的结构。</p>\n<p id="galleryStatus"')
        assert 'const designs=' in s and 'spec.primary' in s
    return s

if __name__=='__main__':
    for name in ['evaluation','index','games','tasks','monitor','native-v4','coverage']:
        page=ROOT/(name+'.html')
        old=page.read_text()
        new=update(name,old)
        if '--check' in sys.argv:
            assert old==new,name
        elif old!=new:
            page.write_text(new)
