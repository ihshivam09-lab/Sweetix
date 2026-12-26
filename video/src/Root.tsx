import React from 'react';
import {Composition} from 'remotion';
import {SweetixLaunch} from './SweetixLaunch';
import {VIDEO} from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SweetixLaunch"
        component={SweetixLaunch}
        durationInFrames={VIDEO.durationInFrames}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
      />
    </>
  );
};
