import React from 'react';
import type { IOSLens, VisualSceneId } from '../../types';
import { renderSceneGroupA } from './ScenesGroupA';
import { renderSceneGroupB } from './ScenesGroupB';
import { renderSceneGroupC } from './ScenesGroupC';

interface SceneRegistryProps {
  sceneId: VisualSceneId;
  iosLens: IOSLens;
}

export const SceneRegistry: React.FC<SceneRegistryProps> = ({ sceneId, iosLens }) => {
  const rendered =
    renderSceneGroupA(sceneId, iosLens) ??
    renderSceneGroupB(sceneId, iosLens) ??
    renderSceneGroupC(sceneId, iosLens);

  if (!rendered) {
    return (
      <div className="scene-fallback" role="status">
        <p className="scene-fallback-title">Interactive Visual</p>
        <p className="scene-fallback-id">{sceneId}</p>
      </div>
    );
  }

  return <div className="scene-host">{rendered}</div>;
};
