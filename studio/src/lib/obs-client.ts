import OBSWebSocket from 'obs-websocket-js';

export interface ObsStatus {
  connected: boolean;
  url: string;
  currentScene: string | null;
  scenes: string[];
  streaming: boolean;
  recording: boolean;
  micMuted: boolean | null;
  error?: string;
}

class ObsClientManager {
  private obs = new OBSWebSocket();
  private connected = false;
  private currentUrl = 'ws://127.0.0.1:4455';
  private lastError: string | undefined;

  constructor() {
    this.obs.on('ConnectionClosed', () => {
      this.connected = false;
    });
  }

  public async connect(url = 'ws://127.0.0.1:4455', password = ''): Promise<ObsStatus> {
    this.currentUrl = url;
    try {
      if (this.connected) {
        await this.obs.disconnect().catch(() => {});
        this.connected = false;
      }
      await this.obs.connect(url, password || undefined);
      this.connected = true;
      this.lastError = undefined;
    } catch (err) {
      this.connected = false;
      this.lastError = err instanceof Error ? err.message : 'Unable to reach OBS WebSocket';
    }
    return this.getStatus();
  }

  public async getStatus(): Promise<ObsStatus> {
    if (!this.connected) {
      return {
        connected: false,
        url: this.currentUrl,
        currentScene: null,
        scenes: [],
        streaming: false,
        recording: false,
        micMuted: null,
        error: this.lastError,
      };
    }

    try {
      const [sceneData, streamStatus, recordStatus] = await Promise.all([
        this.obs.call('GetSceneList'),
        this.obs.call('GetStreamStatus'),
        this.obs.call('GetRecordStatus'),
      ]);

      let micMuted: boolean | null = null;
      try {
        const inputs = await this.obs.call('GetInputList', { inputKind: 'wasapi_input_capture' });
        const firstMic = inputs.inputs?.[0];
        if (firstMic?.inputName) {
          const muteRes = await this.obs.call('GetInputMute', { inputName: String(firstMic.inputName) });
          micMuted = muteRes.inputMuted;
        }
      } catch {
        micMuted = null;
      }

      return {
        connected: true,
        url: this.currentUrl,
        currentScene: sceneData.currentProgramSceneName || null,
        scenes: (sceneData.scenes || []).map((s) => String(s.sceneName)).reverse(),
        streaming: Boolean(streamStatus.outputActive),
        recording: Boolean(recordStatus.outputActive),
        micMuted,
      };
    } catch (err) {
      this.connected = false;
      this.lastError = err instanceof Error ? err.message : 'OBS connection lost';
      return {
        connected: false,
        url: this.currentUrl,
        currentScene: null,
        scenes: [],
        streaming: false,
        recording: false,
        micMuted: null,
        error: this.lastError,
      };
    }
  }

  public async setScene(sceneName: string): Promise<ObsStatus> {
    if (!this.connected) throw new Error('OBS WebSocket is not connected');
    await this.obs.call('SetCurrentProgramScene', { sceneName });
    return this.getStatus();
  }

  public async toggleMic(): Promise<ObsStatus> {
    if (!this.connected) throw new Error('OBS WebSocket is not connected');
    const inputs = await this.obs.call('GetInputList', { inputKind: 'wasapi_input_capture' });
    const firstMic = inputs.inputs?.[0];
    if (firstMic?.inputName) {
      await this.obs.call('ToggleInputMute', { inputName: String(firstMic.inputName) });
    }
    return this.getStatus();
  }

  public async toggleStream(): Promise<ObsStatus> {
    if (!this.connected) throw new Error('OBS WebSocket is not connected');
    await this.obs.call('ToggleStream');
    return this.getStatus();
  }

  public async toggleRecord(): Promise<ObsStatus> {
    if (!this.connected) throw new Error('OBS WebSocket is not connected');
    await this.obs.call('ToggleRecord');
    return this.getStatus();
  }
}

const g = globalThis as typeof globalThis & { __uomObsClient?: ObsClientManager };
export const obsClient = g.__uomObsClient ?? new ObsClientManager();
g.__uomObsClient = obsClient;
