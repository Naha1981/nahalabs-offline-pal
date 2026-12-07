import * as RNFS from '@dr.pogodin/react-native-fs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {isHydrated} from 'mobx-persist-store';

import {modelStore, palStore, chatSessionStore, uiStore} from '../store';
import type {Pal} from '../types/pal';
import {
  CLAIMS_PAL_DESCRIPTION,
  CLAIMS_PAL_GREETING,
  CLAIMS_PAL_NAME,
  CLAIMS_PAL_PROMPTS,
  CLAIMS_PAL_SYSTEM_PROMPT,
} from './claimsPal';

// The one model bundled in the APK (Qwen2.5-1.5B-Instruct, Q4_K_M, Apache-2.0).
export const BUNDLED_MODEL_ASSET = 'models/qwen2.5-1.5b-instruct-q4_k_m.gguf';
export const BUNDLED_MODEL_FILE = 'qwen2.5-1.5b-instruct-q4_k_m.gguf';
const DONE_KEY = 'nahalabs_claims_pal_seeded_v1';

const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

export type SetupStatus = (text: string) => void;

export async function runNahaLabsSetup(status: SetupStatus): Promise<void> {
  status('Starting up');
  await palStore.ready;
  for (let i = 0; i < 100 && !isHydrated(modelStore); i++) {
    await sleep(100);
  }

  if ((await AsyncStorage.getItem(DONE_KEY)) !== 'true') {
    const dir = `${RNFS.DocumentDirectoryPath}/models/local`;
    const dest = `${dir}/${BUNDLED_MODEL_FILE}`;
    await RNFS.mkdir(dir);

    status('Installing the offline AI model (first launch only, about a minute)');
    if (await RNFS.exists(dest)) {
      await RNFS.unlink(dest);
    }
    await RNFS.copyFileAssets(BUNDLED_MODEL_ASSET, dest);

    status('Adding the model');
    let model = modelStore.models.find(m => m.fullPath === dest);
    if (!model) {
      await modelStore.addLocalModel(dest);
      model = modelStore.models.find(m => m.fullPath === dest);
    }
    if (!model) {
      throw new Error('The bundled model could not be registered');
    }

    status('Adding the Claims Leakage Pal');
    let pal: Pal | undefined = palStore.pals.find(
      p => p.name === CLAIMS_PAL_NAME && p.source === 'local',
    );
    if (!pal) {
      pal = await palStore.createPal({
        type: 'local',
        name: CLAIMS_PAL_NAME,
        description: CLAIMS_PAL_DESCRIPTION,
        systemPrompt: CLAIMS_PAL_SYSTEM_PROMPT,
        originalSystemPrompt: CLAIMS_PAL_SYSTEM_PROMPT,
        isSystemPromptChanged: false,
        useAIPrompt: false,
        defaultModel: model,
        parameters: {},
        parameterSchema: [],
        capabilities: {},
        color: ['#355241', '#C8AE82'],
        greeting: {
          text: CLAIMS_PAL_GREETING,
          suggestedPrompts: CLAIMS_PAL_PROMPTS,
        },
        source: 'local',
      });
    }
    await chatSessionStore.setActivePal(pal.id);
    await AsyncStorage.setItem(DONE_KEY, 'true');
  }

  uiStore.completeOnboarding({topic: null, modelId: null});
}
