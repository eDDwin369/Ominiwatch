import React, { useState } from 'react';
import {
  ArrowLeft,
  Settings,
  Info,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Camera,
  Square,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
  Hand,
  RotateCw,
  MoreVertical,
  MapPin,
  Plus,
  Boxes
} from 'lucide-react';
import type { ZoneRecord } from './AdministrationPage';
import { SearchField } from '../shared/SearchField';
import './ZoneConfigurationView.css';

interface ZoneItemRow {
  id: string;
  name: string;
  zoneType: 'Polygon' | 'Rectangle';
  swatchColor: string;
}

interface ZoneAiModelRow {
  id: string;
  name: string;
  useCase: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  objectType: string;
}

interface ZoneConfigurationViewProps {
  zoneRecord: ZoneRecord;
  mode: 'view' | 'edit';
  onBack: () => void;
  onSaveZone: (updated: ZoneRecord) => void;
}

export function ZoneConfigurationView({
  zoneRecord,
  mode,
  onBack
}: ZoneConfigurationViewProps) {
  const [rightTab, setRightTab] = useState<'location' | 'zones' | 'models'>('location');
  const [showZones, setShowZones] = useState(true);
  const [videoZoom, setVideoZoom] = useState(100);
  const [mapZoom, setMapZoom] = useState(100);
  const [planIndex, setPlanIndex] = useState(1);
  const [showUpcomingTooltip, setShowUpcomingTooltip] = useState(true);
  const [activeMapTool, setActiveMapTool] = useState<'pan' | 'box'>('pan');

  // Zones Tab State (Matching Reference UI)
  const [zoneSearchQuery, setZoneSearchQuery] = useState('');
  const [zoneItems, setZoneItems] = useState<ZoneItemRow[]>([
    {
      id: 'z-1',
      name: 'Full frame',
      zoneType: 'Polygon',
      swatchColor: '#d9c8bc'
    }
  ]);

  // AI Models Tab State (Matching Reference UI)
  const [aiModelSearchQuery, setAiModelSearchQuery] = useState('');
  const [aiModelRowsPerPage, setAiModelRowsPerPage] = useState(14);
  const [zoneAiModels] = useState<ZoneAiModelRow[]>([]);

  const filteredZoneItems = zoneItems.filter(z =>
    z.name.toLowerCase().includes(zoneSearchQuery.toLowerCase()) ||
    z.zoneType.toLowerCase().includes(zoneSearchQuery.toLowerCase())
  );

  const filteredAiModels = zoneAiModels.filter(m =>
    m.name.toLowerCase().includes(aiModelSearchQuery.toLowerCase()) ||
    m.useCase.toLowerCase().includes(aiModelSearchQuery.toLowerCase())
  );

  const isChennai = zoneRecord.cameraName.toLowerCase().includes('chennai') || zoneRecord.zone.toLowerCase().includes('chennai') || zoneRecord.zone.toLowerCase().includes('rooftop');
  const previewImage = isChennai
    ? '/images/chennai-rooftop-360.png'
    : '/images/construction-site-snapshot.jpg';

  const handleAddZone = () => {
    if (mode !== 'edit') return;
    const nextIdx = zoneItems.length + 1;
    setZoneItems(prev => [
      ...prev,
      {
        id: `z-${nextIdx}`,
        name: `${zoneRecord.zone} ${nextIdx}`,
        zoneType: 'Polygon',
        swatchColor: '#bfdbfe'
      }
    ]);
  };

  return (
    <div className="zone-config-container">
      {/* Top Header Bar */}
      <div className="zone-config-topbar">
        <div className="zone-config-topbar-left">
          <button
            type="button"
            className="zone-config-back-btn"
            onClick={onBack}
            title="Back to Zone Management"
            aria-label="Back to Zone Management"
          >
            <ArrowLeft size={18} />
          </button>
          <h2 className="zone-config-title">Zone Configuration</h2>
        </div>

        <div className="zone-config-topbar-right">
          <button
            type="button"
            className="zone-config-settings-btn"
            title="Zone Configuration Settings"
            onClick={() => setRightTab('zones')}
          >
            <Settings size={18} />
          </button>
        </div>
      </div>

      {/* Main 2-Column Split Layout */}
      <div className="zone-config-split-grid">
        {/* LEFT PANEL: Mark Zones */}
        <div className="zone-config-panel">
          <div className="zone-config-panel-header">
            <div className="zone-config-mark-title">
              <span>Mark Zones</span>
              <Info size={15} className="zone-config-info-icon" />
            </div>
            <span className="zone-config-zone-count-pill">
              {zoneRecord.zone} · {zoneItems.length} zone(s)
            </span>
          </div>

          <div className="zone-config-video-frame">
            {/* Top Overlay Controls */}
            <div className="zone-config-video-controls">
              <div className="zone-config-zoom-group">
                <button
                  type="button"
                  className="zone-config-overlay-icon-btn"
                  onClick={() => setVideoZoom(z => Math.max(50, z - 25))}
                  title="Zoom Out"
                >
                  <ZoomOut size={15} />
                </button>
                <span className="zone-config-zoom-label">{videoZoom}%</span>
                <button
                  type="button"
                  className="zone-config-overlay-icon-btn"
                  onClick={() => setVideoZoom(z => Math.min(200, z + 25))}
                  title="Zoom In"
                >
                  <ZoomIn size={15} />
                </button>
                <button
                  type="button"
                  className="zone-config-overlay-icon-btn"
                  onClick={() => setVideoZoom(100)}
                  title="Reset Zoom"
                >
                  <RotateCcw size={14} />
                </button>
              </div>

              <div className="zone-config-video-right-controls">
                <button
                  type="button"
                  className="zone-config-overlay-icon-btn"
                  title="Fullscreen"
                >
                  <Maximize2 size={15} />
                </button>
                <button
                  type="button"
                  className={`zone-config-hide-zones-btn ${showZones ? 'active' : 'hidden-state'}`}
                  onClick={() => setShowZones(s => !s)}
                >
                  <span className="zone-config-hide-dot" />
                  <span>{showZones ? 'Hide Zones' : 'Show Zones'}</span>
                </button>
              </div>
            </div>

            {/* Canvas Viewport */}
            <div className="zone-config-video-viewport">
              <span className="zone-config-fullframe-tag">Full frame</span>

              <div
                className="zone-config-video-inner"
                style={{ transform: `scale(${videoZoom / 100})` }}
              >
                <img
                  src={previewImage}
                  alt={zoneRecord.cameraName}
                  className="zone-config-video-img"
                />
                <div className="zone-config-timestamp-overlay">
                  {new Date().toLocaleDateString('en-GB').replace(/\//g, '-')} {new Date().toTimeString().split(' ')[0]}
                </div>
                <div className="zone-config-cam-id-overlay">
                  {zoneRecord.id} &nbsp; {zoneRecord.cameraName}
                </div>

                {/* Marked Zone Bounding Overlay */}
                {showZones && (
                  <div className={`zone-config-polygon-overlay ${mode === 'edit' ? 'editable' : ''}`}>
                    <span className="zone-config-polygon-label">
                      {zoneRecord.zone}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Camera Location / Zones / AI Models */}
        <div className="zone-config-panel">
          {/* Sub-tabs (Consistent with AdministrationPage .admin-subtabs-bar) */}
          <div className="admin-subtabs-bar zone-config-subtabs-bar" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={rightTab === 'location'}
              className={`admin-subtab-btn ${rightTab === 'location' ? 'active' : ''}`}
              onClick={() => setRightTab('location')}
            >
              <span className="admin-subtab-icon-badge">
                <Camera size={15} />
              </span>
              <span>Camera Location</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={rightTab === 'zones'}
              className={`admin-subtab-btn ${rightTab === 'zones' ? 'active' : ''}`}
              onClick={() => setRightTab('zones')}
            >
              <span className="admin-subtab-icon-badge">
                <Square size={15} />
              </span>
              <span>Zones</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={rightTab === 'models'}
              className={`admin-subtab-btn ${rightTab === 'models' ? 'active' : ''}`}
              onClick={() => setRightTab('models')}
            >
              <span className="admin-subtab-icon-badge">
                <BrainCircuit size={15} />
              </span>
              <span>AI Models</span>
            </button>
          </div>

          {/* TAB 1: CAMERA LOCATION */}
          {rightTab === 'location' && (
            <div className="zone-config-location-tab">
              <div className="zone-config-plan-toolbar">
                <div className="zone-config-plan-left">
                  <span className="zone-config-plan-label">Plan:</span>
                  <button
                    type="button"
                    className="zone-config-plan-arrow"
                    onClick={() => setPlanIndex(p => Math.max(1, p - 1))}
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <span className="zone-config-plan-counter">{planIndex}/10</span>
                  <button
                    type="button"
                    className="zone-config-plan-arrow"
                    onClick={() => setPlanIndex(p => Math.min(10, p + 1))}
                  >
                    <ChevronRight size={15} />
                  </button>

                  <div className="zone-config-plan-zoom">
                    <button
                      type="button"
                      className="zone-config-plan-icon-btn"
                      onClick={() => setMapZoom(z => Math.max(50, z - 25))}
                      title="Zoom Out"
                    >
                      <ZoomOut size={15} />
                    </button>
                    <span className="zone-config-plan-zoom-text">{mapZoom}%</span>
                    <button
                      type="button"
                      className="zone-config-plan-icon-btn"
                      onClick={() => setMapZoom(z => Math.min(200, z + 25))}
                      title="Zoom In"
                    >
                      <ZoomIn size={15} />
                    </button>
                  </div>
                </div>

                <div className="zone-config-plan-right">
                  <button
                    type="button"
                    className={`zone-config-plan-icon-btn ${activeMapTool === 'pan' ? 'active' : ''}`}
                    onClick={() => setActiveMapTool('pan')}
                    title="Pan"
                  >
                    <Hand size={15} />
                  </button>
                  <button
                    type="button"
                    className={`zone-config-plan-icon-btn ${activeMapTool === 'box' ? 'active' : ''}`}
                    onClick={() => setActiveMapTool('box')}
                    title="Select Region"
                  >
                    <Square size={14} />
                  </button>
                  <button
                    type="button"
                    className="zone-config-plan-icon-btn"
                    onClick={() => { setMapZoom(100); setPlanIndex(1); }}
                    title="Reset View"
                  >
                    <RotateCw size={14} />
                  </button>
                  <button
                    type="button"
                    className="zone-config-plan-icon-btn"
                    title="Fullscreen Plan"
                  >
                    <Maximize2 size={14} />
                  </button>
                  <button
                    type="button"
                    className={`zone-config-plan-icon-btn ${showUpcomingTooltip ? 'active' : ''}`}
                    onClick={() => setShowUpcomingTooltip(s => !s)}
                    title="Info"
                  >
                    <Info size={15} />
                  </button>
                  <button
                    type="button"
                    className="zone-config-plan-icon-btn"
                    title="More options"
                  >
                    <MoreVertical size={15} />
                  </button>
                </div>
              </div>

              {/* Floorplan Gray Canvas */}
              <div className="zone-config-map-canvas">
                <div
                  className="zone-config-map-inner"
                  style={{ transform: `scale(${mapZoom / 100})` }}
                >
                  {showUpcomingTooltip && (
                    <div className="zone-config-upcoming-popover">
                      <Info size={16} className="zone-config-upcoming-icon" />
                      <span>
                        Upcoming feature — this will be available when the new camera module is available.
                      </span>
                    </div>
                  )}

                  {/* Pin L1 */}
                  <div className="zone-config-map-pin pin-l1">
                    <div className="zone-config-pin-head blue">
                      <MapPin size={18} fill="#2563eb" color="#ffffff" />
                    </div>
                    <span className="zone-config-pin-tag">L1</span>
                  </div>

                  {/* Pin L3 */}
                  <div className="zone-config-map-pin pin-l3">
                    <div className="zone-config-pin-head blue">
                      <MapPin size={18} fill="#2563eb" color="#ffffff" />
                    </div>
                    <span className="zone-config-pin-tag">L3</span>
                  </div>

                  {/* Pin L2 */}
                  <div className="zone-config-map-pin pin-l2">
                    <div className="zone-config-pin-head blue">
                      <MapPin size={18} fill="#2563eb" color="#ffffff" />
                    </div>
                    <span className="zone-config-pin-tag">L2</span>
                  </div>

                  {/* Active Camera Pin */}
                  <div className="zone-config-map-pin pin-cam">
                    <div className="zone-config-pin-head orange">
                      <MapPin size={18} fill="#d97706" color="#ffffff" />
                    </div>
                    <span className="zone-config-pin-tag">{zoneRecord.cameraName}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ZONES (Matching Reference UI 1) */}
          {rightTab === 'zones' && (
            <div className="zone-config-table-tab">
              <div className="zone-config-tab-subtitle">
                Zone <span className="zone-config-count-accent">{filteredZoneItems.length}</span> of {zoneItems.length} zone
              </div>

              <div className="zone-config-tab-toolbar">
                <div className="zone-config-search-wrap">
                  <SearchField
                    value={zoneSearchQuery}
                    onChange={(e) => setZoneSearchQuery(e.target.value)}
                    placeholder="Search zone..."
                  />
                </div>
                <button
                  type="button"
                  className={`zone-config-tab-action-btn ${mode === 'edit' ? 'enabled' : 'disabled'}`}
                  disabled={mode !== 'edit'}
                  onClick={handleAddZone}
                >
                  <Plus size={15} />
                  <span>Add Zone</span>
                </button>
              </div>

              <div className="zone-config-subtable-wrap">
                <table className="admin-table zone-config-subtable">
                  <thead>
                    <tr>
                      <th className="admin-th">Name</th>
                      <th className="admin-th">Zone Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredZoneItems.length > 0 ? (
                      filteredZoneItems.map(item => (
                        <tr key={item.id}>
                          <td style={{ color: 'var(--text-main)', fontSize: '13.5px', fontWeight: 500 }}>
                            {item.name}
                          </td>
                          <td>
                            <div className="zone-config-type-cell">
                              <span
                                className="zone-config-type-swatch"
                                style={{ backgroundColor: item.swatchColor }}
                              />
                              <span>{item.zoneType}</span>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={2} className="zone-config-empty-cell">
                          No matching zones.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="zone-config-tab-footer">
                <span>Total Items: {filteredZoneItems.length}</span>
                <div className="zone-config-pager-right">
                  <span>
                    {filteredZoneItems.length > 0 ? `1-${filteredZoneItems.length} of ${filteredZoneItems.length}` : '0-0 of 0'}
                  </span>
                  <div className="zone-config-pager-arrows">
                    <button type="button" className="zone-config-pager-btn" disabled>
                      <ChevronLeft size={15} />
                    </button>
                    <button type="button" className="zone-config-pager-btn" disabled>
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: AI MODELS (Matching Reference UI 2) */}
          {rightTab === 'models' && (
            <div className="zone-config-table-tab">
              <div className="zone-config-ai-heading">Zone AI Models</div>

              <div className="zone-config-tab-toolbar">
                <div className="zone-config-search-wrap">
                  <SearchField
                    value={aiModelSearchQuery}
                    onChange={(e) => setAiModelSearchQuery(e.target.value)}
                    placeholder="Search zone..."
                  />
                </div>
                <button
                  type="button"
                  className={`zone-config-tab-action-btn ${mode === 'edit' ? 'enabled' : 'disabled'}`}
                  disabled={mode !== 'edit'}
                >
                  <span>Zone AI Model</span>
                </button>
              </div>

              <div className="zone-config-subtable-wrap">
                <table className="admin-table zone-config-subtable">
                  <thead>
                    <tr>
                      <th className="admin-th">Name</th>
                      <th className="admin-th">Use case</th>
                      <th className="admin-th">Severity</th>
                      <th className="admin-th">Object Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAiModels.map(model => (
                      <tr key={model.id}>
                        <td>{model.name}</td>
                        <td>{model.useCase}</td>
                        <td>{model.severity}</td>
                        <td>{model.objectType}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredAiModels.length === 0 && (
                  <div className="zone-config-empty-state">
                    <Boxes size={38} strokeWidth={1.6} />
                    <span>No items available.</span>
                  </div>
                )}
              </div>

              <div className="zone-config-tab-footer">
                <span>Total Items: {filteredAiModels.length}</span>
                <div className="zone-config-pager-right">
                  <label className="zone-config-rows-label">
                    <span>Rows per page:</span>
                    <select
                      className="zone-config-rows-select"
                      value={aiModelRowsPerPage}
                      onChange={(e) => setAiModelRowsPerPage(Number(e.target.value))}
                    >
                      <option value={14}>14</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                    </select>
                  </label>
                  <span>
                    {filteredAiModels.length > 0 ? `1-${filteredAiModels.length} of ${filteredAiModels.length}` : '0-0 of 0'}
                  </span>
                  <div className="zone-config-pager-arrows">
                    <button type="button" className="zone-config-pager-btn" disabled>
                      <ChevronLeft size={15} />
                    </button>
                    <button type="button" className="zone-config-pager-btn" disabled>
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
