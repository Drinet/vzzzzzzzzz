import { useRef, useState, useEffect } from 'react';
import { Download, Trash2, Pencil, Eraser, Palette, ChevronLeft, ChevronRight, Plus, Square, Circle } from 'lucide-react';

interface SketchCanvasProps {
  onSketchComplete: (imageUrls: string[]) => void;
  maxPages: number;
}

interface Page {
  id: string;
  name: string;
  imageData: string;
}

const STORAGE_KEY = 'sitesprint-sketch-pages';

export function SketchCanvas({ onSketchComplete, maxPages }: SketchCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [context, setContext] = useState<CanvasRenderingContext2D | null>(null);
  const [tool, setTool] = useState<'pen' | 'eraser' | 'rectangle' | 'circle'>('pen');
  const [color, setColor] = useState('#1e3a5f');
  const [lineWidth, setLineWidth] = useState(3);
  const [pages, setPages] = useState<Page[]>([]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [editingPageName, setEditingPageName] = useState(false);
  const [tempPageName, setTempPageName] = useState('');
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);

  const colors = [
    { name: 'Navy', value: '#1e3a5f' },
    { name: 'Teal', value: '#14b8a6' },
    { name: 'Orange', value: '#fb923c' },
    { name: 'Black', value: '#000000' },
    { name: 'Gray', value: '#6b7280' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Green', value: '#10b981' },
    { name: 'Purple', value: '#a855f7' },
  ];

  useEffect(() => {
    const savedPages = localStorage.getItem(STORAGE_KEY);
    if (savedPages) {
      try {
        const parsed = JSON.parse(savedPages);
        setPages(parsed);
      } catch (e) {
        console.error('Failed to load saved pages', e);
        initializeFirstPage();
      }
    } else {
      initializeFirstPage();
    }
  }, []);

  const initializeFirstPage = () => {
    const firstPage: Page = {
      id: Date.now().toString(),
      name: 'Home Page',
      imageData: '',
    };
    setPages([firstPage]);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = 600;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    setContext(ctx);
  }, []);

  useEffect(() => {
    if (context && pages.length > 0 && pages[currentPageIndex]) {
      loadPageToCanvas(currentPageIndex);
    }
  }, [currentPageIndex]);

  useEffect(() => {
    if (pages.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
      const imageUrls = pages.map(page => page.imageData).filter(data => data !== '');
      onSketchComplete(imageUrls);
    }
  }, [pages]);

  const loadPageToCanvas = (pageIndex: number) => {
    if (!context || !canvasRef.current || !pages[pageIndex]) return;
    const page = pages[pageIndex];

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);

    if (page.imageData) {
      const img = new Image();
      img.onload = () => {
        context.drawImage(img, 0, 0);
      };
      img.src = page.imageData;
    }
  };

  const saveCurrentPage = () => {
    if (!canvasRef.current || !pages[currentPageIndex]) return;
    const imageData = canvasRef.current.toDataURL('image/png');
    const updatedPages = [...pages];
    updatedPages[currentPageIndex] = {
      ...updatedPages[currentPageIndex],
      imageData,
    };
    setPages(updatedPages);
  };

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    return { x, y };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!context) return;
    setIsDrawing(true);

    const pos = getMousePos(e);

    if (tool === 'rectangle' || tool === 'circle') {
      setStartPos(pos);
    } else {
      context.beginPath();
      context.moveTo(pos.x, pos.y);
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !context || !canvasRef.current) return;

    const pos = getMousePos(e);

    if (tool === 'rectangle' || tool === 'circle') {
      if (!startPos) return;

      loadPageToCanvas(currentPageIndex);

      context.strokeStyle = color;
      context.lineWidth = lineWidth;
      context.globalCompositeOperation = 'source-over';

      if (tool === 'rectangle') {
        const width = pos.x - startPos.x;
        const height = pos.y - startPos.y;
        context.strokeRect(startPos.x, startPos.y, width, height);
      } else if (tool === 'circle') {
        const radius = Math.sqrt(Math.pow(pos.x - startPos.x, 2) + Math.pow(pos.y - startPos.y, 2));
        context.beginPath();
        context.arc(startPos.x, startPos.y, radius, 0, 2 * Math.PI);
        context.stroke();
      }
    } else {
      if (tool === 'eraser') {
        context.globalCompositeOperation = 'destination-out';
        context.lineWidth = lineWidth * 3;
      } else {
        context.globalCompositeOperation = 'source-over';
        context.strokeStyle = color;
        context.lineWidth = lineWidth;
      }

      context.lineTo(pos.x, pos.y);
      context.stroke();
    }
  };

  const stopDrawing = () => {
    if (!context) return;
    setIsDrawing(false);
    context.closePath();
    setStartPos(null);
    saveCurrentPage();
  };

  const clearCanvas = () => {
    if (!context || !canvasRef.current) return;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    saveCurrentPage();
  };

  const addNewPage = () => {
    if (pages.length >= maxPages) return;
    saveCurrentPage();

    const newPage: Page = {
      id: Date.now().toString(),
      name: `Page ${pages.length + 1}`,
      imageData: '',
    };

    setPages([...pages, newPage]);
    setCurrentPageIndex(pages.length);
  };

  const goToPreviousPage = () => {
    if (currentPageIndex > 0) {
      saveCurrentPage();
      setCurrentPageIndex(currentPageIndex - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPageIndex < pages.length - 1) {
      saveCurrentPage();
      setCurrentPageIndex(currentPageIndex + 1);
    }
  };

  const startEditingPageName = () => {
    setTempPageName(pages[currentPageIndex].name);
    setEditingPageName(true);
  };

  const savePageName = () => {
    if (tempPageName.trim()) {
      const updatedPages = [...pages];
      updatedPages[currentPageIndex] = {
        ...updatedPages[currentPageIndex],
        name: tempPageName.trim(),
      };
      setPages(updatedPages);
    }
    setEditingPageName(false);
  };

  const downloadAllPages = () => {
    pages.forEach((page, index) => {
      if (page.imageData) {
        const link = document.createElement('a');
        link.download = `${page.name.replace(/\s+/g, '-').toLowerCase()}-${index + 1}.png`;
        link.href = page.imageData;
        link.click();
      }
    });
  };

  if (pages.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-semibold text-lg text-navy flex items-center gap-2">
          <Pencil className="w-5 h-5 text-teal" />
          Sketch Your Design
        </h3>
        {pages.some(p => p.imageData) && (
          <button
            type="button"
            onClick={downloadAllPages}
            className="flex items-center gap-2 text-sm text-teal hover:text-teal/80 font-semibold transition-colors"
          >
            <Download className="w-4 h-4" />
            Download All
          </button>
        )}
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Draw a rough layout of how you want your website to look. Include page sections, buttons, images, text areas, etc.
        {maxPages > 1 && ` You can create up to ${maxPages} pages.`}
      </p>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4 bg-gray-50 p-3 rounded-lg">
          <button
            type="button"
            onClick={goToPreviousPage}
            disabled={currentPageIndex === 0}
            className="p-2 rounded-lg bg-white border border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 text-center">
            {editingPageName ? (
              <input
                type="text"
                value={tempPageName}
                onChange={(e) => setTempPageName(e.target.value)}
                onBlur={savePageName}
                onKeyDown={(e) => e.key === 'Enter' && savePageName()}
                className="text-center font-semibold text-navy border-b-2 border-teal focus:outline-none bg-transparent"
                autoFocus
              />
            ) : (
              <button
                type="button"
                onClick={startEditingPageName}
                className="font-semibold text-navy hover:text-teal transition-colors"
              >
                {pages[currentPageIndex].name}
              </button>
            )}
            <div className="text-xs text-gray-500 mt-1">
              Page {currentPageIndex + 1} of {pages.length}
            </div>
          </div>

          <button
            type="button"
            onClick={goToNextPage}
            disabled={currentPageIndex === pages.length - 1}
            className="p-2 rounded-lg bg-white border border-gray-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {maxPages > 1 && pages.length < maxPages && (
          <button
            type="button"
            onClick={addNewPage}
            className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-teal hover:text-teal transition-colors font-medium"
          >
            <Plus className="w-5 h-5" />
            Add New Page ({pages.length}/{maxPages})
          </button>
        )}

        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTool('pen')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                tool === 'pen'
                  ? 'bg-teal text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Pencil className="w-4 h-4" />
              Pen
            </button>
            <button
              type="button"
              onClick={() => setTool('eraser')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                tool === 'eraser'
                  ? 'bg-orange text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Eraser className="w-4 h-4" />
              Eraser
            </button>
            <button
              type="button"
              onClick={() => setTool('rectangle')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                tool === 'rectangle'
                  ? 'bg-teal text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Square className="w-4 h-4" />
              Rectangle
            </button>
            <button
              type="button"
              onClick={() => setTool('circle')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                tool === 'circle'
                  ? 'bg-teal text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Circle className="w-4 h-4" />
              Circle
            </button>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">Size:</label>
            <input
              type="range"
              min="1"
              max="10"
              value={lineWidth}
              onChange={(e) => setLineWidth(Number(e.target.value))}
              className="w-24"
            />
            <span className="text-sm text-gray-600 w-8">{lineWidth}px</span>
          </div>

          <button
            type="button"
            onClick={clearCanvas}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </button>
        </div>

        {(tool === 'pen' || tool === 'rectangle' || tool === 'circle') && (
          <div className="flex items-center gap-2 flex-wrap">
            <Palette className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Color:</span>
            {colors.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setColor(c.value)}
                className={`w-8 h-8 rounded-full border-2 transition-all ${
                  color === c.value ? 'border-navy scale-110' : 'border-gray-300 hover:scale-105'
                }`}
                style={{ backgroundColor: c.value }}
                title={c.name}
              />
            ))}
          </div>
        )}

        <div className="relative bg-white rounded-lg border-2 border-dashed border-gray-300 overflow-hidden shadow-inner">
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className="w-full cursor-crosshair touch-none"
            style={{ touchAction: 'none', height: '600px' }}
          />
          {!pages[currentPageIndex].imageData && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <p className="text-gray-400 text-sm">Start drawing your website layout here</p>
            </div>
          )}
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-gray-700">
            <span className="font-semibold text-navy">Tips:</span> Use rectangles for sections, circles for buttons/icons, and the pen for labels and details. Click the page name to rename it!
          </p>
        </div>
      </div>
    </div>
  );
}
