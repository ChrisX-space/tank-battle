from pathlib import Path
import os
os.chdir(Path(__file__).parent)
code='\n'.join(Path('src/'+n+'.js').read_text() for n in ['collision','storage','effects','impact','renderer','steel','basin','campaign','game'])
html=Path('src/shell.html').read_text().replace('<!--ENGINE-->','<script>'+'/* '+Path('vendor/LICENSE').read_text()+' */'+Path('vendor/three.min.js').read_text()+'</script>').replace('<!--APP-->','<script>'+code+'</script>')
Path('星铸装甲3D-钢铁博弈战役版.html').write_text(html)
Path('index.html').write_text(html)
