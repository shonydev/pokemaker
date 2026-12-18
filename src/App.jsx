import { useEffect, useMemo, useState } from 'react';
import MapEditor from './MapEditor.jsx';
import { Plus, Search, Grid2X2, Map, FolderOpen, Settings2, Sparkles, ArrowUpRight, X, Trees, Waves, Mountain, Clock3, MoreHorizontal, Gamepad2, ChevronRight, Download } from 'lucide-react';

const STORAGE_KEY = 'pokemaker.projects.v1';

const templates = [
  { id: 'starter-town', name: 'Pueblo inicial', type: 'Pueblo', description: 'Un comienzo tranquilo entre árboles, caminos y pequeñas casas.', size: '40 × 30', icon: Trees, tone: 'mint', tags: ['Pradera', 'Casas', 'Plaza'] },
  { id: 'coastal-town', name: 'Ciudad costera', type: 'Ciudad', description: 'Un pueblo abierto al mar, con muelle, playa y paseo costero.', size: '48 × 36', icon: Waves, tone: 'blue', tags: ['Costa', 'Puerto', 'Agua'] },
  { id: 'mountain-village', name: 'Pueblo de montaña', type: 'Pueblo', description: 'Senderos elevados, rocas, cuevas y rincones escondidos.', size: '40 × 36', icon: Mountain, tone: 'stone', tags: ['Montaña', 'Cueva', 'Roca'] },
  { id: 'blank', name: 'Lienzo vacío', type: 'Personalizado', description: 'Empezá desde cero y diseñá tu propio mundo.', size: '40 × 30', icon: Grid2X2, tone: 'violet', tags: ['Desde cero', 'Libre'] },
];

const starterProjects = [];

function readProjects() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch { return []; }
}

function dateLabel(value) {
  return new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value));
}

function App() {
  const [projects, setProjects] = useState(readProjects);
  const [modalOpen, setModalOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('Todos');
  const [form, setForm] = useState({ name: '', region: '', template: 'starter-town', description: '' });
  const [notice, setNotice] = useState('');
  const [installPrompt, setInstallPrompt] = useState(null);
  const [activeProject, setActiveProject] = useState(null);

  useEffect(() => {
    const handleInstallPrompt = event => { event.preventDefault(); setInstallPrompt(event); };
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
  }, []);

  async function installApp() {
    if (!installPrompt) {
      setNotice(/iPhone|iPad|iPod/.test(navigator.userAgent) ? 'En Safari: tocá Compartir y elegí “Agregar a pantalla de inicio”.' : 'Abrí el menú del navegador y elegí “Instalar PokéMaker” o “Agregar a pantalla de inicio”.');
      return;
    }
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(projects)); }, [projects]);

  const filteredProjects = useMemo(() => projects.filter(project => {
    const matchesQuery = (project.name + ' ' + (project.region || '')).toLowerCase().includes(query.toLowerCase());
    const matchesFilter = activeFilter === 'Todos' || (activeFilter === 'Pueblos' ? project.kind === 'Pueblo' : activeFilter === 'Ciudades' ? project.kind === 'Ciudad' : project.templateId === 'blank');
    return matchesQuery && matchesFilter;
  }), [projects, query, activeFilter]);

  function createProject(event) {
    event.preventDefault();
    if (!form.name.trim()) return;
    const template = templates.find(item => item.id === form.template) || templates[0];
    const project = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      name: form.name.trim(),
      region: form.region.trim(),
      description: form.description.trim(),
      templateId: template.id,
      templateName: template.name,
      kind: template.type === 'Ciudad' ? 'Ciudad' : 'Pueblo',
      width: Number(template.size.split(' × ')[0]),
      height: Number(template.size.split(' × ')[1]),
      tileSize: 16,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'Borrador',
    };
    setProjects(current => [project, ...current]);
    setForm({ name: '', region: '', template: 'starter-town', description: '' });
    setModalOpen(false);
    setNotice('Proyecto creado y guardado en este dispositivo.');
    window.setTimeout(() => setNotice(''), 3200);
  }

  function deleteProject(id) {
    if (!window.confirm('¿Querés eliminar este proyecto? Esta acción no se puede deshacer.')) return;
    setProjects(current => current.filter(project => project.id !== id));
  }

  const selectedTemplate = templates.find(item => item.id === form.template) || templates[0];
  if (activeProject) return <MapEditor project={activeProject} onBack={() => setActiveProject(null)} />;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="PokéMaker inicio">
          <span className="brand-mark"><Gamepad2 size={22} /></span>
          <span>Poké<span>Maker</span><small>WORLD STUDIO</small></span>
        </a>
        <div className="side-label">ESPACIO DE TRABAJO</div>
        <button className="nav-item active"><FolderOpen size={18} /> Mis proyectos <span className="nav-count">{projects.length}</span></button>
        <button className="nav-item" onClick={() => setNotice('La biblioteca de tilesets llega en el próximo módulo.')}><Grid2X2 size={18} /> Biblioteca de tiles</button>
        <button className="nav-item" onClick={() => setNotice('El editor de mapas se habilitará después de crear el proyecto.')}><Map size={18} /> Mapas</button>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="help-icon"><Sparkles size={16}/></span><strong>Tu mundo, tus reglas.</strong><p>Creá el escenario de tu próxima aventura, tile por tile.</p></div>
          <button className="nav-item muted" onClick={() => setNotice('Configuración general próximamente.')}><Settings2 size={18} /> Configuración</button>
          <div className="profile"><div className="avatar">S</div><div><strong>Entrenador</strong><small>Espacio personal</small></div><MoreHorizontal size={18}/></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div className="breadcrumb">PokéMaker <ChevronRight size={14}/> <strong>Mis proyectos</strong></div><div className="topbar-right"><span className="status-dot"/> Guardado local activado <button className="install-btn" onClick={installApp}><Download size={15}/> Instalar app</button></div></header>
        <section className="welcome">
          <div><div className="eyebrow"><span/> GAME WORLD STUDIO</div><h1>Todos los mundos<br/><em>empiezan con una idea.</em></h1><p>Creá un proyecto para empezar a construir pueblos, ciudades y rutas para tu aventura.</p></div>
          <div className="welcome-art" aria-hidden="true"><div className="sun"/><div className="cloud cloud-one"/><div className="cloud cloud-two"/><div className="hill hill-back"/><div className="hill hill-front"/><div className="pixel-house"><div className="roof"/><div className="house-body"><i/><b/></div></div><div className="pixel-tree tree-one"/><div className="pixel-tree tree-two"/></div>
        </section>

        <section className="projects-section">
          <div className="section-heading"><div><div className="eyebrow muted-eyebrow">TU ESPACIO CREATIVO</div><h2>Mis proyectos <span>{projects.length}</span></h2></div><button className="primary-btn" onClick={() => setModalOpen(true)}><Plus size={18}/> Crear proyecto</button></div>
          <div className="toolbar"><div className="filters">{['Todos', 'Pueblos', 'Ciudades', 'Desde cero'].map(filter => <button key={filter} className={activeFilter === filter ? 'filter active-filter' : 'filter'} onClick={() => setActiveFilter(filter)}>{filter}</button>)}</div><label className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar proyecto..." /></label></div>

          {filteredProjects.length ? <div className="project-grid">{filteredProjects.map(project => {
            const template = templates.find(item => item.id === project.templateId) || templates[0];
            const Icon = template.icon;
            return <article className="project-card" key={project.id}>
              <div className={'project-preview ' + template.tone}><div className="preview-grid"/><div className="preview-stamp"><Icon size={17}/>{template.name}</div><div className="mini-landscape"><span/><i/><b/></div><button className="card-menu" title="Eliminar proyecto" onClick={() => deleteProject(project.id)}><MoreHorizontal size={19}/></button></div>
              <div className="project-info"><div className="project-title-row"><h3>{project.name}</h3><span className="draft-pill">Borrador</span></div><p>{project.region || 'Región sin definir'} · {project.width} × {project.height} tiles</p><div className="project-meta"><span><Clock3 size={14}/> {dateLabel(project.updatedAt)}</span><button onClick={() => setActiveProject(project)}>Abrir proyecto <ArrowUpRight size={15}/></button></div></div>
            </article>;
          })}</div> : <div className="empty-state"><div className="empty-icon"><Map size={25}/></div><h3>{projects.length ? 'No encontramos ese proyecto' : 'Todavía no hay mundos por acá'}</h3><p>{projects.length ? 'Probá con otro nombre o cambiá el filtro.' : 'Tu próxima aventura puede empezar con un pueblo pequeño. Elegí una plantilla y creá tu primer proyecto.'}</p>{!projects.length && <button className="primary-btn" onClick={() => setModalOpen(true)}><Plus size={18}/> Crear mi primer proyecto</button>}</div>}
        </section>
        <footer className="footer-note"><span>POKÉMAKER STUDIO</span><span>Una herramienta independiente para crear mundos pixel art.</span></footer>
      </main>

      {notice && <div className="toast"><Sparkles size={16}/>{notice}</div>}

      {modalOpen && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModalOpen(false); }}>
        <form className="create-modal" onSubmit={createProject}>
          <div className="modal-header"><div><div className="eyebrow">NUEVO MUNDO</div><h2>Crear proyecto</h2><p>Definí la base de tu próxima aventura.</p></div><button type="button" className="icon-btn" onClick={() => setModalOpen(false)} aria-label="Cerrar"><X size={20}/></button></div>
          <label className="field-label">Nombre del proyecto <span>OBLIGATORIO</span><input autoFocus required maxLength={40} placeholder="Ej. Las aventuras de Johto" value={form.name} onChange={e => setForm({...form, name:e.target.value})}/></label>
          <label className="field-label">Región <span>OPCIONAL</span><input maxLength={40} placeholder="Ej. Región de Auralia" value={form.region} onChange={e => setForm({...form, region:e.target.value})}/></label>
          <div className="field-label">Elegí una plantilla <span>SE PUEDE CAMBIAR DESPUÉS</span></div>
          <div className="template-options">{templates.map(item => {const Icon=item.icon;return <button type="button" key={item.id} className={'template-option '+(form.template===item.id?'selected':'')} onClick={()=>setForm({...form,template:item.id})}><span className={'template-icon '+item.tone}><Icon size={19}/></span><span className="template-copy"><strong>{item.name}</strong><small>{item.size} tiles · {item.type}</small></span><span className="radio-dot"/></button>;})}</div>
          <label className="field-label">Descripción <span>OPCIONAL</span><textarea rows="2" maxLength={160} placeholder="¿Qué historia va a suceder en este mundo?" value={form.description} onChange={e => setForm({...form,description:e.target.value})}/></label>
          <div className="modal-summary"><span className={'summary-icon '+selectedTemplate.tone}><selectedTemplate.icon size={18}/></span><div><strong>{selectedTemplate.name}</strong><small>Mapa inicial de {selectedTemplate.size} tiles · tiles de 16 × 16 px</small></div></div>
          <div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setModalOpen(false)}>Cancelar</button><button className="primary-btn" type="submit" disabled={!form.name.trim()}><Plus size={17}/> Crear proyecto</button></div>
        </form>
      </div>}
    </div>
  );
}

export default App;
