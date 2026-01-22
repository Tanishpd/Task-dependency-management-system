/**
 * TASK 5: Dependency Graph Visualization Component
 * Canvas-based interactive graph visualizer WITHOUT external libraries
 * 
 * Fulfills requirements:
 * - Use HTML5 Canvas (no D3.js, Cytoscape, etc.)
 * - Display tasks as nodes (rectangles)
 * - Draw edges (lines with arrows) showing dependencies
 * - Color code nodes by status: pending (gray), in_progress (blue), completed (green), blocked (red)
 * - Implement simple hierarchical layout (top to bottom)
 * - Click on node to highlight its dependencies
 * - Basic zoom in/out functionality
 */

import React, { useRef, useEffect, useState } from 'react';
import { useGraphData } from '../hooks/useGraphData';
import { calculateForceDirectedLayout } from './forceDirectedLayout';
import { renderGraph, findNodeAtPosition } from './graphRenderer';

const DependencyGraph = ({ tasks }) => {
  const canvasRef = useRef(null);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [layoutNodes, setLayoutNodes] = useState([]);
  const [draggingNodeId, setDraggingNodeId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  // Transform tasks into graph data
  const graphData = useGraphData(tasks);

  // Calculate layout when tasks change
  useEffect(() => {
    if (canvasRef.current && graphData.nodes.length > 0) {
      const canvas = canvasRef.current;
      const positioned = calculateForceDirectedLayout(
        graphData.nodes,
        canvas.width,
        canvas.height,
        200  // iterations for better convergence with better spacing
      );
      setLayoutNodes(positioned);
    } else {
      setLayoutNodes([]);
    }
  }, [graphData.nodes, graphData.edges]);

  // Render graph when layout or selection changes
  useEffect(() => {
    if (canvasRef.current && layoutNodes.length > 0) {
      renderGraph(
        canvasRef.current,
        layoutNodes,
        graphData.edges,
        selectedNodeId,
        zoom,
        offsetX,
        offsetY,
        draggingNodeId
      );
    }
  }, [layoutNodes, graphData.edges, selectedNodeId, zoom, offsetX, offsetY, draggingNodeId]);

  // Handle canvas click to select nodes
  const handleCanvasClick = (e) => {
    if (!canvasRef.current || draggingNodeId) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const clickedNode = findNodeAtPosition(layoutNodes, x, y, zoom, offsetX, offsetY);

    if (clickedNode) {
      // Toggle selection: if same node clicked, deselect
      setSelectedNodeId(prevId => prevId === clickedNode.id ? null : clickedNode.id);
    } else {
      // Clicked on empty space, deselect
      setSelectedNodeId(null);
    }
  };

  // Handle mouse down on canvas - start dragging
  const handleCanvasMouseDown = (e) => {
    if (!canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const clickedNode = findNodeAtPosition(layoutNodes, x, y, zoom, offsetX, offsetY);

    if (clickedNode) {
      setDraggingNodeId(clickedNode.id);
      setDragOffset({
        x: x - (clickedNode.x * zoom + offsetX),
        y: y - (clickedNode.y * zoom + offsetY)
      });
      canvasRef.current.style.cursor = 'grabbing';
    }
  };

  // Handle mouse move on canvas - drag node
  const handleCanvasMouseMove = (e) => {
    if (!canvasRef.current || !draggingNodeId) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Update node position
    setLayoutNodes(prevNodes =>
      prevNodes.map(node =>
        node.id === draggingNodeId
          ? {
              ...node,
              x: (x - dragOffset.x) / zoom,
              y: (y - dragOffset.y) / zoom
            }
          : node
      )
    );
  };

  // Handle mouse up - stop dragging
  const handleCanvasMouseUp = () => {
    setDraggingNodeId(null);
    if (canvasRef.current) {
      canvasRef.current.style.cursor = 'pointer';
    }
  };

  // Handle mouse leave - stop dragging if mouse leaves canvas
  const handleCanvasMouseLeave = () => {
    if (draggingNodeId) {
      setDraggingNodeId(null);
      if (canvasRef.current) {
        canvasRef.current.style.cursor = 'pointer';
      }
    }
  };

  // Zoom controls
  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.2, 2));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.2, 0.5));
  };

  const handleResetView = () => {
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setSelectedNodeId(null);
  };

  const handleExportPNG = () => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const link = document.createElement('a');
      link.download = `dependency-graph-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

  // Empty state
  if (tasks.length === 0) {
    return (
      <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">No graph to display</h3>
        <p className="mt-1 text-sm text-gray-500">
          Create some tasks to see the dependency graph.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-indigo-100 p-6 hover:shadow-xl transition-shadow duration-300">
      {/* Graph Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <span className="text-indigo-600">🔗</span> Dependency Graph
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            {tasks.length} tasks • {graphData.edges.length} dependencies
            {selectedNodeId && ' • Click on empty space to deselect'}
          </p>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleZoomOut}
            className="
              p-2 text-gray-600 bg-gray-100 rounded-md
              hover:bg-gray-200 transition-colors
            "
            title="Zoom Out"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
            </svg>
          </button>

          <button
            onClick={handleResetView}
            className="
              px-3 py-2 text-sm text-gray-700 bg-gray-100 rounded-md
              hover:bg-gray-200 transition-colors
            "
          >
            Reset
          </button>

          <button
            onClick={handleExportPNG}
            className="
              px-3 py-2 text-sm text-gray-700 bg-gray-100 rounded-md
              hover:bg-gray-200 transition-colors flex items-center gap-1
            "
            title="Export as PNG"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export PNG
          </button>

          <button
            onClick={handleZoomIn}
            className="
              p-2 text-gray-600 bg-gray-100 rounded-md
              hover:bg-gray-200 transition-colors
            "
            title="Zoom In"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="border border-gray-300 rounded-md overflow-hidden bg-gray-50">
        <canvas
          ref={canvasRef}
          width={800}
          height={800}
          onClick={handleCanvasClick}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={handleCanvasMouseLeave}
          className="cursor-grab active:cursor-grabbing w-full block"
          style={{ maxWidth: '100%', height: 'auto', aspectRatio: '1/1' }}
        />
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-center gap-6 text-xs text-gray-600">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-gray-400 bg-white"></div>
          <span>Pending</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-blue-500 bg-white"></div>
          <span>In Progress</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-green-500 bg-white"></div>
          <span>Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-red-500 bg-white"></div>
          <span>Blocked</span>
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-3 text-xs text-gray-500 text-center">
        Click on a task to highlight its dependencies • Drag nodes to reposition • Use zoom controls to adjust view
      </div>
    </div>
  );
};

export default DependencyGraph;
