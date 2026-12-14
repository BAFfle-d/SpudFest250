import React, { useState } from 'react';
import { RotateCcw, Upload, X } from 'lucide-react';
import { AVATARS, NPCS } from '../data/arcadeData';
import type { CustomSpritesMap, NpcId, SpriteSlotId } from '../types/arcade';
import { soundManager } from '../utils/sound';
import { AvatarArtwork } from './artwork/AvatarArtwork';
import { NpcArtwork } from './artwork/NpcArtwork';

interface SpriteCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
  customSprites: CustomSpritesMap;
  onUpdateSprite: (slot: SpriteSlotId, dataUrl: string | null) => void;
  onResetAll: () => void;
}

/**
 * Downscale uploaded PNG cleanly to fit localStorage comfortably while keeping crisp cartoon lines.
 */
function processImageFile(file: File, maxDim: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => reject(new Error('Could not read image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not load file'));
    reader.readAsDataURL(file);
  });
}

export const SpriteCustomizer: React.FC<SpriteCustomizerProps> = ({
  isOpen,
  onClose,
  customSprites,
  onUpdateSprite,
  onResetAll,
}) => {
  const [activeTab, setActiveTab] = useState<'avatars' | 'npcs' | 'map'>('avatars');
  const [statusMessage, setStatusMessage] = useState<string>('');

  if (!isOpen) return null;

  const handleFileChange = async (
    slot: SpriteSlotId,
    maxDim: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await processImageFile(file, maxDim);
      onUpdateSprite(slot, dataUrl);
      soundManager.playChime();
      setStatusMessage('Custom artwork saved!');
    } catch {
      setStatusMessage('Please pick a valid PNG or image file.');
    }
  };

  const npcList = Object.values(NPCS);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="Sprite Customizer"
    >
      <div className="w-full max-w-md bg-white border-l-4 border-gray-900 h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-yellow-200 border-b-4 border-gray-900 flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-2xl text-gray-900">
              Sprite Customizer
            </h2>
            <p className="text-xs font-bold text-gray-700">
              Swap PNG art for avatars, NPC hosts, or the town map!
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="ink-btn bg-white rounded-xl p-2 cursor-pointer"
            aria-label="Close Sprite Customizer"
          >
            <X className="w-5 h-5 text-gray-900" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="px-4 py-3 bg-gray-50 border-b-3 border-gray-900 flex gap-2">
          {(['avatars', 'npcs', 'map'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                soundManager.playClick();
                setActiveTab(tab);
              }}
              className={`flex-1 py-2 px-3 rounded-xl font-display font-bold text-sm ink-border-sm cursor-pointer transition-colors ${
                activeTab === tab
                  ? 'bg-purple-500 text-white'
                  : 'bg-white text-gray-900 hover:bg-purple-50'
              }`}
            >
              {tab === 'avatars' ? 'Avatars (12)' : tab === 'npcs' ? 'Hosts (6)' : 'Town Map'}
            </button>
          ))}
        </div>

        {statusMessage && (
          <div className="mx-4 mt-3 px-3 py-2 rounded-xl bg-emerald-100 ink-border-sm text-xs font-bold text-gray-900 flex items-center justify-between">
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage('')}
              className="underline cursor-pointer"
            >
              OK
            </button>
          </div>
        )}

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeTab === 'avatars' &&
            AVATARS.map((av) => {
              const hasCustom = Boolean(customSprites[av.id]);
              return (
                <div
                  key={av.id}
                  className="p-3 rounded-2xl bg-white ink-border-sm flex items-center gap-3"
                >
                  <div className="w-16 h-16 rounded-xl bg-gray-50 ink-border-sm flex items-center justify-center shrink-0 p-1">
                    <AvatarArtwork
                      avatarId={av.id}
                      customSprites={customSprites}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-base text-gray-900 truncate">
                      {av.name}
                    </div>
                    <div className="text-xs font-bold text-gray-600">
                      {hasCustom ? 'Using custom PNG' : 'Default coloring-book SVG'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <label className="ink-btn bg-blue-400 hover:bg-blue-500 text-white rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer flex items-center gap-1">
                      <Upload className="w-3.5 h-3.5" />
                      PNG
                      <input
                        type="file"
                        accept="image/png,image/*"
                        className="sr-only"
                        onChange={(e) => void handleFileChange(av.id, 240, e)}
                      />
                    </label>
                    {hasCustom && (
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playClick();
                          onUpdateSprite(av.id, null);
                        }}
                        className="ink-btn bg-gray-100 rounded-xl p-1.5 cursor-pointer"
                        aria-label={`Reset ${av.name} sprite`}
                        title="Reset to default"
                      >
                        <RotateCcw className="w-4 h-4 text-gray-900" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

          {activeTab === 'npcs' &&
            npcList.map((npc) => {
              const slot: SpriteSlotId = `npc_${npc.id as NpcId}`;
              const hasCustom = Boolean(customSprites[slot]);
              return (
                <div
                  key={npc.id}
                  className="p-3 rounded-2xl bg-white ink-border-sm flex items-center gap-3"
                >
                  <div className="w-16 h-16 rounded-xl bg-gray-50 ink-border-sm flex items-center justify-center shrink-0 p-1">
                    <NpcArtwork
                      npcId={npc.id}
                      customSprites={customSprites}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-base text-gray-900 truncate">
                      {npc.name}
                    </div>
                    <div className="text-xs font-bold text-gray-600">
                      {hasCustom ? 'Using custom PNG' : npc.role}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <label className="ink-btn bg-blue-400 hover:bg-blue-500 text-white rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer flex items-center gap-1">
                      <Upload className="w-3.5 h-3.5" />
                      PNG
                      <input
                        type="file"
                        accept="image/png,image/*"
                        className="sr-only"
                        onChange={(e) => void handleFileChange(slot, 280, e)}
                      />
                    </label>
                    {hasCustom && (
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playClick();
                          onUpdateSprite(slot, null);
                        }}
                        className="ink-btn bg-gray-100 rounded-xl p-1.5 cursor-pointer"
                        aria-label={`Reset ${npc.name} sprite`}
                        title="Reset to default"
                      >
                        <RotateCcw className="w-4 h-4 text-gray-900" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

          {activeTab === 'map' && (
            <div className="p-4 rounded-2xl bg-white ink-border-sm space-y-4">
              <div className="font-display font-bold text-lg text-gray-900">
                Robotater Town Map Backdrop
              </div>
              <p className="text-sm font-semibold text-gray-700">
                Upload a custom PNG illustration for the town map background, or use the built-in black-and-white coloring book town map!
              </p>
              {customSprites.town_map && (
                <img
                  src={customSprites.town_map}
                  alt="Custom Town Map preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-40 object-cover rounded-xl ink-border-sm"
                />
              )}
              <div className="flex items-center gap-2">
                <label className="flex-1 ink-btn bg-emerald-400 hover:bg-emerald-500 text-gray-900 rounded-xl px-4 py-2.5 font-display font-bold text-center cursor-pointer flex items-center justify-center gap-2">
                  <Upload className="w-4 h-4" />
                  Upload Map PNG
                  <input
                    type="file"
                    accept="image/png,image/*"
                    className="sr-only"
                    onChange={(e) => void handleFileChange('town_map', 1100, e)}
                  />
                </label>
                {customSprites.town_map && (
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playClick();
                      onUpdateSprite('town_map', null);
                    }}
                    className="ink-btn bg-gray-100 rounded-xl px-3 py-2.5 font-bold text-sm cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t-4 border-gray-900 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onResetAll();
              setStatusMessage('All sprites reset to coloring-book defaults!');
            }}
            className="ink-btn bg-rose-100 hover:bg-rose-200 rounded-xl px-3.5 py-2 text-xs font-extrabold text-gray-900 cursor-pointer flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            Reset All
          </button>
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="ink-btn bg-yellow-300 hover:bg-yellow-400 rounded-xl px-5 py-2 font-display font-bold text-sm text-gray-900 cursor-pointer"
          >
            Done!
          </button>
        </div>
      </div>
    </div>
  );
};
