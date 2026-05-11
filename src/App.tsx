import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Settings2, 
  BookOpen, 
  MoveRight, 
  RefreshCcw, 
  ChevronRight, 
  Info,
  Maximize2,
  Minimize2,
  Calculator
} from 'lucide-react';

// --- Components ---

interface LatexProps {
  formula: string;
  displayMode?: boolean;
  className?: string;
}

const Latex = ({ formula, displayMode = false, className = "" }: LatexProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current && (window as any).katex) {
      (window as any).katex.render(formula, containerRef.current, {
        throwOnError: false,
        displayMode: displayMode
      });
    }
  }, [formula, displayMode]);

  return <div ref={containerRef} className={className} />;
};

// --- Main App ---

export default function App() {
  // Variables (Inputs)
  const [forceP, setForceP] = useState(100);
  const [angleBeam, setAngleBeam] = useState(25);
  const [angleBeta, setAngleBeta] = useState(80);
  const [distAB, setDistAB] = useState(150);
  const [distBC, setDistBC] = useState(250);
  
  // UI State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'problem' | 'math' | 'steps'>('problem');
  const [viewMode, setViewMode] = useState<'interactive' | 'dcl'>('interactive');

  // Calculations
  const results = useMemo(() => {
    const alphaRad = (angleBeam * Math.PI) / 180;
    const betaRad = (angleBeta * Math.PI) / 180;
    const distAC = distAB + distBC;

    // Moment about A: Sum M_A = 0
    // R_B * distAB - P * distAC * sin(alpha + beta) = 0
    // (Wait, checking direction: P points down-right, creates CW moment. R_B points up-left perpendicular, CCW)
    // Moment(P) = -P * distAC * sin(alpha + beta)
    // Moment(RB) = RB * distAB
    const sinSum = Math.sin(alphaRad + betaRad);
    const rb = (forceP * distAC * sinSum) / distAB;

    // Force Components
    // RB is at angle (alpha + 90) = 115 deg
    const rbx = rb * Math.cos(alphaRad + Math.PI / 2);
    const rby = rb * Math.sin(alphaRad + Math.PI / 2);

    // P is at angle -beta (downwards)
    const px = forceP * Math.cos(betaRad);
    const py = -forceP * Math.sin(betaRad);

    // Sum Fx = 0 => Ax + RBx + Px = 0
    const ax = -(rbx + px);
    // Sum Fy = 0 => Ay + RBy + Py = 0
    const ay = -(rby + py);

    const ra = Math.sqrt(ax * ax + ay * ay);
    const thetaA = (Math.atan2(ay, ax) * 180) / Math.PI;

    return {
      rb,
      ax,
      ay,
      ra,
      thetaA,
      distAC,
      sinSum
    };
  }, [forceP, angleBeam, angleBeta, distAB, distBC]);

  const resetValues = () => {
    setForceP(100);
    setAngleBeam(25);
    setAngleBeta(80);
    setDistAB(150);
    setDistBC(250);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-indigo-100 flex flex-col md:flex-row overflow-hidden">
      
      {/* Sidebar - Controls */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 320 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="bg-white border-r border-slate-200 flex-shrink-0 flex flex-col overflow-hidden"
      >
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-indigo-600" />
            <span className="font-semibold text-slate-700">Variables Técnicas</span>
          </div>
          <button 
            onClick={resetValues}
            className="p-1.5 hover:bg-slate-200 rounded-md transition-colors text-slate-500"
            title="Reiniciar"
          >
            <RefreshCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Geometría */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Geometría del Sistema</h3>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label className="text-slate-600">Distancia AB (mm)</label>
                <span className="font-mono text-indigo-600 font-medium">{distAB}</span>
              </div>
              <input 
                type="range" min="50" max="300" step="10"
                value={distAB} onChange={(e) => setDistAB(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label className="text-slate-600">Distancia BC (mm)</label>
                <span className="font-mono text-indigo-600 font-medium">{distBC}</span>
              </div>
              <input 
                type="range" min="50" max="400" step="10"
                value={distBC} onChange={(e) => setDistBC(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label className="text-slate-600">Ángulo de Viga (α°)</label>
                <span className="font-mono text-indigo-600 font-medium">{angleBeam}°</span>
              </div>
              <input 
                type="range" min="0" max="60" step="1"
                value={angleBeam} onChange={(e) => setAngleBeam(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
          </section>

          {/* Carga */}
          <section className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Condiciones de Carga</h3>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label className="text-slate-600">Fuerza P (N)</label>
                <span className="font-mono text-indigo-600 font-medium">{forceP}</span>
              </div>
              <input 
                type="range" min="0" max="500" step="10"
                value={forceP} onChange={(e) => setForceP(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label className="text-slate-600">Ángulo de Carga (β°)</label>
                <span className="font-mono text-indigo-600 font-medium">{angleBeta}°</span>
              </div>
              <input 
                type="range" min="0" max="180" step="1"
                value={angleBeta} onChange={(e) => setAngleBeta(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
          </section>

          <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 flex gap-3 text-sm text-indigo-700">
            <Info className="w-5 h-5 flex-shrink-0" />
            <p>Ajuste las variables para ver cómo cambian las reacciones en tiempo real.</p>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen relative bg-white">
        
        {/* Toggle Sidebar Button (Float) */}
        {!isSidebarOpen && (
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="absolute top-6 left-6 z-50 p-2.5 bg-white border border-slate-200 rounded-full shadow-lg hover:bg-slate-50 transition-all"
          >
            <Settings2 className="w-5 h-5 text-indigo-600" />
          </button>
        )}

        {/* Header */}
        <header className="px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-40">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="w-4 h-4 text-rose-500" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Mecánica Vectorial para Ingenieros</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Problema 4.82 <span className="font-normal text-slate-400">— Estática de Beer & Johnston</span></h1>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-lg">
            {(['problem', 'math', 'steps'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 text-sm font-medium transition-all rounded-md ${
                  activeTab === tab 
                    ? 'bg-white shadow-sm text-indigo-600' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab === 'problem' ? 'Visualización' : tab === 'math' ? 'Fundamento' : 'Resolución'}
              </button>
            ))}
          </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          
          {/* Left: Visualization (SVG) */}
          <div className="flex-1 relative bg-slate-50 overflow-hidden flex flex-col border-r border-slate-100">
            {/* View Mode Toggle */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-30 bg-white/90 backdrop-blur border border-slate-200 rounded-full p-1 flex shadow-sm">
               <button 
                 onClick={() => setViewMode('interactive')}
                 className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-full transition-all ${viewMode === 'interactive' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
               >
                 Esquema Técnico
               </button>
               <button 
                 onClick={() => setViewMode('dcl')}
                 className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-full transition-all ${viewMode === 'dcl' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
               >
                 Diagrama (DCL)
               </button>
            </div>

            <div className="flex-1 relative flex items-center justify-center">
              <div className="absolute top-4 left-4 p-4 border border-slate-200 rounded-xl bg-white/90 backdrop-blur shadow-sm z-10 w-48 space-y-2">
                 <h4 className="text-[10px] uppercase tracking-widest text-slate-400 font-bold border-b border-slate-100 pb-1">Análisis de Reacciones</h4>
                 <div>
                    <p className="text-[10px] text-slate-500">Reacción en B (R_B):</p>
                    <p className="text-sm font-mono font-bold text-rose-600">{results.rb.toFixed(2)} N</p>
                 </div>
                 <div>
                    <p className="text-[10px] text-slate-500">Reacción en A (Resultante):</p>
                    <p className="text-sm font-mono font-bold text-indigo-600">{results.ra.toFixed(2)} N</p>
                    <p className="text-[10px] font-medium text-slate-400">Ang: {results.thetaA.toFixed(1)}°</p>
                 </div>
              </div>

              <svg 
                viewBox="-50 -350 700 500" 
                className="w-full h-full max-w-4xl drop-shadow-2xl transition-all duration-700 ease-out"
                style={{ padding: '2rem' }}
              >
                {/* Background Grid Pattern (Technical Look) */}
                <defs>
                   <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E2E8F0" strokeWidth="0.5"/>
                   </pattern>
                </defs>
                <rect x="-500" y="-1000" width="2000" height="2000" fill="url(#grid)" />

                {/* Ground Line */}
                <line x1="-100" y1="10" x2="600" y2="10" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="2 2" />

                {/* Ground at A */}
                {viewMode === 'interactive' && (
                  <>
                    <rect x="-25" y="-5" width="50" height="15" fill="#94A3B8" rx="2" />
                    <line x1="-30" y1="10" x2="30" y2="10" stroke="#475569" strokeWidth="2" />
                    {/* Hatching for ground */}
                    {[...Array(6)].map((_, i) => (
                      <line key={i} x1={-30 + i*10} y1="10" x2={-35 + i*10} y2="20" stroke="#94A3B8" strokeWidth="1" />
                    ))}
                  </>
                )}
                
                {/* Beam AB-BC */}
                <g transform={`rotate(${-angleBeam}, 0, 0)`}>
                  {/* Reference Line (Horizontal) - Only in interactive */}
                  {viewMode === 'interactive' && (
                    <line x1="0" y1="0" x2="550" y2="0" stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1" />
                  )}
                  
                  {/* The Beam Body */}
                  <rect 
                    x="0" y="-10" 
                    width={distAB + distBC} height="20" 
                    fill="url(#beamGradient)" 
                    stroke="#334155" strokeWidth="2.5"
                    rx="2"
                  />
                  {/* Center Line of the beam */}
                  <line x1="0" y1="0" x2={distAB + distBC} y2="0" stroke="#94A3B8" strokeWidth="0.5" strokeDasharray="2 2" />

                  {/* Point A (Pin) */}
                  <g>
                    {viewMode === 'interactive' && (
                      <path d="M -15 20 L 0 0 L 15 20 Z" fill="#E2E8F0" stroke="#334155" strokeWidth="2" />
                    )}
                    <circle cx="0" cy="0" r="10" fill="#FFF" stroke="#334155" strokeWidth="2" />
                    <circle cx="0" cy="0" r="3" fill="#334155" />
                    <text x="-35" y="-25" className="text-2xl font-black fill-slate-800" transform={`rotate(${angleBeam}, 0, 0)`}>A</text>
                  </g>

                  {/* Roller at B */}
                  <g transform={`translate(${distAB}, 0)`}>
                     {viewMode === 'interactive' && (
                       <g transform="translate(0, 20)">
                         <circle cx="0" cy="0" r="12" fill="#FFF" stroke="#334155" strokeWidth="2" />
                         <rect x="-20" y="12" width="40" height="8" fill="#94A3B8" rx="1" />
                         {/* Ground at B */}
                         <line x1="-25" y1="20" x2="25" y2="20" stroke="#475569" strokeWidth="1.5" />
                       </g>
                     )}
                     <circle cx="0" cy="0" r="6" fill="#334155" />
                     <text x="5" y="-30" className="text-2xl font-black fill-slate-800" transform={`rotate(${angleBeam}, 5, -30)`}>B</text>
                     
                     {/* Normal Reaction Force B (DCL Mode emphasizes this) */}
                     {(viewMode === 'dcl' || forceP > 0) && (
                       <motion.g 
                         initial={{ scaleY: 0 }}
                         animate={{ scaleY: 1 }}
                         transition={{ duration: 0.5 }}
                       >
                         <line x1="0" y1="-10" x2="0" y2="-120" stroke="#F43F5E" strokeWidth="4" markerEnd="url(#arrowhead-red)" />
                         <text x="20" y="-100" className="text-xl font-black fill-rose-600 italic tracking-tighter" transform={`rotate(${angleBeam}, 20, -100)`}>R_B</text>
                       </motion.g>
                     )}
                  </g>

                  {/* Point C (End) */}
                  <g transform={`translate(${distAB + distBC}, 0)`}>
                     <circle cx="0" cy="0" r="6" fill="#334155" />
                     <text x="15" y="-20" className="text-2xl font-black fill-slate-800" transform={`rotate(${angleBeam}, 15, -20)`}>C</text>
                     
                     {/* Load Force P */}
                     <g transform={`rotate(${angleBeam - angleBeta}, 0, 0)`}>
                       <line x1="10" y1="0" x2="150" y2="0" stroke="#4F46E5" strokeWidth="5" markerEnd="url(#arrowhead-blue)" />
                       <text x="160" y="8" className="text-2xl font-black fill-indigo-800" transform={`rotate(${-angleBeam + angleBeta}, 160, 8)`}>P = {forceP}N</text>
                     </g>

                     {/* Beta Angle Arc */}
                     {viewMode === 'interactive' && (
                       <g>
                         <line x1="0" y1="0" x2="80" y2="0" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
                         <path 
                           d={`M 60 0 A 60 60 0 0 1 ${60 * Math.cos((angleBeam - angleBeta) * Math.PI / 180)} ${60 * Math.sin((angleBeam - angleBeta) * Math.PI / 180)}`} 
                           fill="none" stroke="#64748B" strokeWidth="2"
                         />
                         <text x="70" y="15" className="text-lg font-bold fill-slate-500 italic" transform={`rotate(${angleBeam}, 70, 15)`}>β</text>
                       </g>
                     )}
                  </g>

                  {/* Dimension Lines (Textbook Style) */}
                  {viewMode === 'interactive' && (
                    <>
                      <g transform="translate(0, 60)">
                        <line x1="0" y1="-10" x2="0" y2="10" stroke="#94A3B8" strokeWidth="1" />
                        <line x1={distAB} y1="-10" x2={distAB} y2="10" stroke="#94A3B8" strokeWidth="1" />
                        <line x1="0" y1="0" x2={distAB} y2="0" stroke="#94A3B8" markerStart="url(#tick)" markerEnd="url(#tick)" />
                        <text x={distAB/2} y="-10" className="text-sm font-bold fill-slate-500" textAnchor="middle" transform={`rotate(${angleBeam}, ${distAB/2}, -10)`}>{distAB} mm</text>
                      </g>
                      <g transform={`translate(${distAB}, 60)`}>
                        <line x1={distBC} y1="-10" x2={distBC} y2="10" stroke="#94A3B8" strokeWidth="1" />
                        <line x1="0" y1="0" x2={distBC} y2="0" stroke="#94A3B8" markerStart="url(#tick)" markerEnd="url(#tick)" />
                        <text x={distBC/2} y="-10" className="text-sm font-bold fill-slate-500" textAnchor="middle" transform={`rotate(${angleBeam}, ${distBC/2}, -10)`}>{distBC} mm</text>
                      </g>
                    </>
                  )}
                </g>

                {/* Reaction Force A (Only in DCL Mode or always if preferred) */}
                <AnimatePresence>
                  {viewMode === 'dcl' && (
                    <motion.g 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      {/* X Component */}
                      <line x1="0" y1="0" x2={results.ax * 0.8} y2="0" stroke="#4F46E5" strokeWidth="3" markerEnd="url(#arrowhead-blue)" />
                      <text x={results.ax * 0.4} y="25" className="text-sm font-mono fill-indigo-600" textAnchor="middle">A_x</text>
                      
                      {/* Y Component */}
                      <line x1="0" y1="0" x2="0" y2={results.ay * 0.8} stroke="#4F46E5" strokeWidth="3" markerEnd="url(#arrowhead-blue)" />
                      <text x="-30" y={results.ay * 0.4} className="text-sm font-mono fill-indigo-600" textAnchor="middle">A_y</text>

                      {/* Resultant Ra */}
                      <line x1="0" y1="0" x2={results.ax * 0.8} y2={results.ay * 0.8} stroke="#10B981" strokeWidth="4" strokeDasharray="6 4" markerEnd="url(#arrowhead-green)" />
                      <text x={results.ax * 0.8 + 15} y={results.ay * 0.8} className="text-xl font-black fill-emerald-600 italic">R_A</text>
                    </motion.g>
                  )}
                </AnimatePresence>

                {/* Definitions */}
                <defs>
                  <linearGradient id="beamGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#CBD5E1" />
                    <stop offset="50%" stopColor="#94A3B8" />
                    <stop offset="100%" stopColor="#475569" />
                  </linearGradient>
                  <marker id="arrowhead-blue" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orientation="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="#4F46E5" />
                  </marker>
                  <marker id="arrowhead-red" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orientation="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="#F43F5E" />
                  </marker>
                  <marker id="arrowhead-green" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orientation="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="#10B981" />
                  </marker>
                  <marker id="tick" markerWidth="2" markerHeight="10" refX="1" refY="5" orientation="auto">
                    <line x1="1" y1="0" x2="1" y2="10" stroke="#94A3B8" strokeWidth="2" />
                  </marker>
                </defs>
              </svg>

              {/* Angle indicator for beam */}
              {viewMode === 'interactive' && (
                 <div className="absolute bottom-1/3 left-1/4 flex items-center gap-2 pointer-events-none">
                    <div className="w-16 h-[1px] bg-slate-300 border-t border-dashed border-slate-400" />
                    <span className="text-xs font-bold text-slate-400">α = {angleBeam}°</span>
                 </div>
              )}
            </div>

            {/* Bottom Scale Indicator */}
            <div className="px-6 py-3 bg-white border-t border-slate-100 flex justify-between items-center">
               <div className="flex items-center gap-2">
                  <div className="w-10 h-1 border-x border-b border-slate-400 flex items-center justify-center">
                    <div className="w-full h-[0.5px] bg-slate-400" />
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">10mm</span>
               </div>
               <span className="text-[9px] font-bold text-slate-300 flex items-center gap-1">
                 <Info className="w-3 h-3" /> MODO DE VISUALIZACIÓN: {viewMode === 'interactive' ? 'ESTRUCTURA' : 'DIAGRAMA DE CUERPO LIBRE'}
               </span>
            </div>
          </div>

          {/* Right: Technical Explanation / Math */}
          <div className="w-full lg:w-[450px] overflow-y-auto bg-white border-l border-slate-100 p-8 custom-scrollbar">
            <AnimatePresence mode="wait">
              {activeTab === 'problem' && (
                <motion.div 
                  key="prob"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl space-y-4">
                     <div className="flex items-center gap-2 text-indigo-400">
                        <Maximize2 className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Enunciado Técnico</span>
                     </div>
                     <p className="text-sm leading-relaxed text-slate-300">
                        Una viga ligera <strong className="text-white">AC</strong> está sujeta mediante un perno en <strong className="text-white">A</strong> 
                        y se apoya en un rodillo en <strong className="text-white">B</strong>. Una fuerza de <strong className="text-white">{forceP} N</strong> 
                        se aplica en el extremo <strong className="text-white">C</strong> formando un ángulo β con la horizontal.
                     </p>
                     <div className="pt-2 border-t border-slate-800 flex justify-between items-end">
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase font-bold">Consigna</p>
                          <p className="text-sm font-medium text-indigo-300">Determinar las reacciones en A y B.</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-slate-500 uppercase font-bold">Estado</p>
                          <p className="text-xs text-emerald-400 flex items-center gap-1 justify-end">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Equilibrio Estático
                          </p>
                        </div>
                     </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Identificación de Fuerzas</h4>
                    <ul className="space-y-3">
                      <li className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                        <div className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-[10px]">1</div>
                        <div>
                          <p className="text-sm font-semibold">Perno en A (Apoyo Fijo)</p>
                          <p className="text-xs text-slate-500">Restringe movimiento X e Y. Aporta dos incógnitas ($A_x$, $A_y$).</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                        <div className="w-6 h-6 rounded-full bg-rose-50 flex items-center justify-center text-rose-600 font-bold text-[10px]">2</div>
                        <div>
                          <p className="text-sm font-semibold">Rodillo en B (Apoyo Móvil)</p>
                          <p className="text-xs text-slate-500">La fuerza $R_B$ es perpendicular a la viga.</p>
                        </div>
                      </li>
                      <li className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-[10px]">3</div>
                        <div>
                          <p className="text-sm font-semibold">Carga Externa P</p>
                          <p className="text-xs text-slate-500">Fuerza descendente aplicada en C bajo ángulo $\beta$.</p>
                        </div>
                      </li>
                    </ul>
                  </div>
                </motion.div>
              )}

              {activeTab === 'math' && (
                <motion.div 
                  key="math"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <section className="space-y-4">
                    <h3 className="text-sm font-bold border-b border-rose-100 pb-2 flex items-center gap-2">
                       <Calculator className="w-4 h-4 text-rose-500" />
                       Ecuaciones de Equilibrio
                    </h3>
                    <div className="bg-slate-50 overflow-x-auto rounded-xl p-4 border border-slate-100 shadow-inner">
                      <Latex displayMode formula="\sum \vec{F} = 0 \quad \mathbf{\sum \vec{M}_A = 0}" />
                    </div>
                  </section>

                  <section className="space-y-4">
                    <h4 className="text-xs font-bold uppercase text-slate-400">Descomposición de P</h4>
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 font-mono text-sm space-y-2">
                      <Latex formula="P_x = P \cdot \cos(\beta)" />
                      <Latex formula="P_y = -P \cdot \sin(\beta)" />
                    </div>
                  </section>

                  <section className="space-y-4">
                    <h4 className="text-xs font-bold uppercase text-slate-400">Sumatoria de Momentos en A</h4>
                    <p className="text-xs text-slate-500 leading-relaxed italic">
                      "Para mayor eficiencia, calculamos el momento en el perno para eliminar las incógnitas de reacción en dicho punto."
                    </p>
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 font-mono text-sm space-y-2">
                      <Latex formula="\circlearrowleft + \sum M_A = 0" />
                      <Latex formula="R_B \cdot L_{AB} - P \cdot L_{AC} \cdot \sin(\alpha + \beta) = 0" />
                    </div>
                  </section>
                </motion.div>
              )}

              {activeTab === 'steps' && (
                <motion.div 
                  key="steps"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="space-y-4 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
                    
                    <div className="relative pl-10">
                      <div className="absolute left-0 top-0 w-6 h-6 rounded-full bg-white border-2 border-indigo-500 z-10 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-indigo-500" />
                      </div>
                      <h5 className="font-bold text-sm text-slate-800">1. Cálculo de Reacción en B</h5>
                      <p className="text-xs text-slate-500 my-2">Despejamos aplicando momentos en A:</p>
                      <div className="bg-indigo-50/50 p-3 rounded-lg text-xs font-mono mb-4 text-indigo-900 border border-indigo-100">
                        <p>R_B = (P · L_AC · sin(α+β)) / L_AB</p>
                        <p className="mt-1">R_B = ({forceP} · {results.distAC} · sin({angleBeam+angleBeta}°)) / {distAB}</p>
                        <p className="mt-2 text-rose-600 font-bold">R_B = {results.rb.toFixed(2)} N</p>
                      </div>
                    </div>

                    <div className="relative pl-10">
                      <div className="absolute left-0 top-0 w-6 h-6 rounded-full bg-white border-2 border-slate-200 z-10 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-slate-300" />
                      </div>
                      <h5 className="font-bold text-sm text-slate-800">2. Sumatoria de Fuerzas en X</h5>
                      <div className="bg-slate-50 p-3 rounded-lg text-xs font-mono my-2 border border-slate-100">
                        <p>A_x + R_Bx + P_x = 0</p>
                        <p>A_x = -(R_B·cos(α+90°) + P·cos(β))</p>
                        <p className="mt-2 text-indigo-600 font-bold">A_x = {results.ax.toFixed(2)} N</p>
                      </div>
                    </div>

                    <div className="relative pl-10">
                      <div className="absolute left-0 top-0 w-6 h-6 rounded-full bg-white border-2 border-slate-200 z-10 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-slate-300" />
                      </div>
                      <h5 className="font-bold text-sm text-slate-800">3. Sumatoria de Fuerzas en Y</h5>
                      <div className="bg-slate-50 p-3 rounded-lg text-xs font-mono my-2 border border-slate-100">
                        <p>A_y + R_By + P_y = 0</p>
                        <p>A_y = -(R_B·sin(α+90°) - P·sin(β))</p>
                        <p className="mt-2 text-indigo-600 font-bold">A_y = {results.ay.toFixed(2)} N</p>
                      </div>
                    </div>

                    <div className="relative pl-10">
                      <div className="absolute left-0 top-0 w-6 h-6 rounded-full bg-white border-2 border-emerald-500 z-10 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      </div>
                      <h5 className="font-bold text-sm text-slate-800">4. Reacción Resultante en A</h5>
                      <div className="bg-emerald-50 p-3 rounded-lg text-xs font-mono my-2 border border-emerald-100 text-emerald-900">
                        <p>R_A = √(A_x² + A_y²)</p>
                        <p className="mt-2 font-bold">R_A = {results.ra.toFixed(2)} N</p>
                        <p className="text-[10px]">Orientación: {results.thetaA.toFixed(1)}°</p>
                      </div>
                    </div>

                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer info */}
        <footer className="p-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-medium">
          <div className="flex gap-4">
            <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-rose-500"/> FUERZA EXTERNA</span>
            <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500"/> REACCIONES DE APOYO</span>
          </div>
          <div className="flex gap-2">
            <span>UNIDADES: NEWTONS (N), MILÍMETROS (mm)</span>
            <span className="text-slate-200">|</span>
            <span>SIMULADOR EDUCATIVO v1.0</span>
          </div>
        </footer>

      </main>
    </div>
  );
}
