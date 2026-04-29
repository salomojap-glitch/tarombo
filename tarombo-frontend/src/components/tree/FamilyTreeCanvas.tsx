import { useEffect, useRef, useImperativeHandle, forwardRef, useCallback } from 'react';
import * as d3 from 'd3';
import type { FamilyTreeData } from '../../types';
import { useTreeStore } from '../../stores/treeStore';
import { personService } from '../../services/personService';
import styles from './TreeComponents.module.css';

// ── Node dimensions & spacing ──────────────────────────────────
const NODE_W = 188;
const NODE_H = 76;
const H_GAP  = 48;   // horizontal gap between siblings
const V_GAP  = 130;  // vertical gap between generations (space for separator line)


// ── Recursively inject children into a specific node ──────────
function injectChildren(tree: FamilyTreeData, parentId: string, children: FamilyTreeData[]): FamilyTreeData {
  if (tree.person.id === parentId) return { ...tree, children };
  if (!tree.children) return tree;
  return { ...tree, children: tree.children.map(c => injectChildren(c, parentId, children)) };
}
// ── Roman numerals for generation labels ─────────────────────
const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];

// ── Props / Ref types ─────────────────────────────────────────
export interface TreeCanvasRef {
  zoomIn: () => void;
  zoomOut: () => void;
  fitScreen: () => void;
  centerOn: (personId: string) => void;
}

interface FamilyTreeCanvasProps {
  data: FamilyTreeData | null;
  onDataUpdate: (updated: FamilyTreeData) => void;
}

type HPNode = d3.HierarchyPointNode<FamilyTreeData>;

// ── Main Component ────────────────────────────────────────────
export const FamilyTreeCanvas = forwardRef<TreeCanvasRef, FamilyTreeCanvasProps>(
  ({ data, onDataUpdate }, ref) => {
    const svgRef   = useRef<SVGSVGElement>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const zoomRef  = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
    const transformRef = useRef<d3.ZoomTransform>(d3.zoomIdentity);
    const hoveredRef   = useRef<HPNode | null>(null);
    const allNodesRef  = useRef<HPNode[]>([]);

    // Smart loading: track which leaf nodes were already auto-fetched
    const autoFetchedRef = useRef<Set<string>>(new Set());
    // Collapse cache: store children data when a node is collapsed
    const collapseCacheRef = useRef<Map<string, FamilyTreeData[]>>(new Map());

    const { selectedPersonId, setSelectedPersonId } = useTreeStore();

    // ── Snap-scroll to a target node ─────────────────────────
    const snapToNode = useCallback((target: HPNode) => {
      if (!svgRef.current || !zoomRef.current || !wrapperRef.current) return;
      const w = wrapperRef.current.clientWidth;
      const h = wrapperRef.current.clientHeight;
      const k = transformRef.current.k;
      const tx = w / 2 - target.x * k;
      const ty = h / 2 - target.y * k;
      d3.select(svgRef.current)
        .transition().duration(480).ease(d3.easeCubicInOut)
        .call(zoomRef.current.transform, d3.zoomIdentity.translate(tx, ty).scale(k));
    }, []);

    // ── Imperative controls ──────────────────────────────────
    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        if (svgRef.current && zoomRef.current)
          d3.select(svgRef.current).transition().duration(280).call(zoomRef.current.scaleBy, 1.3);
      },
      zoomOut: () => {
        if (svgRef.current && zoomRef.current)
          d3.select(svgRef.current).transition().duration(280).call(zoomRef.current.scaleBy, 0.77);
      },
      fitScreen: () => {
        if (!svgRef.current || !zoomRef.current || !wrapperRef.current) return;
        const w = wrapperRef.current.clientWidth;
        d3.select(svgRef.current).transition().duration(650).call(
          zoomRef.current.transform,
          d3.zoomIdentity.translate(w / 2, 60).scale(1)
        );
      },
      centerOn: (personId: string) => {
        const target = allNodesRef.current.find(n => n.data.person.id === personId);
        if (target) snapToNode(target);
      }
    }));

    // ── Expand a leaf node (fetch children from API) ─────────
    const expandNode = useCallback(async (personId: string) => {
      if (!data) return;

      if (collapseCacheRef.current.has(personId)) {
        const cachedChildren = collapseCacheRef.current.get(personId)!;
        collapseCacheRef.current.delete(personId);
        onDataUpdate(injectChildren(data, personId, cachedChildren));
        return;
      }

      try {
        const fetched = await personService.getFamilyTree(personId, 2);
        if (fetched.children && fetched.children.length > 0) {
          onDataUpdate(injectChildren(data, personId, fetched.children));
        } else {
          autoFetchedRef.current.add(personId);
        }
      } catch (err) {
        console.error('Failed to expand node:', personId, err);
      }
    }, [data, onDataUpdate]);

    // ── Smart Viewport Check (auto-load leaf nodes near view) ─
    const checkViewport = useCallback((allNodes: HPNode[]) => {
      if (!wrapperRef.current) return;
      const { width, height } = wrapperRef.current.getBoundingClientRect();
      const t = transformRef.current;

      const padX = width  / t.k * 0.6;
      const padY = height / t.k * 0.6;
      const left   = (0 - t.x) / t.k - padX;
      const top    = (0 - t.y) / t.k - padY;
      const right  = (width  - t.x) / t.k + padX;
      const bottom = (height - t.y) / t.k + padY;

      allNodes.forEach(d => {
        const isLeaf = !d.children || d.children.length === 0;
        if (!isLeaf) return;
        const id = d.data.person.id;
        if (autoFetchedRef.current.has(id)) return;

        const inView = d.x >= left && d.x <= right && d.y >= top && d.y <= bottom;
        if (inView) {
          autoFetchedRef.current.add(id);
          setTimeout(() => expandNode(id), 200 + Math.random() * 300);
        }
      });
    }, [expandNode]);

    // ── D3 Render ─────────────────────────────────────────────
    useEffect(() => {
      if (!data || !svgRef.current || !wrapperRef.current) return;

      const wrapper = wrapperRef.current;
      const width = wrapper.clientWidth;

      const svg = d3.select(svgRef.current);
      svg.selectAll('*').remove();

      // ── Main group — MUST be declared before zoom handler references it ──
      const g = svg.append('g');

      // ── Zoom behaviour ──────────────────────────────────────
      const zoom = d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.05, 3])
        .on('zoom', evt => {
          g.attr('transform', evt.transform);
          transformRef.current = evt.transform;

          // Keep generation labels on the right side of the screen
          const t = evt.transform;
          svg.selectAll('.gen-label').each(function() {
            const el = d3.select(this);
            const w = parseFloat(el.attr('data-width'));
            const targetXSVG = (width - w - 20 - t.x) / t.k;
            el.attr('transform', `translate(${targetXSVG}, 0)`);
          });
        });

      svg.call(zoom);
      zoomRef.current = zoom;

      // Set initial center (now safe because g is already declared)
      const initialTransform = d3.zoomIdentity.translate(width / 2, 60).scale(1);
      svg.call(zoom.transform, initialTransform);
      transformRef.current = initialTransform;

      // ── Tree layout ─────────────────────────────────────────
      const layout = d3.tree<FamilyTreeData>().nodeSize([NODE_W + H_GAP, NODE_H + V_GAP]);
      const root   = d3.hierarchy(data, d => d.children) as HPNode;
      layout(root);

      const allNodes = root.descendants() as HPNode[];
      allNodesRef.current = allNodes;

      // ── Generation separator lines ──────────────────────────
      const depthY = new Map<number, number>();
      allNodes.forEach(d => { if (!depthY.has(d.depth)) depthY.set(d.depth, d.y); });

      let minX = Infinity, maxX = -Infinity;
      allNodes.forEach(d => { if (d.x < minX) minX = d.x; if (d.x > maxX) maxX = d.x; });
      const lineL = minX - NODE_W;
      const lineR = maxX + NODE_W;

      // ── Create SVG layers in Z-Index order ───────────────────
      const laneGroup  = g.append('g').attr('class', 'gen-lanes');  // Background dashed lines
      const linkGroup  = g.append('g').attr('class', 'links');      // Connection links
      const nodeGroup  = g.append('g').attr('class', 'nodes');      // Person cards
      const labelLayer = g.append('g').attr('class', 'gen-labels'); // Gen labels (TOPMOST)

      // ── Generation separator lines & labels ──────────────────
      depthY.forEach((yPos, depth) => {
        const sepY  = yPos; // Align exactly with the horizontal center of the nodes
        const label = `Generasi ${ROMAN[depth] ?? depth + 1}`;
        const labelW = label.length * 7.4 + 18;

        laneGroup.append('line')
          .attr('x1', lineL - 8000).attr('y1', sepY) // Make line very wide
          .attr('x2', lineR + 8000).attr('y2', sepY)
          .attr('stroke', 'var(--color-border)')
          .attr('stroke-width', 1)
          .attr('stroke-dasharray', '6,4')
          .attr('opacity', 0.55);

        const labelGroup = labelLayer.append('g')
          .attr('class', 'gen-label')
          .attr('data-width', labelW);

        // Label pill background
        labelGroup.append('rect')
          .attr('x', 0).attr('y', sepY - 11)
          .attr('width', labelW).attr('height', 22)
          .attr('rx', 5)
          .attr('fill', 'var(--color-bg-secondary)')
          .attr('stroke', 'var(--color-border-strong)')
          .attr('stroke-width', 1)
          .attr('opacity', 0.95);

        labelGroup.append('text')
          .attr('x', 9).attr('y', sepY + 4)
          .text(label)
          .style('fill', 'var(--color-gold-dark)')
          .style('font-size', '11px')
          .style('font-weight', '600')
          .style('font-family', 'var(--font-body)')
          .style('letter-spacing', '0.04em');
      });

      // ── Links — rendered before nodes ──────────────────────

      // Elbow path: vertical from parent, horizontal bridge, vertical to child
      const elbowPath = (link: d3.HierarchyPointLink<FamilyTreeData>) => {
        const src = link.source as HPNode;
        const tgt = link.target as HPNode;
        const midY = (src.y + NODE_H / 2 + tgt.y - NODE_H / 2) / 2;
        return [
          `M ${src.x} ${src.y + NODE_H / 2}`,
          `V ${midY}`,
          `H ${tgt.x}`,
          `V ${tgt.y - NODE_H / 2}`
        ].join(' ');
      };

      linkGroup.selectAll('.link')
        .data(root.links())
        .join('path')
        .attr('class', 'link')
        .attr('d', elbowPath as any)
        .attr('fill', 'none')
        .attr('stroke', 'var(--color-border-strong)')
        .attr('stroke-width', 1.5)
        .attr('stroke-linecap', 'round');

      // ── Nodes — rendered after links ────────────────────────

      const nodes = nodeGroup.selectAll('.node')
        .data(allNodes)
        .join('g')
        .attr('class', d => `node node-${d.data.person.id}`)
        .attr('transform', d => `translate(${d.x - NODE_W / 2}, ${d.y - NODE_H / 2})`)
        .style('cursor', 'pointer')
        .on('mouseenter', (_, d) => { hoveredRef.current = d; })
        .on('mouseleave', () => { hoveredRef.current = null; });

      // Draw each node card
      nodes.each(function(d) {
        const grp   = d3.select(this);
        const isMale   = d.data.person.gender === 'male';

        const accentClr = isMale ? 'var(--color-gold)' : '#c77dff';

        // ① Card background — solid fill → text never covered
        grp.append('rect')
          .attr('class', 'card-bg')
          .attr('width', NODE_W).attr('height', NODE_H)
          .attr('rx', 10)
          .attr('fill', 'var(--color-bg-secondary)')
          .attr('stroke', 'var(--color-border-strong)')
          .attr('stroke-width', 1.5)
          .style('filter', 'drop-shadow(0 2px 8px rgba(0,0,0,0.35))');

        // ② Top accent bar (gender colour)
        grp.append('rect')
          .attr('width', NODE_W).attr('height', 4)
          .attr('rx', 4)
          .attr('fill', accentClr).attr('opacity', 0.85);

        // ③ Gender dot (right side)
        grp.append('circle')
          .attr('cx', NODE_W - 14).attr('cy', NODE_H / 2)
          .attr('r', 5)
          .attr('fill', accentClr).attr('opacity', 0.7);

        // ④ Name text — split into max 2 lines, with opaque bg → never covered
        const words = d.data.person.name.split(' ');
        const line1 = words.slice(0, 2).join(' ');
        const line2 = words.length > 2 ? words.slice(2).join(' ') : '';
        const hasLine2 = line2.length > 0;

        grp.append('text')
          .attr('x', 12).attr('y', hasLine2 ? 25 : 33)
          .text(line1.length > 20 ? line1.slice(0, 19) + '…' : line1)
          .style('fill', 'var(--color-text-primary)')
          .style('font-size', '13px').style('font-weight', '600')
          .style('font-family', 'var(--font-body)')
          .style('dominant-baseline', 'middle');

        if (hasLine2) {
          grp.append('text')
            .attr('x', 12).attr('y', 44)
            .text(line2.length > 20 ? line2.slice(0, 19) + '…' : line2)
            .style('fill', 'var(--color-text-primary)')
            .style('font-size', '13px').style('font-weight', '600')
            .style('font-family', 'var(--font-body)')
            .style('dominant-baseline', 'middle');
        }

        // ⑤ Marga text (bottom, smaller)
        grp.append('text')
          .attr('x', 12).attr('y', NODE_H - 9)
          .text(`${d.data.person.marga}`)
          .style('fill', isMale ? 'var(--color-gold-dark)' : '#9b59b6')
          .style('font-size', '10px').style('font-weight', '500')
          .style('font-family', 'var(--font-body)')
          .style('dominant-baseline', 'middle');

        // ⑥ Click handler
        grp.on('click', evt => {
          evt.stopPropagation();
          setSelectedPersonId(d.data.person.id);
        });

        // ⑧ Hover Tooltip (Native SVG Title)
        const birthInfo = d.data.person.birth_date 
          ? `\nLahir: ${new Date(d.data.person.birth_date).toLocaleDateString('id-ID')}` 
          : '';
        const childrenCount = d.children ? `\nJumlah Anak: ${d.children.length}` : '';
        
        grp.append('title')
          .text(`${d.data.person.name}\nMarga: ${d.data.person.marga}${birthInfo}${childrenCount}`);

        // ⑨ Spouse indicator (Heart icon)
        if (d.data.person.spouses && d.data.person.spouses.length > 0) {
          grp.append('text')
            .attr('x', NODE_W - 30).attr('y', NODE_H / 2 + 1)
            .text('❤️')
            .style('font-size', '10px')
            .style('dominant-baseline', 'middle')
            .style('text-anchor', 'middle')
            .append('title')
            .text(`Memiliki ${d.data.person.spouses.length} pasangan`);
        }

        // ⑦ Expand (+) button for leaf nodes
        const isLeaf = !d.children || d.children.length === 0;
        if (isLeaf) {
          const expandG = grp.append('g')
            .attr('class', 'expand-btn')
            .attr('transform', `translate(${NODE_W / 2 - 12}, ${NODE_H})`)
            .style('cursor', 'pointer')
            .on('click', async evt => {
              evt.stopPropagation();
              await expandNode(d.data.person.id);
            });

          expandG.append('circle')
            .attr('cx', 12).attr('cy', 14).attr('r', 12)
            .attr('fill', 'var(--color-bg-secondary)')
            .attr('stroke', 'var(--color-border-strong)').attr('stroke-width', 1.5);

          expandG.append('text')
            .attr('x', 12).attr('y', 14)
            .attr('text-anchor', 'middle').attr('dominant-baseline', 'middle')
            .text('+')
            .style('fill', 'var(--color-gold-light)')
            .style('font-size', '18px').style('line-height', '1')
            .style('font-family', 'var(--font-body)');
        }

      });

      // Deselect on blank canvas click
      svg.on('click', () => setSelectedPersonId(null));

      // ── Trigger smart viewport load after initial paint ────
      requestAnimationFrame(() => checkViewport(allNodes));

      // Add smartload to the existing zoom handler
      zoom.on('zoom.smartload', () => checkViewport(allNodes));

    }, [data, snapToNode, expandNode, checkViewport, setSelectedPersonId]);

    // ── Dynamic Selection Highlighting ───────────────────────
    useEffect(() => {
      if (!svgRef.current) return;
      const svg = d3.select(svgRef.current);
      
      // Reset all to default
      svg.selectAll('.node .card-bg')
        .attr('stroke', 'var(--color-border-strong)')
        .attr('stroke-width', 1.5)
        .style('filter', 'drop-shadow(0 2px 8px rgba(0,0,0,0.35))');
        
      // Highlight the selected node
      if (selectedPersonId) {
        svg.select(`.node-${selectedPersonId} .card-bg`)
          .attr('stroke', 'var(--color-gold-bright)')
          .attr('stroke-width', 2.5)
          .style('filter', 'drop-shadow(0 0 10px var(--color-gold-glow))');
      }
    }, [selectedPersonId]);

    // ── Keyboard Navigation ──────────────────────────────────
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        // Prevent default scrolling for arrow keys when using tree
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
          // Only prevent if we're not typing in an input
          if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
          e.preventDefault();
        }

        if (!zoomRef.current || !svgRef.current) return;
        if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;

        const svg = d3.select(svgRef.current);
        const z = zoomRef.current;
        
        switch (e.key) {
          case '+':
          case '=':
            svg.transition().duration(200).call(z.scaleBy, 1.2);
            break;
          case '-':
          case '_':
            svg.transition().duration(200).call(z.scaleBy, 0.8);
            break;
          case 'ArrowUp':
            svg.transition().duration(100).call(z.translateBy, 0, 50);
            break;
          case 'ArrowDown':
            svg.transition().duration(100).call(z.translateBy, 0, -50);
            break;
          case 'ArrowLeft':
            svg.transition().duration(100).call(z.translateBy, 50, 0);
            break;
          case 'ArrowRight':
            svg.transition().duration(100).call(z.translateBy, -50, 0);
            break;
          case 'Escape':
            setSelectedPersonId(null);
            break;
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [setSelectedPersonId]);

    return (
      <div ref={wrapperRef} className={`${styles.canvasWrapper} ornament-bg`}>
        <svg ref={svgRef} className={styles.treeSvg} width="100%" height="100%" />
      </div>
    );
  }
);

FamilyTreeCanvas.displayName = 'FamilyTreeCanvas';
