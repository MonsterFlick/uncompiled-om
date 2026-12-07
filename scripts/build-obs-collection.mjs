/**
 * uncompiled.om — OBS Studio v2 Scene Collection Generator
 * Outputs:
 *   1. obs-overlays/uncompiled-om-obs-collection.json (repo archive / manual import)
 *   2. %APPDATA%/obs-studio/basic/scenes/uncompiled_om_Studio.json (direct OBS install)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const OUT_REPO_JSON = path.join(ROOT, 'obs-overlays', 'uncompiled-om-obs-collection.json');
const STINGER_PATH = path.join(ROOT, 'obs-overlays', 'stinger-transition.webm').replace(/\\/g, '/');

const OBS_SCENES_DIR = process.env.APPDATA
  ? path.join(process.env.APPDATA, 'obs-studio', 'basic', 'scenes')
  : null;

const UUIDS = {
  desktopAudio: '7b1b617c-3e1f-4e9e-ae1c-4abed1b01001',
  micAudio: '7b1b617c-3e1f-4e9e-ae1c-4abed1b01002',
  gameCapture: 'a1000000-0000-4000-8000-000000000001',
  displayCapture: 'a1000000-0000-4000-8000-000000000002',
  webcam: 'a1000000-0000-4000-8000-000000000003',
  overlayGameplay: 'a1000000-0000-4000-8000-000000000004',
  overlayChatting: 'a1000000-0000-4000-8000-000000000005',
  overlayStatus: 'a1000000-0000-4000-8000-000000000006',
  overlayChat: 'a1000000-0000-4000-8000-000000000007',
  overlayAlerts: 'a1000000-0000-4000-8000-000000000008',
  sceneStatus: 'b1000000-0000-4000-8000-000000000001',
  sceneGameplay: 'b1000000-0000-4000-8000-000000000002',
  sceneChatting: 'b1000000-0000-4000-8000-000000000003',
  transitionStinger: 'c1000000-0000-4000-8000-000000000001',
};

function baseSource(name, uuid, id, settings = {}, extra = {}) {
  return {
    prev_ver: 536936449,
    name,
    uuid,
    id,
    versioned_id: id,
    settings,
    mixers: 0,
    sync: 0,
    flags: 0,
    volume: 1.0,
    balance: 0.5,
    enabled: true,
    muted: false,
    'push-to-mute': false,
    'push-to-mute-delay': 0,
    'push-to-talk': false,
    'push-to-talk-delay': 0,
    hotkeys: {},
    deinterlace_mode: 0,
    deinterlace_field_order: 0,
    monitoring_type: 0,
    private_settings: {},
    ...extra,
  };
}

function browserSource(name, uuid, url, width = 1920, height = 1080) {
  return baseSource(
    name,
    uuid,
    'browser_source',
    {
      url,
      width,
      height,
      fps: 60,
      fps_custom: true,
      shutdown: false,
      restart_when_active: false,
    },
    {
      hotkeys: {
        'libobs.mute': [],
        'libobs.unmute': [],
        'libobs.push-to-mute': [],
        'libobs.push-to-talk': [],
        'ObsBrowser.Refresh': [],
      },
    }
  );
}

function sceneItem(id, name, sourceUuid, { x = 0, y = 0, boundsX = 0, boundsY = 0, boundsType = 0, visible = true } = {}) {
  return {
    name,
    source_uuid: sourceUuid,
    visible,
    locked: false,
    rot: 0.0,
    scale_ref: { x: 1920.0, y: 1080.0 },
    align: 5,
    bounds_type: boundsType,
    bounds_align: 0,
    bounds_crop: false,
    crop_left: 0,
    crop_top: 0,
    crop_right: 0,
    crop_bottom: 0,
    id,
    group_item_backup: false,
    pos: { x, y },
    pos_rel: { x: 0.0, y: 0.0 },
    scale: { x: 1.0, y: 1.0 },
    scale_rel: { x: 1.0, y: 1.0 },
    bounds: { x: boundsX, y: boundsY },
    bounds_rel: { x: 0.0, y: 0.0 },
    scale_filter: 'disable',
    blend_method: 'default',
    blend_type: 'normal',
    show_transition: { duration: 0 },
    hide_transition: { duration: 0 },
    private_settings: {},
  };
}

function buildScene(name, uuid, items) {
  return {
    ...baseSource(name, uuid, 'scene', {
      id_counter: items.length + 1,
      custom_size: false,
      items,
    }),
    canvas_uuid: '6c69626f-6273-4c00-9d88-c5136d61696e',
    hotkeys: { 'OBSBasic.SelectScene': [] },
  };
}

const collection = {
  name: 'uncompiled.om Studio',
  DesktopAudioDevice1: {
    ...baseSource('Desktop Audio', UUIDS.desktopAudio, 'wasapi_output_capture', { device_id: 'default' }),
    mixers: 255,
  },
  AuxAudioDevice1: {
    ...baseSource('Mic/Aux', UUIDS.micAudio, 'wasapi_input_capture', { device_id: 'default' }),
    mixers: 255,
  },
  sources: [
    baseSource('uncompiled · Game Capture', UUIDS.gameCapture, 'game_capture', {
      capture_mode: 'any_fullscreen',
      allow_transparency: false,
    }),
    baseSource('uncompiled · Display Capture', UUIDS.displayCapture, 'monitor_capture', {}),
    baseSource('uncompiled · Webcam', UUIDS.webcam, 'dshow_input', {}),
    browserSource('uncompiled · Gameplay Overlay', UUIDS.overlayGameplay, 'http://127.0.0.1:3456/overlay/gameplay', 1920, 1080),
    browserSource('uncompiled · Just Chatting Overlay', UUIDS.overlayChatting, 'http://127.0.0.1:3456/overlay/chatting', 1920, 1080),
    browserSource('uncompiled · Status Overlay', UUIDS.overlayStatus, 'http://127.0.0.1:3456/overlay/status', 1920, 1080),
    browserSource('uncompiled · Live Kick Chat', UUIDS.overlayChat, 'http://127.0.0.1:3456/overlay/chat', 504, 702),
    browserSource('uncompiled · Stream Alerts', UUIDS.overlayAlerts, 'http://127.0.0.1:3456/overlay/alerts', 1920, 1080),

    // Scene 01: Starting / BRB / Ending
    buildScene('01 · Starting / BRB / Ending', UUIDS.sceneStatus, [
      sceneItem(1, 'uncompiled · Status Overlay', UUIDS.overlayStatus, { x: 0, y: 0 }),
      sceneItem(2, 'uncompiled · Stream Alerts', UUIDS.overlayAlerts, { x: 0, y: 0 }),
    ]),

    // Scene 02: Gameplay + Cam (bottom-to-top in OBS items array)
    buildScene('02 · Gameplay + Cam', UUIDS.sceneGameplay, [
      sceneItem(1, 'uncompiled · Display Capture', UUIDS.displayCapture, { x: 0, y: 0, boundsX: 1920, boundsY: 1080, boundsType: 2, visible: false }),
      sceneItem(2, 'uncompiled · Game Capture', UUIDS.gameCapture, { x: 0, y: 0, boundsX: 1920, boundsY: 1080, boundsType: 2 }),
      sceneItem(3, 'uncompiled · Webcam', UUIDS.webcam, { x: 44, y: 790, boundsX: 448, boundsY: 252, boundsType: 2 }),
      sceneItem(4, 'uncompiled · Gameplay Overlay', UUIDS.overlayGameplay, { x: 0, y: 0 }),
      sceneItem(5, 'uncompiled · Live Kick Chat', UUIDS.overlayChat, { x: 1372, y: 110 }),
      sceneItem(6, 'uncompiled · Stream Alerts', UUIDS.overlayAlerts, { x: 0, y: 0 }),
    ]),

    // Scene 03: Just Chatting (exact SVG cutout coords: cam 64,152 1248x702; chat 1352,152 504x702)
    buildScene('03 · Just Chatting', UUIDS.sceneChatting, [
      sceneItem(1, 'uncompiled · Webcam', UUIDS.webcam, { x: 64, y: 152, boundsX: 1248, boundsY: 702, boundsType: 2 }),
      sceneItem(2, 'uncompiled · Just Chatting Overlay', UUIDS.overlayChatting, { x: 0, y: 0 }),
      sceneItem(3, 'uncompiled · Live Kick Chat', UUIDS.overlayChat, { x: 1352, y: 152 }),
      sceneItem(4, 'uncompiled · Stream Alerts', UUIDS.overlayAlerts, { x: 0, y: 0 }),
    ]),
  ],
  groups: [],
  scene_order: [
    { name: '01 · Starting / BRB / Ending' },
    { name: '02 · Gameplay + Cam' },
    { name: '03 · Just Chatting' },
  ],
  current_scene: '02 · Gameplay + Cam',
  current_program_scene: '02 · Gameplay + Cam',
  canvases: [],
  current_transition: 'uncompiled · Pulse Wipe',
  transition_duration: 550,
  transitions: [
    {
      id: 'obs_stinger_transition',
      name: 'uncompiled · Pulse Wipe',
      settings: {
        path: STINGER_PATH,
        tp_type: 0,
        transition_point: 550,
        audio_fade_style: 0,
      },
    },
  ],
  quick_transitions: [
    { name: 'Cut', duration: 300, hotkeys: [], id: 1, fade_to_black: false },
    { name: 'Fade', duration: 300, hotkeys: [], id: 2, fade_to_black: false },
  ],
  saved_projectors: [],
  preview_locked: false,
  scaling_enabled: false,
  scaling_level: -5,
  scaling_off_x: 0.0,
  scaling_off_y: 0.0,
  'virtual-camera': { type2: 3 },
  modules: {
    'scripts-tool': [],
    'output-timer': {
      streamTimerHours: 0,
      streamTimerMinutes: 0,
      streamTimerSeconds: 30,
      recordTimerHours: 0,
      recordTimerMinutes: 0,
      recordTimerSeconds: 30,
      autoStartStreamTimer: false,
      autoStartRecordTimer: false,
      pauseRecordTimer: true,
    },
  },
  resolution: { x: 1920, y: 1080 },
  version: 2,
};

const jsonStr = JSON.stringify(collection, null, 4);
fs.writeFileSync(OUT_REPO_JSON, jsonStr, 'utf8');
console.log(`[OBS] Generated ${OUT_REPO_JSON}`);

if (OBS_SCENES_DIR && fs.existsSync(OBS_SCENES_DIR)) {
  const obsTarget = path.join(OBS_SCENES_DIR, 'uncompiled_om_Studio.json');
  fs.writeFileSync(obsTarget, jsonStr, 'utf8');
  console.log(`[OBS] Installed directly into OBS Studio: ${obsTarget}`);
} else {
  console.log('[OBS] OBS scenes folder not found; import obs-overlays/uncompiled-om-obs-collection.json manually in OBS.');
}
